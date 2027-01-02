import { Router } from "express";
import { protect, authorize, validateOrigin } from "../middleware/authMiddleware.js";
import { getLibraries, approveLibrary, rejectLibrary } from "../controllers/adminController.js";

const router = Router();
router.use(validateOrigin, protect, authorize("system_admin"));

router.get("/libraries", getLibraries);
router.patch("/libraries/:id/approve", approveLibrary);
router.patch("/libraries/:id/reject", rejectLibrary);

export default router;
