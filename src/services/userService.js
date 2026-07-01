// =========================================
// FILE: src/services/userService.js
// PURPOSE: Business logic for managing user profiles.
// =========================================

import AppError from "../utils/AppError.js";
import {
  findUserById,
  updateUser,
  deleteUser,
  findUserByEmail,
  findAllUsers,
  countAllUsers,
} from "../models/userModel.js";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination.js";

export async function getUserProfile(userId) {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError("User not found.", 404);
  }
  return user;
}

export async function updateUserProfile(userId, fields) {
  // If the email is being changed, make sure it's not already taken by someone else
  if (fields.email) {
    const existing = await findUserByEmail(fields.email);
    if (existing && existing.id !== userId) {
      throw new AppError("This email is already in use by another account.", 409);
    }
  }

  const updatedUser = await updateUser(userId, fields);
  if (!updatedUser) {
    throw new AppError("User not found.", 404);
  }
  return updatedUser;
}

export async function deleteUserAccount(userId) {
  const deleted = await deleteUser(userId);
  if (!deleted) {
    throw new AppError("User not found.", 404);
  }
  return deleted;
}

export async function listUsers(query) {
  const { page, limit, offset } = getPaginationParams(query);
  const [users, totalItems] = await Promise.all([
    findAllUsers({ limit, offset }),
    countAllUsers(),
  ]);

  return {
    users,
    pagination: buildPaginationMeta(totalItems, page, limit),
  };
}
