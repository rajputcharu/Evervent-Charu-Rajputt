/*
  Warnings:

  - A unique constraint covering the columns `[name,adminId]` on the table `Department` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[tool_name,vendor,adminId]` on the table `Subscription` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Department_name_key";

-- DropIndex
DROP INDEX "Subscription_tool_name_vendor_key";

-- AlterTable
ALTER TABLE "Department" ADD COLUMN     "adminId" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "adminId" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "adminId" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE UNIQUE INDEX "Department_name_adminId_key" ON "Department"("name", "adminId");

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_tool_name_vendor_adminId_key" ON "Subscription"("tool_name", "vendor", "adminId");
