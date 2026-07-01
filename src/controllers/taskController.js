// =========================================
// FILE: src/controllers/taskController.js
// PURPOSE: Handle HTTP requests for task CRUD, search, and filtering.
// =========================================

import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createNewTask,
  getTask,
  updateExistingTask,
  deleteExistingTask,
  searchTasks,
} from "../services/taskService.js";

/**
 * POST /api/tasks
 * Create a new task. Body must include list_id.
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, list_id } = req.body;
  const task = await createNewTask({
    title,
    description,
    status,
    listId: list_id,
    userId: req.user.id,
  });
  sendSuccess(res, "Task created successfully.", { task }, 201);
});

/**
 * GET /api/tasks
 * Get tasks with optional search, filter, and pagination.
 * Supports query params: ?status=&board_id=&list_id=&search=&page=&limit=
 */
export const getTasks = asyncHandler(async (req, res) => {
  const result = await searchTasks(req.user.id, req.query);
  sendSuccess(res, "Tasks retrieved successfully.", result);
});

/**
 * GET /api/tasks/:id
 * Get a single task by id.
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await getTask(req.params.id, req.user.id);
  sendSuccess(res, "Task retrieved successfully.", { task });
});

/**
 * PUT /api/tasks/:id
 * Update a task. Also triggers the PostgreSQL trigger for completed_at if
 * the status field is changed to or from "Done".
 */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await updateExistingTask(req.params.id, req.user.id, req.body);
  sendSuccess(res, "Task updated successfully.", { task });
});

/**
 * DELETE /api/tasks/:id
 * Delete a task.
 */
export const deleteTask = asyncHandler(async (req, res) => {
  await deleteExistingTask(req.params.id, req.user.id);
  sendSuccess(res, "Task deleted successfully.", {});
});
