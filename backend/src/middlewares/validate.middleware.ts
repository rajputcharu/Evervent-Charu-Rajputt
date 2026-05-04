/**
 * Validation Middleware Factory
 *
 * WHY A MIDDLEWARE FACTORY?
 * -------------------------
 * Each route has a different Zod schema. Rather than duplicating validation
 * code in every controller, we create a factory that returns a middleware
 * configured for the given schema.
 *
 * Usage: router.post("/", validate(createSubscriptionSchema), controller)
 *
 * WHAT IT DOES:
 * - Parses req.body against the Zod schema
 * - Replaces req.body with the parsed result (so defaults like status: "TRIAL"
 *   are automatically applied)
 * - On failure, calls next(ZodError) → caught by centralized error handler → 422
 */
import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError } from "zod";

export const validate =
  (schema: AnyZodObject) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      // parse() throws ZodError if validation fails
      // It also applies transformations (e.g., default values)
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(error); // Passed to centralized errorHandler → 422 response
      } else {
        next(error);
      }
    }
  };
