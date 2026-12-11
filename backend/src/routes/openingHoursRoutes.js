import { Router } from "express";

import {
  getOpeningHours,
  updateOpeningHours,
} from "../controllers/openingHoursController.js";

const router = Router();

router.get("/:branchId", getOpeningHours);
router.put("/:branchId", updateOpeningHours);

export default router;
