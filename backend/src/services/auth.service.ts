import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { AppError } from "../middlewares/errorHandler.middleware";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";
const JWT_EXPIRES_IN = "7d";

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError(401, "Invalid email or password");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, "Invalid email or password");

  if (!user.isActive) throw new AppError(403, "Your account has been deactivated. Please contact your admin.");

  // adminId: for ADMIN users it's their own id; for MEMBERs it's the id of the
  // admin who created them (stored in user.adminId at creation time).
  const adminId = user.role === "ADMIN" ? user.id : user.adminId;

  const token = jwt.sign(
    { userId: user.id, role: user.role, adminId },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!user) throw new AppError(404, "User not found");
  return user;
};

export const register = async (name: string, email: string, password: string) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError(409, "An account with this email already exists.");

  const passwordHash = await bcrypt.hash(password, 10);

  // Create a temporary record to get the generated id, then update adminId = id
  const user = await prisma.user.create({
    data: { name, email, role: "ADMIN", passwordHash },
  });

  // For admins, adminId = their own id (tenant key)
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { adminId: user.id },
    select: { id: true, name: true, email: true, role: true },
  });

  const token = jwt.sign(
    { userId: updated.id, role: updated.role, adminId: updated.id },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { token, user: updated };
};
