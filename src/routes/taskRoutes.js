// =========================================
// FILE: src/routes/taskRoutes.js
// PURPOSE: Routes for task CRUD, search, and filtering.
//          All routes require a valid JWT.
// =========================================

import { Router } from "express";
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import { protect } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from "../validators/taskValidator.js";
import { idParamSchema } from "../validators/commonValidator.js";

const router = Router();

router.use(protect);

// POST /api/tasks  - create a task (list_id must be in the body)
router.post("/", validate(createTaskSchema), createTask);

// GET /api/tasks?status=&board_id=&list_id=&search=&page=&limit=
// Supports search (ILIKE), filter by status/board/list, and pagination
router.get("/", validate(taskQuerySchema, "query"), getTasks);

// GET /api/tasks/:id  - get a single task
router.get("/:id", validate(idParamSchema, "params"), getTaskById);

// PUT /api/tasks/:id  - update a task (triggers completed_at logic in PostgreSQL)
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateTaskSchema),
  updateTask
);

// DELETE /api/tasks/:id  - delete a task
router.delete("/:id", validate(idParamSchema, "params"), deleteTask);

export default router;
