// =========================================
// FILE: src/controllers/authController.js
// PURPOSE: Handle HTTP requests for registration and login.
//          Controllers call services and format the JSON response.
// =========================================

import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { registerUser, loginUser } from "../services/authService.js";

/**
 * POST /api/auth/register
 * Creates a new user account and returns a JWT.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const { user, token } = await registerUser({ name, email, password });

  sendSuccess(
    res,
    "Registration successful. Welcome!",
    { user, token },
    201 // 201 Created
  );
});

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { user, token } = await loginUser({ email, password });

  sendSuccess(res, "Login successful.", { user, token });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 * req.user is populated by the protect middleware.
 */
export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, "Authenticated user profile.", { user: req.user });
});
