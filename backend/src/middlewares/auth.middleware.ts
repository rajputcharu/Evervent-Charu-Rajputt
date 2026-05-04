import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./errorHandler.middleware";
import { prisma } from "../lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";

export interface AuthenticatedRequest extends Request {
  user?: { userId: string; role: string; adminId: string };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required"));
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as {
      userId: string;
      role: string;
      adminId?: string; // optional to handle pre-existing tokens
    };

    // If the token predates multi-tenancy (no adminId), resolve it from the DB
    let adminId = payload.adminId;
    if (!adminId) {
      const user = await prisma.user.findUnique({ where: { id: payload.userId } });
      if (!user) return next(new AppError(401, "Invalid or expired token"));
      adminId = user.role === "ADMIN" ? user.id : user.adminId;
    }

    req.user = { userId: payload.userId, role: payload.role, adminId };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired token"));
  }
};

export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  requireAuth(req, res, (err?: unknown) => {
    if (err) return next(err);
    if (req.user?.role !== "ADMIN") {
      return next(new AppError(403, "Admin access required"));
    }
    next();
  });
};
