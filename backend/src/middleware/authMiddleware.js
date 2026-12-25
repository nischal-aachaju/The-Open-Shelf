import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  if (!Number.isInteger(decoded.id) || decoded.id < 1) {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  if (user.status !== "active") {
    throw new AppError("This account is not active", 403);
  }

  req.userId = user.id;
  req.userRole = user.role;
  next();
}

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.userRole)) throw new AppError("Forbidden", 403);
  next();
};

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function validateOrigin(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const configuredOrigin = process.env.CLIENT_URL;
  if (!configuredOrigin || req.get("origin") !== configuredOrigin) {
    throw new AppError("Invalid request origin", 403);
  }

  next();
}