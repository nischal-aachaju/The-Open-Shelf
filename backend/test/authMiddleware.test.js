import assert from "node:assert/strict";
import { after, before, mock, test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import pool from "../src/config/db.js";
import { authorize, protect } from "../src/middleware/authMiddleware.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { signToken } from "../src/utils/token.js";

process.env.JWT_SECRET = "middleware-test-secret";

const users = new Map([
  [1, { id: 1, role: "reader", status: "active" }],
  [2, { id: 2, role: "library_admin", status: "active" }],
  [3, { id: 3, role: "system_admin", status: "active" }],
  [4, { id: 4, role: "reader", status: "suspended" }],
  [5, { id: 5, role: "system_admin", status: "active" }],
  [6, { id: 6, role: "reader", status: "active" }],
  [7, { id: 7, role: "reader", status: "pending" }],
]);

mock.method(pool, "query", async (_query, values) => {
  const user = users.get(Number(values[0]));
  return { rows: user ? [user] : [] };
});

const app = express();
app.use(cookieParser());
app.get("/students", protect, authorize("library_admin", "system_admin"), (req, res) => {
  res.json({ userId: req.userId, role: req.userRole });
});
app.get("/reader", protect, authorize("reader"), (req, res) => {
  res.json({ userId: req.userId, role: req.userRole });
});
app.get("/admin", protect, authorize("system_admin"), (req, res) => {
  res.json({ role: req.userRole });
});
app.use(errorHandler);

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  mock.restoreAll();
});

async function request(path, token) {
  const headers = token ? { Cookie: `token=${token}` } : {};
  return fetch(`${baseUrl}${path}`, { headers });
}

test("protect returns 401 when the token is missing or invalid", async (t) => {
  await t.test("missing token", async () => {
    const response = await request("/students");
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { message: "Not logged in" });
  });

  await t.test("invalid token", async () => {
    const response = await request("/students", "not-a-valid-token");
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { message: "Invalid or expired token" });
  });
});

test("student endpoints permit library_admin and system_admin only", async (t) => {
  for (const [id, role] of [[2, "library_admin"], [3, "system_admin"]]) {
    await t.test(`${role} is permitted`, async () => {
      const response = await request("/students", signToken(id, role));
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { userId: id, role });
    });
  }

  await t.test("reader is forbidden", async () => {
    const response = await request("/students", signToken(1, "reader"));
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "Forbidden" });
  });
});

test("active reader is permitted on reader routes", async () => {
  const response = await request("/reader", signToken(1, "reader"));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { userId: 1, role: "reader" });
});

test("admin endpoints permit system_admin only", async (t) => {
  await t.test("library_admin is forbidden", async () => {
    const response = await request("/admin", signToken(2, "library_admin"));
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "Forbidden" });
  });

  await t.test("system_admin is permitted", async () => {
    const response = await request("/admin", signToken(3, "system_admin"));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { role: "system_admin" });
  });
});

test("current database role overrides the JWT role immediately", async (t) => {
  await t.test("promoted reader gets current system_admin access", async () => {
    const response = await request("/admin", signToken(5, "reader"));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { role: "system_admin" });
  });

  await t.test("demoted administrator loses admin access", async () => {
    const response = await request("/admin", signToken(6, "system_admin"));
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "Forbidden" });
  });
});

test("non-active and deleted users are rejected despite valid tokens", async (t) => {
  await t.test("suspended account is forbidden", async () => {
    const response = await request("/admin", signToken(4, "system_admin"));
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "This account is not active" });
  });

  await t.test("pending account is forbidden", async () => {
    const response = await request("/reader", signToken(7, "reader"));
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "This account is not active" });
  });

  await t.test("deleted account is unauthorized", async () => {
    const response = await request("/admin", signToken(999, "system_admin"));
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { message: "User no longer exists" });
  });
});
