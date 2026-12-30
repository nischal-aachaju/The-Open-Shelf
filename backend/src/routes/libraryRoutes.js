import express from "express";
import { getLibraryLocation, getLibraryServices } from "../controllers/libraryController.js";

const router = express.Router();

router.get("/:id/location", getLibraryLocation);
router.get("/:id/services", getLibraryServices);

export default router;