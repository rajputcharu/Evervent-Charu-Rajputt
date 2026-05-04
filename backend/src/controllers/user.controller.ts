import { Request, Response, NextFunction } from "express";
import * as userService from "../services/user.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { AppError } from "../middlewares/errorHandler.middleware";

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const users = await userService.getAllUsers(adminId);
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const user = await userService.getUserById(req.params.id, adminId);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const user = await userService.createUser(req.body, adminId);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authUser = (req as AuthenticatedRequest).user!;
    // Prevent non-admins from escalating their own role
    if (authUser.role !== "ADMIN" && req.body.role !== undefined) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    const user = await userService.updateUser(req.params.id, req.body, authUser.adminId);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId, userId } = (req as AuthenticatedRequest).user!;
    // Prevent an admin from deleting themselves
    if (req.params.id === userId) {
      throw new AppError(400, "Cannot delete your own account.");
    }
    await userService.deleteUser(req.params.id, adminId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
