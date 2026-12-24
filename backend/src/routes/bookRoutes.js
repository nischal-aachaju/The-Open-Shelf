import express from "express";
import { getAuthorGenre, getGenres } from "../controllers/bookController.js";

const router = express.Router();

router.get("/genres", getGenres);
router.get("/:id/author-genre", getAuthorGenre);

export default router;