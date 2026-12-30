import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";
const JWT_ALGORITHM = "HS256";
const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
export const cookieOptions = {
  ...baseOptions,
  maxAge: 24 * 60 * 60 * 1000,
};
export const clearCookieOptions = baseOptions;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== "string" || secret.trim().length === 0) {
    throw new Error("JWT_SECRET must be configured");
  }
  return secret;
}

export function signToken(userId, role) {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    algorithm: JWT_ALGORITHM,
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}
export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: [JWT_ALGORITHM] });
}