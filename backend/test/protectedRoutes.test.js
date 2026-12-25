import assert from "node:assert/strict";
import { after, before, mock, test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import pool from "../src/config/db.js";
import adminRoutes from "../src/routes/adminRoutes.js";
import studentRoutes from "../src/routes/studentRoutes.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { signToken } from "../src/utils/token.js";

process.env.JWT_SECRET = "protected-routes-test-secret";

const users = new Map([
  [11, { id: 11, role: "reader", status: "active" }],
  [12, { id: 12, role: "library_admin", status: "active" }],
  [13, { id: 13, role: "system_admin", status: "active" }],
  [14, { id: 14, role: "library_admin", status: "active" }],
  [15, { id: 15, role: "system_admin", status: "active" }],
]);

mock.method(pool, "query", async (_query, values) => {
  const user = users.get(Number(values[0]));
  return { rows: user ? [user] : [] };
});

const app = express();
app.use(cookieParser());
app.use("/api/students", studentRoutes);
app.use("/api/admin", adminRoutes);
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

test("actual protected routers return 401 without a token", async () => {
  for (const path of ["/api/students", "/api/admin/libraries"]) {
    const response = await request(path);
    assert.equal(response.status, 401, `${path} should require authentication`);
    assert.deepEqual(await response.json(), { message: "Not logged in" });
  }
});

test("actual protected routers return 401 for an invalid token", async () => {
  for (const path of ["/api/students", "/api/admin/libraries"]) {
    const response = await request(path, "invalid-token");
    assert.equal(response.status, 401, `${path} should reject invalid tokens`);
    assert.deepEqual(await response.json(), { message: "Invalid or expired token" });
  }
});

test("reader receives 403 from student routes", async () => {
  const response = await request("/api/students", signToken(11, "reader"));
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { message: "Forbidden" });
});

test("library_admin is allowed to access student routes", async () => {
  const response = await request(
    "/api/students",
    signToken(12, "library_admin")
  );

  assert.equal(response.status, 200);
  const students = await response.json();
  assert.ok(Array.isArray(students));
  assert.ok(students.length > 0);
});

test("system_admin is allowed to access student routes", async () => {
  const response = await request(
    "/api/students",
    signToken(13, "system_admin")
  );

  assert.equal(response.status, 200);
  const students = await response.json();
  assert.ok(Array.isArray(students));
  assert.ok(students.length > 0);
});

test("library_admin receives 403 from admin routes", async () => {
  const response = await request(
    "/api/admin/libraries",
    signToken(14, "library_admin")
  );

  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { message: "Forbidden" });
});

test("system_admin passes authorization on admin routes without database access", async () => {
  // Invalid status is rejected by the controller before it queries the database.
  const response = await request(
    "/api/admin/libraries?status=invalid",
    signToken(15, "system_admin")
  );

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    message: "Status must be pending, active or suspended",
  });
});