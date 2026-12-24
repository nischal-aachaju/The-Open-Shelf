import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import express from "express";
import { createCorsMiddleware } from "../src/config/cors.js";

const frontendOrigin = "http://localhost:5173";
const app = express();
app.use(createCorsMiddleware(frontendOrigin));
app.post("/api/auth/login", (req, res) => res.json({ ok: true }));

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

test("credentialed preflight allows the configured origin", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "OPTIONS",
    headers: {
      Origin: frontendOrigin,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });

  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), frontendOrigin);
  assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  assert.match(response.headers.get("access-control-allow-methods"), /POST/);
  assert.match(response.headers.get("access-control-allow-headers"), /content-type/i);
});

test("credentialed requests do not allow a different origin", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "OPTIONS",
    headers: {
      Origin: "https://untrusted.example",
      "Access-Control-Request-Method": "POST",
    },
  });

  assert.equal(response.headers.get("access-control-allow-origin"), null);
  assert.equal(response.headers.get("access-control-allow-credentials"), null);
});

test("wildcard and URL paths are rejected as frontend origins", () => {
  assert.throws(() => createCorsMiddleware("*"), /exact frontend origin/);
  assert.throws(() => createCorsMiddleware("http://localhost:5173/app"), /without a path/);
});
