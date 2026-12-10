import express from "express";
import { getAuthorGenre } from "../controllers/bookController.js";

const router = express.Router();

router.get("/:id/author-genre", getAuthorGenre);

export default router;
