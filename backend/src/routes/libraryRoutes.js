import express from "express";
import { getLibraryLocation } from "../controllers/libraryController.js";

const router = express.Router();

router.get("/:id/location", getLibraryLocation);

export default router;