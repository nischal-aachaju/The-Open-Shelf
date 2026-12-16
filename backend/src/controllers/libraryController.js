import { findLocationById } from "../models/libraryModel.js";

export async function getLibraryLocation(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Invalid library id." });
    }

    const library = await findLocationById(id);
    if (!library) {
      return res.status(404).json({ message: "Library not found." });
    }

    res.json(library);
  } catch (error) {
    next(error);
  }
}