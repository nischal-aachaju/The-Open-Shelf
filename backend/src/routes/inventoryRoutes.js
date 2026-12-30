import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { getInventoryReport } from "../controllers/inventoryController.js";

const router = Router();
router.use(protect, authorize("library_admin"));

router.get("/report", getInventoryReport);

export default router;
