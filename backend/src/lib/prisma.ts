/**
 * Prisma Client Singleton
 *
 * WHY A SINGLETON?
 * ----------------
 * PrismaClient opens a connection pool to the database. Creating a new
 * PrismaClient instance on every import would exhaust connection limits fast.
 * The singleton pattern ensures only ONE instance exists per process.
 *
 * The `globalThis` trick is needed in development with hot-reload (ts-node
 * or Next.js): each hot-reload creates a new module scope but the same
 * process, so without this, we'd leak connections on every code change.
 */
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    // Log SQL queries in development for visibility; errors only in production
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  // Persist the instance across hot-reloads in development
  globalForPrisma.prisma = prisma;
}
