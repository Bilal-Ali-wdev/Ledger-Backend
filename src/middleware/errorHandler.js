import { ApiError } from "../utils/ApiError.js";
import { logger } from "../config/logger.js";

export const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let error = err;

  // Duplicate key (e.g. unique email) — also covers race conditions on register
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? "field";
    error = ApiError.conflict(`${field} already exists`);
  }

  // Mongoose schema validation
  if (err?.name === "ValidationError") {
    error = ApiError.badRequest(
      "Validation failed",
      Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }))
    );
  }

  // Malformed ObjectId etc.
  if (err?.name === "CastError") {
    error = ApiError.badRequest(`Invalid ${err.path}`);
  }

  const statusCode = error instanceof ApiError ? error.statusCode : 500;
  const isProd = process.env.NODE_ENV === "production";

  if (statusCode >= 500) {
    (req.log ?? logger).error({ err }, "Unhandled error");
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && isProd ? "Internal server error" : error.message,
    ...(error.errors?.length && { errors: error.errors }),
    ...(!isProd && statusCode >= 500 && { stack: err.stack }),
  });
};
