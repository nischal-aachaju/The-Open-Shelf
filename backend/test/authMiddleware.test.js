import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import { authorize, protect } from "../src/middleware/authMiddleware.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { signToken } from "../src/utils/token.js";

process.env.JWT_SECRET = "middleware-test-secret";

const app = express();
app.use(cookieParser());
app.get("/students", protect, authorize("library_admin", "system_admin"), (req, res) => {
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
  for (const role of ["library_admin", "system_admin"]) {
    await t.test(`${role} is permitted`, async () => {
      const response = await request("/students", signToken("user-1", role));
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { userId: "user-1", role });
    });
  }

  await t.test("reader is forbidden", async () => {
    const response = await request("/students", signToken("user-2", "reader"));
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "Forbidden" });
  });
});

test("admin endpoints permit system_admin only", async (t) => {
  await t.test("library_admin is forbidden", async () => {
    const response = await request("/admin", signToken("user-1", "library_admin"));
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "Forbidden" });
  });

  await t.test("system_admin is permitted", async () => {
    const response = await request("/admin", signToken("user-2", "system_admin"));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { role: "system_admin" });
  });
});
