import { prisma } from "../lib/prisma";
import { AppError } from "../middlewares/errorHandler.middleware";
import { CreateUserInput, UpdateUserInput } from "../validators/user.validator";
import bcrypt from "bcryptjs";

export const getAllUsers = async (adminId: string) => {
  return prisma.user.findMany({
    where: { adminId },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    orderBy: { name: "asc" },
  });
};

export const getUserById = async (id: string, adminId: string) => {
  const user = await prisma.user.findFirst({
    where: { id, adminId },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  });
  if (!user) throw new AppError(404, "User not found.");
  return user;
};

export const createUser = async (data: CreateUserInput, adminId: string) => {
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });
  if (existing) {
    throw new AppError(
      409,
      `User with email "${data.email}" already exists.`
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      role: data.role,
      passwordHash,
      adminId, // Tag with the creating admin's id
    },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
};

export const updateUser = async (id: string, data: UpdateUserInput, adminId: string) => {
  const existing = await prisma.user.findFirst({ where: { id, adminId } });
  if (!existing) throw new AppError(404, "User not found.");

  if (data.email && data.email !== existing.email) {
    const conflict = await prisma.user.findUnique({ where: { email: data.email } });
    if (conflict) throw new AppError(409, `Email "${data.email}" is already in use.`);
  }

  const updateData: {
    name?: string;
    email?: string;
    role?: typeof existing.role;
    passwordHash?: string;
    isActive?: boolean;
  } = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.password !== undefined) updateData.passwordHash = await bcrypt.hash(data.password, 10);
  if (data.isActive !== undefined) updateData.isActive = data.isActive;

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  });
};

export const deleteUser = async (id: string, adminId: string) => {
  const existing = await prisma.user.findFirst({ where: { id, adminId } });
  if (!existing) throw new AppError(404, "User not found.");
  await prisma.user.delete({ where: { id } });
};
