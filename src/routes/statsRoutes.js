// =========================================
// FILE: src/routes/statsRoutes.js
// PURPOSE: Routes for task statistics at global, board, and list levels.
//          All routes require a valid JWT.
// =========================================

import { Router } from "express";
import {
  getGlobalStatistics,
  getUserBoardStatistics,
  getBoardStatistics,
  getListStatistics,
} from "../controllers/statsController.js";
import { protect } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
import { idParamSchema } from "../validators/commonValidator.js";

const router = Router();

router.use(protect);

// GET /api/stats  - overall task counts across the entire system
router.get("/", getGlobalStatistics);

// GET /api/stats/boards  - stats for all boards owned by the current user
router.get("/boards", getUserBoardStatistics);

// GET /api/stats/boards/:id  - stats for a single board
router.get("/boards/:id", validate(idParamSchema, "params"), getBoardStatistics);

// GET /api/stats/lists/:id  - stats for a single list
router.get("/lists/:id", validate(idParamSchema, "params"), getListStatistics);

export default router;
