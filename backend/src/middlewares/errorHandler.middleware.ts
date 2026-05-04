/**
 * Custom Application Error
 *
 * WHY A CUSTOM ERROR CLASS?
 * -------------------------
 * Express's default error handling only knows about generic JavaScript errors.
 * By creating AppError with a statusCode field, the centralized error handler
 * can distinguish between "known" errors (404, 409, 403) that we intentionally
 * throw from services vs unknown errors that need to be logged and masked.
 *
 * Usage: throw new AppError(404, "Subscription not found")
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public override readonly message: string
  ) {
    super(message);
    this.name = "AppError";
    // Required when extending built-in classes in TypeScript
    // to restore the prototype chain correctly
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/**
 * Centralized Error Handler Middleware
 *
 * HOW IT WORKS:
 * - Every route calls next(error) when something goes wrong
 * - Express routes error-shaped middleware (4 params) to this handler
 * - We inspect the error type and return the appropriate HTTP response
 *
 * Three layers of error handling:
 * 1. AppError     → known, intentional errors (404, 409, etc.)
 * 2. ZodError     → request validation failures (422)
 * 3. PrismaError  → database-level failures (unique violation, not found)
 * 4. Unknown      → masked 500 (never expose internals to client)
 */
import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction // 4th param required for Express to recognize as error handler
): void => {
  // 1. Known application errors (thrown deliberately from service layer)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // 2. Zod validation errors (invalid request body shape)
  if (err instanceof ZodError) {
    res.status(422).json({
      error: "Validation failed",
      details: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
    return;
  }

  // 3. Prisma database errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002: Unique constraint violation (e.g., duplicate tool+vendor)
    if (err.code === "P2002") {
      const fields = (err.meta?.target as string[])?.join(", ");
      res
        .status(409)
        .json({ error: `Duplicate entry: ${fields} must be unique.` });
      return;
    }

    // P2025: Record not found (e.g., invalid FK or findUniqueOrThrow)
    if (err.code === "P2025") {
      res.status(404).json({ error: "Record not found." });
      return;
    }
  }

  // 4. Unknown/unexpected errors — log server-side, hide details from client
  console.error("[Unhandled Error]", err);
  res
    .status(500)
    .json({ error: "An unexpected error occurred. Please try again later." });
};
