// =========================================
// FILE: src/utils/apiResponse.js
// PURPOSE: Helper functions that always shape our JSON responses
//          the same way, so the API is predictable for clients.
// =========================================

/**
 * Send a successful JSON response.
 * @param {import('express').Response} res
 * @param {string} message - Human readable success message
 * @param {object} data - Payload to return to the client
 * @param {number} statusCode - HTTP status code (default 200)
 */
export function sendSuccess(res, message, data = {}, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Send a failure JSON response.
 * @param {import('express').Response} res
 * @param {string} message - Human readable error message
 * @param {array} errors - List of detailed error messages (e.g. validation errors)
 * @param {number} statusCode - HTTP status code (default 400)
 */
export function sendError(res, message, errors = [], statusCode = 400) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
