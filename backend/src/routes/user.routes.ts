import { Router } from "express";
import { getAllUsers, getUserById, createUser, updateUser, deleteUser } from "../controllers/user.controller";
import { validate } from "../middlewares/validate.middleware";
import { createUserSchema, updateUserSchema } from "../validators/user.validator";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", requireAuth, getAllUsers);
router.get("/:id", requireAuth, getUserById);
router.post("/", requireAdmin, validate(createUserSchema), createUser);
router.put("/:id", requireAdmin, validate(updateUserSchema), updateUser);
router.delete("/:id", requireAdmin, deleteUser);

export default router;
