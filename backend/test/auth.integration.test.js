import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const TEST_PASSWORD = "ShelfTestPass123";

function parseTestDatabaseUrl(value) {
  if (!value) {
    return { skipReason: "TEST_DATABASE_URL is not configured; auth integration tests were skipped." };
  }

  try {
    const url = new URL(value);
    const databaseName = decodeURIComponent(url.pathname.slice(1));

    if (
      !["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.hostname ||
      !url.username ||
      url.search ||
      url.hash ||
      !/^[A-Za-z0-9_]+_test$/i.test(databaseName)
    ) {
      return {
        skipReason:
          "TEST_DATABASE_URL must be a PostgreSQL URL for a database whose name ends in _test; auth integration tests were skipped.",
      };
    }

    return {
      host: url.hostname,
      port: Number(url.port || 5432),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: databaseName,
    };
  } catch {
    return {
      skipReason:
        "TEST_DATABASE_URL is invalid; auth integration tests were skipped without using another database.",
    };
  }
}

const testDatabase = parseTestDatabaseUrl(process.env.TEST_DATABASE_URL);

function readerPayload(email = `auth-test-${randomUUID()}@example.test`) {
  return {
    accountType: "reader",
    name: "Integration Test Reader",
    email,
    password: TEST_PASSWORD,
    confirmPassword: TEST_PASSWORD,
    agreedToTerms: true,
  };
}

function libraryPayload(email = `auth-test-${randomUUID()}@example.test`) {
  return {
    accountType: "library",
    libraryName: "Integration Test Library",
    registrationNumber: `TEST-${randomUUID()}`,
    address: "123 Integration Test Avenue",
    contactPerson: "Integration Test Contact",
    phone: "+15551234567",
    email,
    password: TEST_PASSWORD,
    confirmPassword: TEST_PASSWORD,
    agreedToTerms: true,
  };
}

test(
  "authentication endpoints integrate with a dedicated PostgreSQL test database",
  { skip: testDatabase.skipReason ?? undefined },
  async (t) => {
    const createdEmails = new Set();
    let pool;
    let server;
    let schemaReady = false;

    try {
      // Prevent dotenv/config in backend modules from loading a local .env file.
      process.env.DOTENV_CONFIG_PATH = join(
        tmpdir(),
        `the-open-shelf-no-dotenv-${randomUUID()}`,
      );
      process.env.NODE_ENV = "test";
      process.env.JWT_SECRET = randomBytes(32).toString("hex");
      process.env.CLIENT_URL = "http://frontend.example.test";
      process.env.DB_HOST = testDatabase.host;
      process.env.DB_PORT = String(testDatabase.port);
      process.env.DB_USER = testDatabase.user;
      process.env.DB_PASSWORD = testDatabase.password;
      process.env.DB_NAME = testDatabase.database;

      const { default: express } = await import("express");
      const { default: cookieParser } = await import("cookie-parser");
      const { default: databasePool } = await import("../src/config/db.js");
      pool = databasePool;

      const databaseIdentity = await pool.query("SELECT current_database() AS name");
      assert.equal(
        databaseIdentity.rows[0].name,
        testDatabase.database,
        "the connection must point at the explicitly configured test database",
      );

      const { createUsersTable } = await import("../src/models/userModel.js");
      await createUsersTable();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS libraries (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          registration_number VARCHAR(100) UNIQUE,
          user_id INTEGER UNIQUE REFERENCES users(id),
          address VARCHAR(255),
          address_line VARCHAR(255),
          contact_person VARCHAR(255),
          phone VARCHAR(30)
        )
      `);
      await pool.query(`
        ALTER TABLE libraries
          ADD COLUMN IF NOT EXISTS registration_number VARCHAR(100),
          ADD COLUMN IF NOT EXISTS user_id INTEGER UNIQUE REFERENCES users(id),
          ADD COLUMN IF NOT EXISTS address VARCHAR(255),
          ADD COLUMN IF NOT EXISTS address_line VARCHAR(255),
          ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255),
          ADD COLUMN IF NOT EXISTS phone VARCHAR(30)
      `);
      schemaReady = true;

      const { default: authRoutes } = await import("../src/routes/authRoutes.js");
      const { errorHandler } = await import("../src/middleware/errorHandler.js");
      const app = express();
      app.use(express.json());
      app.use(cookieParser());
      app.use("/api/auth", authRoutes);
      app.use(errorHandler);

      server = await new Promise((resolve, reject) => {
        const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
        listener.once("error", reject);
      });
      const baseUrl = `http://127.0.0.1:${server.address().port}`;

      async function request(path, { method = "GET", body, cookie } = {}) {
        const headers = {};
        if (body !== undefined) headers["Content-Type"] = "application/json";
        if (path === "/login" || path === "/logout") {
          headers.Origin = process.env.CLIENT_URL;
        }
        if (cookie) headers.Cookie = cookie;
        return fetch(`${baseUrl}/api/auth${path}`, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      }

      async function register(payload) {
        const response = await request("/register", { method: "POST", body: payload });
        const data = await response.json();
        if (response.status === 201 && data.user?.email === payload.email) {
          createdEmails.add(payload.email);
        }
        return { response, data };
      }

      async function login(email, password = TEST_PASSWORD) {
        return request("/login", {
          method: "POST",
          body: { email, password },
        });
      }

      function authCookie(response) {
        const cookieHeader = response.headers.get("set-cookie");
        assert.ok(cookieHeader, "successful login should set the auth cookie");
        assert.match(cookieHeader, /^token=.+;/);
        assert.match(cookieHeader, /;\s*HttpOnly/i);
        assert.match(cookieHeader, /;\s*SameSite=Lax/i);
        return cookieHeader.split(";", 1)[0];
      }

      await t.test("reader registration creates an active reader", async () => {
        const payload = readerPayload();
        const { response, data } = await register(payload);
        assert.equal(response.status, 201);
        assert.equal(data.user.role, "reader");
        assert.equal(data.user.status, "active");
        assert.equal(Object.hasOwn(data.user, "password_hash"), false);
      });

      await t.test("library registration creates a pending library admin", async () => {
        const payload = libraryPayload();
        const { response, data } = await register(payload);
        assert.equal(response.status, 201);
        assert.equal(data.user.role, "library_admin");
        assert.equal(data.user.status, "pending");
        assert.equal(data.library.user_id, data.user.id);
        assert.equal(Object.hasOwn(data.user, "password_hash"), false);
      });

      await t.test("duplicate registration is rejected", async () => {
        const payload = readerPayload();
        const first = await register(payload);
        assert.equal(first.response.status, 201);

        const duplicate = await request("/register", {
          method: "POST",
          body: payload,
        });
        assert.equal(duplicate.status, 409);
        assert.equal((await duplicate.json()).message, "Email already registered");
      });

      await t.test("valid credentials log in and set an HttpOnly cookie", async () => {
        const payload = readerPayload();
        const registration = await register(payload);
        assert.equal(registration.response.status, 201);

        const response = await login(payload.email);
        const data = await response.json();
        assert.equal(response.status, 200);
        assert.equal(data.user.role, "reader");
        assert.ok(authCookie(response));
        assert.equal(Object.hasOwn(data.user, "password_hash"), false);
      });

      await t.test("invalid credentials are rejected", async () => {
        const payload = readerPayload();
        const registration = await register(payload);
        assert.equal(registration.response.status, 201);

        const wrongPassword = await login(payload.email, "WrongPassword123");
        assert.equal(wrongPassword.status, 401);
        assert.equal((await wrongPassword.json()).message, "Invalid email or password");

        const unknownEmail = await login(`unknown-${randomUUID()}@example.test`);
        assert.equal(unknownEmail.status, 401);
        assert.equal((await unknownEmail.json()).message, "Invalid email or password");
      });

      await t.test("pending library accounts cannot log in", async () => {
        const payload = libraryPayload();
        const registration = await register(payload);
        assert.equal(registration.response.status, 201);

        const response = await login(payload.email);
        assert.equal(response.status, 403);
        assert.equal(
          (await response.json()).message,
          "Your library account is awaiting approval",
        );
      });

      await t.test("suspended accounts cannot log in", async () => {
        const payload = readerPayload();
        const registration = await register(payload);
        assert.equal(registration.response.status, 201);
        const update = await pool.query(
          "UPDATE users SET status = 'suspended' WHERE email = $1",
          [payload.email],
        );
        assert.equal(update.rowCount, 1);

        const response = await login(payload.email);
        assert.equal(response.status, 403);
        assert.equal((await response.json()).message, "This account is suspended");
      });

      await t.test("current-user endpoint requires a valid auth cookie", async () => {
        const unauthenticated = await request("/me");
        assert.equal(unauthenticated.status, 401);
        assert.equal((await unauthenticated.json()).message, "Not logged in");

        const payload = readerPayload();
        const registration = await register(payload);
        assert.equal(registration.response.status, 201);
        const loginResponse = await login(payload.email);
        assert.equal(loginResponse.status, 200);

        const currentUser = await request("/me", {
          cookie: authCookie(loginResponse),
        });
        const data = await currentUser.json();
        assert.equal(currentUser.status, 200);
        assert.equal(data.user.email, payload.email);
        assert.equal(data.user.role, "reader");
        assert.equal(Object.hasOwn(data.user, "password_hash"), false);
      });

      await t.test("logout clears the auth cookie", async () => {
        const payload = readerPayload();
        const registration = await register(payload);
        assert.equal(registration.response.status, 201);
        const loginResponse = await login(payload.email);
        assert.equal(loginResponse.status, 200);

        const response = await request("/logout", {
          method: "POST",
          cookie: authCookie(loginResponse),
        });
        assert.equal(response.status, 200);
        assert.equal((await response.json()).message, "Logged out successfully");
        const clearedCookie = response.headers.get("set-cookie");
        assert.ok(clearedCookie);
        assert.match(clearedCookie, /^token=;/);
        assert.match(clearedCookie, /;\s*Expires=/i);

        const currentUser = await request("/me");
        assert.equal(currentUser.status, 401);
      });
    } finally {
      if (server?.listening) {
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      }

      if (pool) {
        try {
          if (schemaReady && createdEmails.size > 0) {
            const emails = [...createdEmails];
            await pool.query(
              `DELETE FROM libraries
               WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1::text[]))`,
              [emails],
            );
            await pool.query(
              "DELETE FROM users WHERE email = ANY($1::text[])",
              [emails],
            );
          }
        } finally {
          await pool.end();
        }
      }
    }
  },
);
