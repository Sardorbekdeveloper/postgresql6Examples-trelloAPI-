// =========================================
// FILE: src/controllers/statsController.js
// PURPOSE: Handle HTTP requests for statistics endpoints.
// =========================================

import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getGlobalStats,
  getSingleBoardStats,
  getSingleListStats,
  getAllUserBoardStats,
} from "../services/statsService.js";

/**
 * GET /api/stats
 * Returns overall task statistics across every task in the system.
 */
export const getGlobalStatistics = asyncHandler(async (req, res) => {
  const stats = await getGlobalStats();
  sendSuccess(res, "Global statistics retrieved successfully.", { stats });
});

/**
 * GET /api/stats/boards
 * Returns task statistics for all boards belonging to the current user.
 */
export const getUserBoardStatistics = asyncHandler(async (req, res) => {
  const stats = await getAllUserBoardStats(req.user.id);
  sendSuccess(res, "Board statistics retrieved successfully.", { stats });
});

/**
 * GET /api/stats/boards/:id
 * Returns task statistics for a single board.
 */
export const getBoardStatistics = asyncHandler(async (req, res) => {
  const stats = await getSingleBoardStats(req.params.id, req.user.id);
  sendSuccess(res, "Board statistics retrieved successfully.", { stats });
});

/**
 * GET /api/stats/lists/:id
 * Returns task statistics for a single list.
 */
export const getListStatistics = asyncHandler(async (req, res) => {
  const stats = await getSingleListStats(req.params.id, req.user.id);
  sendSuccess(res, "List statistics retrieved successfully.", { stats });
});
