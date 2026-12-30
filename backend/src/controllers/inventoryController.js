import { getInventoryReportByUserId } from "../models/inventoryModel.js";
import { AppError } from "../utils/AppError.js";

export async function getInventoryReport(req, res, next) {
  try {
    const report = await getInventoryReportByUserId(req.userId);
    if (!report) {
      throw new AppError("Library not found", 404);
    }

    return res.status(200).json(report);
  } catch (error) {
    next(error);
  }
}
