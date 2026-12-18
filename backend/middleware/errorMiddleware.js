import { AppError } from "../utils/appError.js";
import { sendError } from "../utils/apiResponse.js";

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return sendError(res, 400, "Invalid JSON payload.");
  }

  if (err?.code === "ER_DUP_ENTRY") {
    return sendError(res, 409, "A record with this unique value already exists.");
  }

  if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
    return sendError(res, 401, "Invalid or expired authentication token.");
  }

  console.error("Unhandled backend error:", err?.message || err);
  return sendError(res, 500, "An unexpected server error occurred.");
}
