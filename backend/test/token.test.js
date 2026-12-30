import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { test } from "node:test";
import { signToken, verifyToken } from "../src/utils/token.js";

const TEST_SECRET = "token-unit-test-secret";

function withSecret(secret, callback) {
  const originalSecret = process.env.JWT_SECRET;
  const originalMisspelledSecret = process.env.JWT_SCRECT;
  try {
    if (secret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = secret;
    }
    callback();
  } finally {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
    if (originalMisspelledSecret === undefined) delete process.env.JWT_SCRECT;
    else process.env.JWT_SCRECT = originalMisspelledSecret;
  }
}

test("token signing and verification require canonical JWT_SECRET", () => {
  withSecret(undefined, () => {
    process.env.JWT_SCRECT = "legacy-misspelled-setting";
    assert.throws(() => signToken(1, "reader"), /JWT_SECRET must be configured/);
    assert.throws(() => verifyToken("not-a-token"), /JWT_SECRET must be configured/);
  });

  withSecret("   ", () => {
    assert.throws(() => signToken(1, "reader"), /JWT_SECRET must be configured/);
  });
});

test("tokens use HS256 and verify valid claims", () => {
  withSecret(TEST_SECRET, () => {
    const token = signToken(42, "library_admin");
    const decoded = jwt.decode(token, { complete: true });

    assert.equal(decoded.header.alg, "HS256");
    assert.equal(decoded.payload.id, 42);
    assert.equal(decoded.payload.role, "library_admin");
    assert.ok(decoded.payload.exp > Math.floor(Date.now() / 1000));
    assert.deepEqual(verifyToken(token).role, "library_admin");
  });
});

test("verification rejects malformed, incorrectly signed, and non-HS256 tokens", () => {
  withSecret(TEST_SECRET, () => {
    assert.throws(() => verifyToken("not-a-jwt"));

    const wrongSecret = jwt.sign({ id: 1, role: "reader" }, "different-test-secret", {
      algorithm: "HS256",
    });
    assert.throws(() => verifyToken(wrongSecret));

    const wrongAlgorithm = jwt.sign({ id: 1, role: "reader" }, TEST_SECRET, {
      algorithm: "HS384",
    });
    assert.throws(() => verifyToken(wrongAlgorithm), /invalid algorithm/i);
  });
});
