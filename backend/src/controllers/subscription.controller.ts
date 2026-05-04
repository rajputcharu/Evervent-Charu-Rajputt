import { Request, Response, NextFunction } from "express";
import { Status } from "@prisma/client";
import * as subscriptionService from "../services/subscription.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export const createSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const subscription = await subscriptionService.createSubscription(req.body, adminId);
    res.status(201).json(subscription);
  } catch (error) {
    next(error);
  }
};

export const getAllSubscriptions = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const { status, departmentId } = req.query;
    const subscriptions = await subscriptionService.getAllSubscriptions(
      {
        status: status as Status | undefined,
        departmentId: departmentId as string | undefined,
      },
      adminId
    );
    res.json(subscriptions);
  } catch (error) {
    next(error);
  }
};

export const getSubscriptionById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const subscription = await subscriptionService.getSubscriptionById(req.params.id, adminId);
    res.json(subscription);
  } catch (error) {
    next(error);
  }
};

export const updateSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const subscription = await subscriptionService.updateSubscription(
      req.params.id,
      req.body,
      adminId
    );
    res.json(subscription);
  } catch (error) {
    next(error);
  }
};

export const deleteSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    await subscriptionService.deleteSubscription(req.params.id, adminId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const transferOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const subscription = await subscriptionService.transferOwnership(
      req.params.id,
      req.body.newOwnerId,
      adminId
    );
    res.json(subscription);
  } catch (error) {
    next(error);
  }
};

export const getExpiringSubscriptions = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { adminId } = (req as AuthenticatedRequest).user!;
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;
    const subscriptions = await subscriptionService.getExpiringSubscriptions(days, adminId);
    res.json(subscriptions);
  } catch (error) {
    next(error);
  }
};
