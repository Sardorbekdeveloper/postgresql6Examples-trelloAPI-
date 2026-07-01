// =========================================
// FILE: src/services/listService.js
// PURPOSE: Business logic for managing lists. Ownership is verified
//          indirectly through the parent board's user_id.
// =========================================

import AppError from "../utils/AppError.js";
import {
  createList,
  findListById,
  findListsByBoard,
  countListsByBoard,
  updateList,
  deleteList,
} from "../models/listModel.js";
import { getOwnedBoardOrFail } from "./boardService.js";
import { getPaginationParams, buildPaginationMeta } from "../utils/pagination.js";

// Throws if the list doesn't exist, or if its parent board doesn't belong to the user
async function getOwnedListOrFail(listId, userId) {
  const list = await findListById(listId);
  if (!list) {
    throw new AppError("List not found.", 404);
  }
  // This also verifies ownership, since getOwnedBoardOrFail throws on mismatch
  await getOwnedBoardOrFail(list.board_id, userId);
  return list;
}

export async function createNewList({ title, boardId, userId }) {
  // Make sure the user actually owns the board they're adding a list to
  await getOwnedBoardOrFail(boardId, userId);
  return createList({ title, boardId });
}

export async function getList(listId, userId) {
  return getOwnedListOrFail(listId, userId);
}

export async function getBoardLists(boardId, userId, query) {
  await getOwnedBoardOrFail(boardId, userId);

  const { page, limit, offset } = getPaginationParams(query);
  const [lists, totalItems] = await Promise.all([
    findListsByBoard({ boardId, limit, offset }),
    countListsByBoard(boardId),
  ]);

  return {
    lists,
    pagination: buildPaginationMeta(totalItems, page, limit),
  };
}

export async function updateExistingList(listId, userId, fields) {
  await getOwnedListOrFail(listId, userId);
  return updateList(listId, fields);
}

export async function deleteExistingList(listId, userId) {
  await getOwnedListOrFail(listId, userId);
  return deleteList(listId);
}

export { getOwnedListOrFail };
