// =========================================
// FILE: src/routes/boardRoutes.js
// PURPOSE: Routes for board CRUD operations.
//          All routes require a valid JWT.
// =========================================

import { Router } from "express";
import {
  createBoard,
  getBoards,
  getBoardById,
  updateBoard,
  deleteBoard,
} from "../controllers/boardController.js";
import { getListsByBoard } from "../controllers/listController.js";
import { protect } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
import { createBoardSchema, updateBoardSchema } from "../validators/boardValidator.js";
import {
  idParamSchema,
  boardIdParamSchema,
  paginationQuerySchema,
} from "../validators/commonValidator.js";

const router = Router();

router.use(protect);

// POST /api/boards  - create a board
router.post("/", validate(createBoardSchema), createBoard);

// GET /api/boards?page=&limit=  - list the user's boards
router.get("/", validate(paginationQuerySchema, "query"), getBoards);

// GET /api/boards/:id  - get a single board
router.get("/:id", validate(idParamSchema, "params"), getBoardById);

// PUT /api/boards/:id  - update a board
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateBoardSchema),
  updateBoard
);

// DELETE /api/boards/:id  - delete a board (cascades to lists and tasks)
router.delete("/:id", validate(idParamSchema, "params"), deleteBoard);

// GET /api/boards/:boardId/lists?page=&limit=  - list all lists inside a board
router.get(
  "/:boardId/lists",
  validate(boardIdParamSchema, "params"),
  validate(paginationQuerySchema, "query"),
  getListsByBoard
);

export default router;
