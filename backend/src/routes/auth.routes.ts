import { Router } from "express";
import { login, getMe, register } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const router = Router();

// POST /api/auth/register — public admin self-signup
router.post("/register", register);

// POST /api/auth/login
router.post("/login", login);

// GET /api/auth/me — returns the current logged-in user
router.get("/me", requireAuth, getMe);

export default router;
