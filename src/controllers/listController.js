// =========================================
// FILE: src/controllers/listController.js
// PURPOSE: Handle HTTP requests for list CRUD operations.
// =========================================

import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createNewList,
  getList,
  getBoardLists,
  updateExistingList,
  deleteExistingList,
} from "../services/listService.js";

/**
 * POST /api/lists
 * Create a new list. The body must include board_id.
 */
export const createList = asyncHandler(async (req, res) => {
  const { title, board_id } = req.body;
  const list = await createNewList({ title, boardId: board_id, userId: req.user.id });
  sendSuccess(res, "List created successfully.", { list }, 201);
});

/**
 * GET /api/boards/:boardId/lists
 * Get all lists inside a specific board (paginated).
 */
export const getListsByBoard = asyncHandler(async (req, res) => {
  const result = await getBoardLists(req.params.boardId, req.user.id, req.query);
  sendSuccess(res, "Lists retrieved successfully.", result);
});

/**
 * GET /api/lists/:id
 * Get a single list by id.
 */
export const getListById = asyncHandler(async (req, res) => {
  const list = await getList(req.params.id, req.user.id);
  sendSuccess(res, "List retrieved successfully.", { list });
});

/**
 * PUT /api/lists/:id
 * Update a list's title.
 */
export const updateList = asyncHandler(async (req, res) => {
  const list = await updateExistingList(req.params.id, req.user.id, req.body);
  sendSuccess(res, "List updated successfully.", { list });
});

/**
 * DELETE /api/lists/:id
 * Delete a list (cascades to its tasks).
 */
export const deleteList = asyncHandler(async (req, res) => {
  await deleteExistingList(req.params.id, req.user.id);
  sendSuccess(res, "List deleted successfully.", {});
});
