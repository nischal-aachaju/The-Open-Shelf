import { AppError } from "../utils/AppError.js";
import { validateOpeningHours } from "../utils/openingHoursValidator.js";
import { openingHoursStore } from "../data/openingHoursStore.js";

export function getOpeningHours(req, res) {
  const { branchId } = req.params;
  const schedule = openingHoursStore.get(branchId);

  if (!schedule) {
    throw new AppError("Opening hours schedule not found", 404);
  }

  res.status(200).json({ schedule });
}

export function updateOpeningHours(req, res) {
  const { branchId } = req.params;
  const validationError = validateOpeningHours(req.body);

  if (validationError) {
    throw new AppError(validationError, 400);
  }

  const schedule = req.body.schedule;

  // Temporary in-memory storage. This endpoint must require admin authorization
  // before production use.
  openingHoursStore.set(branchId, schedule);

  res.status(200).json({
    message: "Opening hours updated successfully",
    schedule,
  });
}
