// =========================================
// FILE: src/routes/authRoutes.js
// PURPOSE: Routes for authentication (register, login, get me).
// =========================================

import { Router } from "express";
import { register, login, getMe } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
import { registerSchema, loginSchema } from "../validators/userValidator.js";

const router = Router();

// POST /api/auth/register  - create a new account
router.post("/register", validate(registerSchema), register);

// POST /api/auth/login  - get a JWT
router.post("/login", validate(loginSchema), login);

// GET /api/auth/me  - get the currently logged-in user (protected)
router.get("/me", protect, getMe);

export default router;
