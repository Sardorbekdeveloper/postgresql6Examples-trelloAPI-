// =========================================
// FILE: src/routes/listRoutes.js
// PURPOSE: Routes for list CRUD operations.
//          All routes require a valid JWT.
// =========================================

import { Router } from "express";
import {
  createList,
  getListById,
  updateList,
  deleteList,
} from "../controllers/listController.js";
import { protect } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
import { createListSchema, updateListSchema } from "../validators/listValidator.js";
import { idParamSchema } from "../validators/commonValidator.js";

const router = Router();

router.use(protect);

// POST /api/lists  - create a list (board_id must be in the body)
router.post("/", validate(createListSchema), createList);

// GET /api/lists/:id  - get a single list
router.get("/:id", validate(idParamSchema, "params"), getListById);

// PUT /api/lists/:id  - update a list's title
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateListSchema),
  updateList
);

// DELETE /api/lists/:id  - delete a list (cascades to its tasks)
router.delete("/:id", validate(idParamSchema, "params"), deleteList);

export default router;
