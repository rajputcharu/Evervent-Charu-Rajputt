import { prisma } from "../lib/prisma";
import { AppError } from "../middlewares/errorHandler.middleware";
import { CreateDepartmentInput, UpdateDepartmentInput } from "../validators/department.validator";

export const getAllDepartments = async (adminId: string) => {
  return prisma.department.findMany({ where: { adminId }, orderBy: { name: "asc" } });
};

export const createDepartment = async (data: CreateDepartmentInput, adminId: string) => {
  const existing = await prisma.department.findUnique({
    where: { name_adminId: { name: data.name, adminId } },
  });
  if (existing) {
    throw new AppError(409, `Department "${data.name}" already exists.`);
  }

  return prisma.department.create({ data: { ...data, adminId } });
};

export const updateDepartment = async (id: string, data: UpdateDepartmentInput, adminId: string) => {
  const existing = await prisma.department.findFirst({ where: { id, adminId } });
  if (!existing) throw new AppError(404, "Department not found.");

  if (data.name !== existing.name) {
    const conflict = await prisma.department.findUnique({
      where: { name_adminId: { name: data.name, adminId } },
    });
    if (conflict) throw new AppError(409, `Department "${data.name}" already exists.`);
  }

  return prisma.department.update({ where: { id }, data: { name: data.name } });
};

export const deleteDepartment = async (id: string, adminId: string) => {
  const existing = await prisma.department.findFirst({ where: { id, adminId } });
  if (!existing) throw new AppError(404, "Department not found.");
  await prisma.department.delete({ where: { id } });
};
