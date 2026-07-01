// =========================================
// FILE: src/controllers/boardController.js
// PURPOSE: Handle HTTP requests for board CRUD operations.
// =========================================

import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createNewBoard,
  getBoard,
  getUserBoards,
  updateExistingBoard,
  deleteExistingBoard,
} from "../services/boardService.js";

/**
 * POST /api/boards
 * Create a new board for the authenticated user.
 */
export const createBoard = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  const board = await createNewBoard({ title, description, userId: req.user.id });
  sendSuccess(res, "Board created successfully.", { board }, 201);
});

/**
 * GET /api/boards
 * List all boards belonging to the authenticated user (paginated).
 */
export const getBoards = asyncHandler(async (req, res) => {
  const result = await getUserBoards(req.user.id, req.query);
  sendSuccess(res, "Boards retrieved successfully.", result);
});

/**
 * GET /api/boards/:id
 * Get a single board by id (must belong to the authenticated user).
 */
export const getBoardById = asyncHandler(async (req, res) => {
  const board = await getBoard(req.params.id, req.user.id);
  sendSuccess(res, "Board retrieved successfully.", { board });
});

/**
 * PUT /api/boards/:id
 * Update a board's title and/or description.
 */
export const updateBoard = asyncHandler(async (req, res) => {
  const board = await updateExistingBoard(req.params.id, req.user.id, req.body);
  sendSuccess(res, "Board updated successfully.", { board });
});

/**
 * DELETE /api/boards/:id
 * Delete a board (cascades to its lists and tasks).
 */
export const deleteBoard = asyncHandler(async (req, res) => {
  await deleteExistingBoard(req.params.id, req.user.id);
  sendSuccess(res, "Board deleted successfully.", {});
});
