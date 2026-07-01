// =========================================
// FILE: src/utils/jwt.js
// PURPOSE: Small wrapper around jsonwebtoken for signing and verifying tokens.
// =========================================

import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

/**
 * Sign a new JWT for a given user id.
 * @param {number} userId
 * @returns {string} signed JWT
 */
export function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

/**
 * Verify a JWT and return its decoded payload.
 * Throws an error (caught by the caller) if invalid or expired.
 * @param {string} token
 */
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
