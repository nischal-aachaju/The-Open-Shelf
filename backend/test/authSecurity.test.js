import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import authRoutes from "../src/routes/authRoutes.js";
import { errorHandler } from "../src/middleware/errorHandler.js";

process.env.CLIENT_URL = "http://frontend.example.test";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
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

async function request(path, { method = "GET", body, origin, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (origin !== undefined) headers.Origin = origin;
  if (cookie) headers.Cookie = cookie;
  return fetch(`${baseUrl}/api/auth${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test("login is limited to ten attempts per client IP in the configured window", async () => {
  const missingOrigin = await request("/login", { method: "POST", body: {} });
  assert.equal(missingOrigin.status, 403);

  for (let attempt = 0; attempt < 9; attempt += 1) {
    const response = await request("/login", {
      method: "POST",
      body: {},
      origin: process.env.CLIENT_URL,
    });
    assert.equal(response.status, 400, `login attempt ${attempt + 2} should reach validation`);
  }

  const limited = await request("/login", {
    method: "POST",
    body: {},
    origin: process.env.CLIENT_URL,
  });
  assert.equal(limited.status, 429);
  assert.deepEqual(await limited.json(), {
    message: "Too many login attempts. Please try again later.",
  });
});

test("registration, logout, and current-user requests are not login-rate-limited", async () => {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const registration = await request("/register", {
      method: "POST",
      body: {},
    });
    assert.equal(registration.status, 400);

    const currentUser = await request("/me");
    assert.equal(currentUser.status, 401);

    const logout = await request("/logout", {
      method: "POST",
      origin: process.env.CLIENT_URL,
    });
    assert.equal(logout.status, 200);
  }
});

test("logout Origin validation rejects absent and untrusted origins", async () => {
  for (const origin of [undefined, "https://untrusted.example.test"]) {
    const response = await request("/logout", {
      method: "POST",
      origin,
    });
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { message: "Invalid request origin" });
  }
});
