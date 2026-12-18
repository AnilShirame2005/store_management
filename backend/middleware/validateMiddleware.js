import { AppError } from "../utils/appError.js";
import { validatePositiveId } from "../utils/validators.js";

export function validateIdParam(paramName = "id") {
  return (req, _res, next) => {
    const parsedId = validatePositiveId(req.params[paramName]);
    if (!parsedId) {
      return next(new AppError(`Invalid record ${paramName}.`, 400));
    }
    req.recordId = parsedId;
    return next();
  };
}

export function validateBody(validatorFn) {
  return (req, _res, next) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return next(new AppError("Request body must be a JSON object.", 400));
    }

    const result = validatorFn(req.body);
    if (result.error) {
      return next(new AppError(result.error, 400));
    }

    req.validatedBody = result.data;
    return next();
  };
}
