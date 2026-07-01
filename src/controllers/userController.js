// =========================================
// FILE: src/controllers/userController.js
// PURPOSE: Handle HTTP requests for user CRUD operations.
// =========================================

import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getUserProfile,
  updateUserProfile,
  deleteUserAccount,
  listUsers,
} from "../services/userService.js";

/**
 * GET /api/users
 * Returns a paginated list of all users.
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const result = await listUsers(req.query);
  sendSuccess(res, "Users retrieved successfully.", result);
});

/**
 * GET /api/users/:id
 * Returns a single user by id.
 */
export const getUserById = asyncHandler(async (req, res) => {
  const user = await getUserProfile(req.params.id);
  sendSuccess(res, "User retrieved successfully.", { user });
});

/**
 * PUT /api/users/:id
 * Updates the authenticated user's name and/or email.
 * Users can only update their own profile.
 */
export const updateUser = asyncHandler(async (req, res) => {
  // Enforce that a user can only update their own account
  const targetId = parseInt(req.params.id, 10);
  if (req.user.id !== targetId) {
    return res.status(403).json({
      success: false,
      message: "You can only update your own profile.",
      errors: [],
    });
  }

  const user = await updateUserProfile(req.user.id, req.body);
  sendSuccess(res, "User updated successfully.", { user });
});

/**
 * DELETE /api/users/:id
 * Deletes the authenticated user's account.
 * Users can only delete their own account.
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  if (req.user.id !== targetId) {
    return res.status(403).json({
      success: false,
      message: "You can only delete your own account.",
      errors: [],
    });
  }

  await deleteUserAccount(req.user.id);
  sendSuccess(res, "User account deleted successfully.", {});
});
