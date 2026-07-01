// =========================================
// FILE: src/services/statsService.js
// PURPOSE: Business logic for computing task statistics
//          at the global, board, and list level.
// =========================================

import AppError from "../utils/AppError.js";
import {
  getOverallStats,
  getBoardStats,
  getListStats,
  getStatsForUserBoards,
} from "../models/taskModel.js";
import { getOwnedBoardOrFail } from "./boardService.js";
import { getOwnedListOrFail } from "./listService.js";

/**
 * Adds completed/pending percentage fields to a raw stats row.
 * Avoids division-by-zero when total_tasks is 0.
 */
function addPercentages(stats) {
  const total = stats.total_tasks || 0;
  return {
    ...stats,
    completed_percentage: total > 0 ? Math.round((stats.done_tasks / total) * 100) : 0,
    pending_percentage: total > 0 ? Math.round((stats.pending_tasks / total) * 100) : 0,
    in_progress_percentage:
      total > 0 ? Math.round((stats.in_progress_tasks / total) * 100) : 0,
  };
}

// Global stats across all tasks in the entire system
export async function getGlobalStats() {
  const raw = await getOverallStats();
  return addPercentages(raw);
}

// Stats scoped to a single board (ownership check included)
export async function getSingleBoardStats(boardId, userId) {
  await getOwnedBoardOrFail(boardId, userId);
  const raw = await getBoardStats(boardId);
  if (!raw) {
    throw new AppError("Board stats not found.", 404);
  }
  return addPercentages(raw);
}

// Stats scoped to a single list (ownership check included)
export async function getSingleListStats(listId, userId) {
  await getOwnedListOrFail(listId, userId);
  const raw = await getListStats(listId);
  if (!raw) {
    throw new AppError("List stats not found.", 404);
  }
  return addPercentages(raw);
}

// Stats for every board that belongs to the current user
export async function getAllUserBoardStats(userId) {
  const rows = await getStatsForUserBoards(userId);
  return rows.map(addPercentages);
}
