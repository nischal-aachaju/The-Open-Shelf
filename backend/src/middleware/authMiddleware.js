import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";

export function protect(req, res, next) {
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

  req.userId = decoded.id;
  req.userRole = decoded.role;
  next();
  
}
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.userRole)) throw new AppError("Forbidden", 403);
  next();
};