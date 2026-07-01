// =========================================
// FILE: src/services/taskService.js
// PURPOSE: Business logic for managing tasks: create, read, update,
//          delete, search, filter, and pagination. Ownership is verified
//          indirectly through list -> board -> user.
// =========================================

import AppError from "../utils/AppError.js";
import {
  createTask,
  findTaskById,
  updateTask,
  deleteTask,
  findTasks,
} from "../models/taskModel.js";
import { getOwnedListOrFail } from "./listService.js";
import { findListById } from "../models/listModel.js";
import { getOwnedBoardOrFail } from "./boardService.js";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination.js";

// Throws if the task doesn't exist or doesn't ultimately belong to the user
async function getOwnedTaskOrFail(taskId, userId) {
  const task = await findTaskById(taskId);
  if (!task) {
    throw new AppError("Task not found.", 404);
  }
  const list = await findListById(task.list_id);
  await getOwnedBoardOrFail(list.board_id, userId);
  return task;
}

export async function createNewTask({ title, description, status, listId, userId }) {
  // Confirms the list exists and belongs (via its board) to this user
  await getOwnedListOrFail(listId, userId);
  return createTask({ title, description, status, listId });
}

export async function getTask(taskId, userId) {
  return getOwnedTaskOrFail(taskId, userId);
}

export async function updateExistingTask(taskId, userId, fields) {
  await getOwnedTaskOrFail(taskId, userId);

  // If the task is being moved to a different list, verify the new list also belongs to the user
  if (fields.list_id) {
    await getOwnedListOrFail(fields.list_id, userId);
  }

  return updateTask(taskId, fields);
}

export async function deleteExistingTask(taskId, userId) {
  await getOwnedTaskOrFail(taskId, userId);
  return deleteTask(taskId);
}

/**
 * Search, filter, and paginate tasks that belong to the current user.
 * Since tasks don't store user_id directly, we restrict results by
 * requiring board_id or list_id (which we verify belong to the user),
 * OR by scanning across all of the user's own boards if neither is given.
 */
export async function searchTasks(userId, queryParams) {
  const { status, board_id: boardId, list_id: listId, search } = queryParams;
  const { page, limit, offset } = getPaginationParams(queryParams);

  // If a specific board or list was requested, verify ownership first
  if (boardId) {
    await getOwnedBoardOrFail(boardId, userId);
  }
  if (listId) {
    await getOwnedListOrFail(listId, userId);
  }

  // NOTE: The model always restricts results to boards owned by this user
  // (via an INNER JOIN on boards.user_id), so search results can never leak
  // another user's tasks even if board_id/list_id filters are omitted.
  const { tasks, totalItems } = await findTasks({
    userId,
    status,
    boardId,
    listId,
    search,
    limit,
    offset,
  });

  return {
    tasks,
    pagination: buildPaginationMeta(totalItems, page, limit),
  };
}

export { getOwnedTaskOrFail };
