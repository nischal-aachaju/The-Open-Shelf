import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import { createLibraryWithOwner, findByRegistrationNumber } from "../models/libraryModel.js";

import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail, findById } from "../models/userModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) throw new AppError(error, 400);

  const email = req.body.email.trim().toLowerCase();
  if (await findByEmail(email)) throw new AppError("Email already registered", 409);

  const passwordHash = await bcrypt.hash(req.body.password, 10);

  if (req.body.accountType === "library") {
    const registrationNumber = req.body.registrationNumber.trim();
    if (await findByRegistrationNumber(registrationNumber)) {
      throw new AppError("Registration number already registered", 409);
    }
    const { user, library } = await createLibraryWithOwner({
      email,
      passwordHash,
      library: {
        name: req.body.libraryName.trim(),
        registrationNumber,
        address: req.body.address.trim(),
        contactPerson: req.body.contactPerson.trim(),
        phone: req.body.phone.trim(),
      },
    });
    return res.status(201).json({
      message: "Library account created. Awaiting approval.",
      user,
      library,
    });
  }

  const user = await createUser(req.body.name.trim(), email, passwordHash, "reader", "active");
  res.status(201).json({ message: "Registered successfully", user });
}
export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
if (user.status === "pending") throw new AppError("Your library account is awaiting approval", 403);
if (user.status === "suspended") throw new AppError("This account is suspended", 403);
const token = signToken(user.id, user.role);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}
export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}