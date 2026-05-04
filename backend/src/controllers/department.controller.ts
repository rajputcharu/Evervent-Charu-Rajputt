import { Request, Response, NextFunction } from "express";
import * as departmentService from "../services/department.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export const getAllDepartments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const departments = await departmentService.getAllDepartments(adminId);
    res.json(departments);
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const department = await departmentService.createDepartment(req.body, adminId);
    res.status(201).json(department);
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const department = await departmentService.updateDepartment(req.params.id, req.body, adminId);
    res.json(department);
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    await departmentService.deleteDepartment(req.params.id, adminId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
