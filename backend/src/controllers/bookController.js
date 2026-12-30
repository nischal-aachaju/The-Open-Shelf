import { findAuthorGenreById, listGenres } from "../models/bookModel.js";

export async function getAuthorGenre(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Invalid book id." });
    }

    const book = await findAuthorGenreById(id);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    res.json(book);
  } catch (error) {
    next(error);
  }
}

export async function getGenres(req, res, next) {
  try {
    res.json({ genres: await listGenres() });
  } catch (error) {
    next(error);
  }
}