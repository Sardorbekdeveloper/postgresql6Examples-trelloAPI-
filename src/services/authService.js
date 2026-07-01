// =========================================
// FILE: src/services/authService.js
// PURPOSE: Business logic for registering and logging in users.
// =========================================

import bcrypt from "bcrypt";
import AppError from "../utils/AppError.js";
import { signToken } from "../utils/jwt.js";
import { createUser, findUserByEmail } from "../models/userModel.js";

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10;

export async function registerUser({ name, email, password }) {
  // Check if a user with this email already exists
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new AppError("A user with this email already exists.", 409);
  }

  // Hash the password before storing it - we NEVER store plain text passwords
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await createUser({ name, email, hashedPassword });

  const token = signToken(user.id);

  return { user, token };
}

export async function loginUser({ email, password }) {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password.", 401);
  }

  const token = signToken(user.id);

  // Strip the password hash before returning the user object
  const { password: _password, ...safeUser } = user;

  return { user: safeUser, token };
}
