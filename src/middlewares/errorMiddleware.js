// =========================================
// FILE: src/middlewares/errorMiddleware.js
// PURPOSE: Centralized error handling. Every thrown AppError (or any
//          other error passed to next()) ends up here and is turned
//          into a consistent JSON response.
// =========================================

/**
 * 404 handler for routes that don't match any defined route.
 * Must be registered AFTER all other routes.
 */
export function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    errors: [],
  });
}

/**
 * Global error handler. Must be registered LAST in app.js
 * (Express recognizes it as an error handler because it has 4 args).
 */
export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || [];

  // Handle common PostgreSQL error codes with friendlier messages
  if (err.code === "23505") {
    // unique_violation
    statusCode = 409;
    message = "A record with this value already exists.";
  } else if (err.code === "23503") {
    // foreign_key_violation
    statusCode = 409;
    message = "This action violates a foreign key relationship.";
  } else if (err.code === "23502") {
    // not_null_violation
    statusCode = 400;
    message = "A required field is missing.";
  } else if (err.code === "22P02") {
    // invalid_text_representation (e.g. invalid enum value or bad integer)
    statusCode = 400;
    message = "Invalid input value provided.";
  }

  // Log the full error on the server for debugging (but never leak stack traces to the client)
  if (process.env.NODE_ENV !== "test") {
    console.error("🔥 Error:", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
