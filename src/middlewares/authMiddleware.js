// =========================================
// FILE: src/middlewares/authMiddleware.js
// PURPOSE: Protect routes by requiring a valid JWT in the
//          "Authorization: Bearer <token>" header.
// =========================================

import { verifyToken } from "../utils/jwt.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import pool from "../config/db.js";

/**
 * Middleware that checks for a valid JWT and attaches the
 * authenticated user (id, name, email) to req.user.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Not authorized. No token provided.", 401);
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw new AppError("Not authorized. Invalid or expired token.", 401);
  }

  // Make sure the user still exists in the database
  const result = await pool.query(
    "SELECT id, name, email, created_at, updated_at FROM users WHERE id = $1",
    [decoded.id]
  );

  if (result.rows.length === 0) {
    throw new AppError("Not authorized. User no longer exists.", 401);
  }

  req.user = result.rows[0];
  next();
});
