/**
 * Subscription Validators (Zod Schemas)
 *
 * WHY ZOD?
 * --------
 * - Type-safe: inferred TypeScript types from schemas (no duplication)
 * - Composable: updateSubscriptionSchema reuses fields from create as optional
 * - Declarative: validation rules read like documentation
 * - Transform-friendly: parse() applies defaults (e.g. status defaults to TRIAL)
 */
import { z } from "zod";
import { Status, PaymentCycle } from "@prisma/client";

// Used for POST /api/subscriptions
export const createSubscriptionSchema = z.object({
  tool_name: z.string().min(1, "Tool name is required").max(100),
  vendor: z.string().min(1, "Vendor is required").max(100),
  plan: z.string().min(1, "Plan is required").max(100),
  // ISO 8601 datetime string expected from the client (e.g. "2024-01-01T00:00:00.000Z")
  start_date: z
    .string()
    .datetime({ message: "start_date must be a valid ISO 8601 datetime" }),
  renewal_date: z
    .string()
    .datetime({ message: "renewal_date must be a valid ISO 8601 datetime" }),
  payment_cycle: z.nativeEnum(PaymentCycle),
  // Defaults to TRIAL — new subscriptions start as trials
  status: z.nativeEnum(Status).default(Status.TRIAL),
  seats: z.number().int().positive("Seats must be a positive integer").default(1),
  cost: z.number().positive("Cost must be positive").optional(),
  ownerId: z.string().min(1, "Owner ID is required"),
  departmentIds: z.array(z.string()).min(1, "At least one department is required"),
});

// Used for PUT /api/subscriptions/:id
// All fields are optional — client sends only what changed
export const updateSubscriptionSchema = z.object({
  tool_name: z.string().min(1).max(100).optional(),
  vendor: z.string().min(1).max(100).optional(),
  plan: z.string().min(1).max(100).optional(),
  start_date: z.string().datetime().optional(),
  renewal_date: z.string().datetime().optional(),
  payment_cycle: z.nativeEnum(PaymentCycle).optional(),
  status: z.nativeEnum(Status).optional(),
  seats: z.number().int().positive().optional(),
  // null explicitly clears the cost; undefined means "don't change it"
  cost: z.number().positive().nullable().optional(),
  ownerId: z.string().min(1).optional(),
  // If provided, REPLACES the entire department list — must include at least one
  departmentIds: z.array(z.string()).min(1, "At least one department is required").optional(),
});

// Used for PATCH /api/subscriptions/:id/owner
export const transferOwnershipSchema = z.object({
  newOwnerId: z.string().min(1, "New owner ID is required"),
});

// TypeScript types inferred from schemas — single source of truth
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
export type TransferOwnershipInput = z.infer<typeof transferOwnershipSchema>;
