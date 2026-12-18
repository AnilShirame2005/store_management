import { importBusinessData } from "../services/migrationService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function importDataHandler(req, res, next) {
  try {
    const report = await importBusinessData(req.user.id, req.body);
    return sendSuccess(
      res,
      200,
      "Data migration import processed.",
      report
    );
  } catch (err) {
    return next(err);
  }
}
