import { Router } from "express";
import {
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../controllers/department.controller";
import { validate } from "../middlewares/validate.middleware";
import { createDepartmentSchema, updateDepartmentSchema } from "../validators/department.validator";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", requireAuth, getAllDepartments);
router.post("/", requireAdmin, validate(createDepartmentSchema), createDepartment);
router.put("/:id", requireAdmin, validate(updateDepartmentSchema), updateDepartment);
router.delete("/:id", requireAdmin, deleteDepartment);

export default router;
