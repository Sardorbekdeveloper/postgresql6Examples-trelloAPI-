// =========================================
// FILE: src/routes/userRoutes.js
// PURPOSE: Routes for user profile management.
//          All routes require a valid JWT (protect middleware).
// =========================================

import { Router } from "express";
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import { protect } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
import { updateUserSchema } from "../validators/userValidator.js";
import { idParamSchema, paginationQuerySchema } from "../validators/commonValidator.js";

const router = Router();

// All user routes require authentication
router.use(protect);

// GET /api/users?page=&limit=  - list all users
router.get("/", validate(paginationQuerySchema, "query"), getAllUsers);

// GET /api/users/:id  - get a user by id
router.get("/:id", validate(idParamSchema, "params"), getUserById);

// PUT /api/users/:id  - update a user (own account only)
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateUserSchema),
  updateUser
);

// DELETE /api/users/:id  - delete a user (own account only)
router.delete("/:id", validate(idParamSchema, "params"), deleteUser);

export default router;
