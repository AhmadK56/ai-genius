// src/middleware/errorMiddleware.js

/**
 * TASK: Centralized Error Handling
 *
 * This middleware catches all errors passed via next(error)
 * and returns clean JSON responses with proper HTTP status codes.
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 if no status code was set
  const statusCode = err.statusCode || 500;
  const status = statusCode >= 400 && statusCode < 500 ? "fail" : "error";

  console.error(`[ERROR] ${err.message}`);

  res.status(statusCode).json({
    status,
    message: err.message || "Something went wrong on the server.",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

/**
 * Helper: Create an error with a custom status code
 * Usage: next(createError(404, "User not found"))
 */
const createError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

module.exports = { errorHandler, createError };
