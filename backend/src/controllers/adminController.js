import { AppError } from "../utils/AppError.js";
import { listLibraries, findLibraryById, setOwnerStatus } from "../models/libraryModel.js";

const STATUSES = ["pending", "active", "suspended"];

export async function getLibraries(req, res) {
  const { status } = req.query;
  if (status && !STATUSES.includes(status)) {
    throw new AppError("Status must be pending, active or suspended", 400);
  }
  res.json({ libraries: await listLibraries(status) });
}

async function reviewLibrary(req, res, newStatus, message) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new AppError("Invalid library id", 400);
  if (!(await findLibraryById(id))) throw new AppError("Library not found", 404);

  const updated = await setOwnerStatus(id, "pending", newStatus);
  if (!updated) throw new AppError("Library is not awaiting approval", 409);
  res.json({ message });
}

export const approveLibrary = (req, res) =>
  reviewLibrary(req, res, "active", "Library approved");

export const rejectLibrary = (req, res) =>
  reviewLibrary(req, res, "suspended", "Library rejected");