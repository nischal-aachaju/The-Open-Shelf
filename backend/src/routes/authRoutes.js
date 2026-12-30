import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { register,login,me,logout } from "../controllers/authController.js";
import { protect, validateOrigin } from "../middleware/authMiddleware.js";
const router = Router();

const loginRateLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	standardHeaders: "draft-8",
	legacyHeaders: false,
	message: { message: "Too many login attempts. Please try again later." },
});

router.post("/register", register);
router.post("/login", loginRateLimiter, validateOrigin, login);
router.post("/logout", validateOrigin, logout);
router.get("/me",protect,me);

export default router;