import { Router } from "express";
import { protect, authorize, validateOrigin } from "../middleware/authMiddleware.js";
import { getLibraries, approveLibrary, rejectLibrary } from "../controllers/adminController.js";
import {
  getStats, getRequests, approveRequest, rejectRequest, collectRequest,
  getBranchConfiguration, updateBranchConfiguration, locateStaff, getAudit, exportAudit
} from "../controllers/dashboardController.js";

const router = Router();
router.use(validateOrigin, protect, authorize("system_admin"));

router.get("/libraries", getLibraries);
router.patch("/libraries/:id/approve", approveLibrary);
router.patch("/libraries/:id/reject", rejectLibrary);
router.get("/dashboard/stats", getStats);
router.get("/dashboard/requests", getRequests);
router.patch("/dashboard/requests/:id/approve", approveRequest);
router.patch("/dashboard/requests/:id/reject", rejectRequest);
router.patch("/dashboard/requests/:id/collect", collectRequest);
router.get("/dashboard/branches/:branchId/configuration", getBranchConfiguration);
router.put("/dashboard/branches/:branchId/configuration", updateBranchConfiguration);
router.get("/dashboard/staff/:code", locateStaff);
router.get("/dashboard/audit", getAudit);
router.get("/dashboard/audit/export", exportAudit);

export default router;