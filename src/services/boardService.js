// =========================================
// FILE: src/services/boardService.js
// PURPOSE: Business logic for managing boards, including ownership checks
//          (a user may only view/edit/delete their own boards).
// =========================================

import AppError from "../utils/AppError.js";
import {
  createBoard,
  findBoardById,
  findBoardsByUser,
  countBoardsByUser,
  updateBoard,
  deleteBoard,
} from "../models/boardModel.js";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination.js";

// Throws if the board doesn't exist or doesn't belong to the given user
async function getOwnedBoardOrFail(boardId, userId) {
  const board = await findBoardById(boardId);
  if (!board) {
    throw new AppError("Board not found.", 404);
  }
  if (board.user_id !== userId) {
    throw new AppError("You do not have permission to access this board.", 403);
  }
  return board;
}

export async function createNewBoard({ title, description, userId }) {
  return createBoard({ title, description, userId });
}

export async function getBoard(boardId, userId) {
  return getOwnedBoardOrFail(boardId, userId);
}

export async function getUserBoards(userId, query) {
  const { page, limit, offset } = getPaginationParams(query);
  const [boards, totalItems] = await Promise.all([
    findBoardsByUser({ userId, limit, offset }),
    countBoardsByUser(userId),
  ]);

  return {
    boards,
    pagination: buildPaginationMeta(totalItems, page, limit),
  };
}

export async function updateExistingBoard(boardId, userId, fields) {
  await getOwnedBoardOrFail(boardId, userId);
  return updateBoard(boardId, fields);
}

export async function deleteExistingBoard(boardId, userId) {
  await getOwnedBoardOrFail(boardId, userId);
  return deleteBoard(boardId);
}

// Exported so other services (lists, tasks) can verify board ownership too
export { getOwnedBoardOrFail };
