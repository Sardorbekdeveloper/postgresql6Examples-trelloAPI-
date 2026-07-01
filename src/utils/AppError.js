// =========================================
// FILE: src/utils/AppError.js
// PURPOSE: A custom Error class that carries an HTTP status code
//          and an optional list of detailed errors. Thrown anywhere
//          in the app, it will be caught by the global error handler.
// =========================================

class AppError extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // marks this as a "known" / expected error

    // Keep a clean stack trace pointing to where the error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
