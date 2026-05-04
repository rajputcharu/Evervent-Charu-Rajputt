/**
 * Subscription Service — Business Logic Layer
 *
 * WHY A SERVICE LAYER?
 * --------------------
 * Controllers handle HTTP (req/res). Services handle business logic.
 * Keeping them separate means:
 * 1. Business rules are testable without spinning up an HTTP server
 * 2. Logic can be reused from CLI scripts, cron jobs, or different controllers
 * 3. Controllers stay thin and readable (just wire req → service → res)
 *
 * Every function here:
 * - Receives plain data (not Request objects)
 * - Returns plain data (not Response objects)
 * - Throws AppError for known failures → controller calls next(err)
 */
import { Prisma, Status } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { AppError } from "../middlewares/errorHandler.middleware";
import {
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from "../validators/subscription.validator";

/**
 * Shared include config — always load owner + departments with subscriptions.
 * Defined once to avoid duplicating this object in every query.
 */
const SUBSCRIPTION_INCLUDE = {
  owner: { select: { id: true, name: true, email: true } },
  departments: true,
} satisfies Prisma.SubscriptionInclude;

// ---------------------------------------------------------------------------
// CREATE
// ---------------------------------------------------------------------------

/**
 * Creates a new subscription.
 *
 * HOW TRANSACTIONS PREVENT PARTIAL FAILURES:
 * -------------------------------------------
 * Creating a subscription involves two DB operations:
 *   1. INSERT into Subscription table
 *   2. INSERT into the implicit _DepartmentToSubscription join table
 *
 * Without a transaction: if step 1 succeeds but step 2 fails (e.g., invalid
 * department ID), we'd have an orphaned subscription with no departments.
 * The data would be inconsistent and hard to detect.
 *
 * With prisma.$transaction: both operations are wrapped in a single DB
 * transaction. If any operation inside throws, PostgreSQL rolls back ALL
 * changes — it's as if neither operation ever happened.
 */
export const createSubscription = async (data: CreateSubscriptionInput, adminId: string) => {
  const { departmentIds, ...subscriptionData } = data;

  // Business rule: duplicate (tool_name + vendor) per tenant is not allowed.
  const existing = await prisma.subscription.findFirst({
    where: {
      tool_name: subscriptionData.tool_name,
      vendor: subscriptionData.vendor,
      adminId,
      deletedAt: null,
    },
  });

  if (existing) {
    throw new AppError(
      409,
      `A subscription for "${subscriptionData.tool_name}" by "${subscriptionData.vendor}" already exists.`
    );
  }

  // Verify the owner belongs to this tenant
  const owner = await prisma.user.findFirst({
    where: { id: subscriptionData.ownerId, adminId },
  });
  if (!owner) {
    throw new AppError(
      404,
      `Owner with ID "${subscriptionData.ownerId}" not found.`
    );
  }

  // Atomic operation: create subscription + connect departments in one transaction
  return prisma.$transaction(async (tx) => {
    return tx.subscription.create({
      data: {
        ...subscriptionData,
        adminId,
        start_date: new Date(subscriptionData.start_date),
        renewal_date: new Date(subscriptionData.renewal_date),
        departments:
          departmentIds.length > 0
            ? { connect: departmentIds.map((id) => ({ id })) }
            : undefined,
      },
      include: SUBSCRIPTION_INCLUDE,
    });
  });
};

// ---------------------------------------------------------------------------
// READ ALL
// ---------------------------------------------------------------------------

/**
 * Returns all non-deleted subscriptions with optional filters.
 * Ordered by renewal_date ASC so soonest-expiring appear first.
 */
export const getAllSubscriptions = async (
  filters: { status?: Status; departmentId?: string },
  adminId: string
) => {
  const where: Prisma.SubscriptionWhereInput = {
    deletedAt: null,
    adminId,
  };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.departmentId) {
    where.departments = { some: { id: filters.departmentId } };
  }

  return prisma.subscription.findMany({
    where,
    include: SUBSCRIPTION_INCLUDE,
    orderBy: { renewal_date: "asc" },
  });
};

// ---------------------------------------------------------------------------
// READ ONE
// ---------------------------------------------------------------------------

/**
 * Returns a single subscription by ID.
 * Throws 404 if not found or soft-deleted.
 */
export const getSubscriptionById = async (id: string, adminId: string) => {
  const subscription = await prisma.subscription.findFirst({
    where: { id, adminId, deletedAt: null },
    include: SUBSCRIPTION_INCLUDE,
  });

  if (!subscription) {
    throw new AppError(404, `Subscription with ID "${id}" not found.`);
  }

  return subscription;
};

// ---------------------------------------------------------------------------
// UPDATE
// ---------------------------------------------------------------------------

/**
 * Updates an existing subscription.
 *
 * DEPARTMENT UPDATE STRATEGY (inside a transaction):
 * ---------------------------------------------------
 * Prisma M2M doesn't have a "set all" operation in one step.
 * To replace the department list, we:
 *   Step 1: set: [] → disconnects ALL current department links
 *   Step 2: connect: newIds → creates new links
 * Both steps are inside a transaction — if step 2 fails (e.g., bad dept ID),
 * step 1 is rolled back and the original departments are preserved.
 */
export const updateSubscription = async (
  id: string,
  data: UpdateSubscriptionInput,
  adminId: string
) => {
  const { departmentIds, ...updateData } = data;

  // Guard: ensure subscription exists and belongs to this tenant
  await getSubscriptionById(id, adminId);

  // If tool_name or vendor is changing, check the new combination isn't already taken within this tenant
  if (updateData.tool_name !== undefined || updateData.vendor !== undefined) {
    const current = await prisma.subscription.findUnique({ where: { id } });
    const newToolName = updateData.tool_name ?? current!.tool_name;
    const newVendor = updateData.vendor ?? current!.vendor;

    const conflict = await prisma.subscription.findFirst({
      where: {
        tool_name: newToolName,
        vendor: newVendor,
        adminId,
        deletedAt: null,
        NOT: { id },
      },
    });

    if (conflict) {
      throw new AppError(
        409,
        `A subscription for "${newToolName}" by "${newVendor}" already exists.`
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    // If departments are being updated, first clear the existing M2M links
    if (departmentIds !== undefined) {
      await tx.subscription.update({
        where: { id },
        data: { departments: { set: [] } }, // Disconnect all existing departments
      });
    }

    // Apply the rest of the updates (+ reconnect departments if provided)
    return tx.subscription.update({
      where: { id },
      data: {
        ...updateData,
        ...(updateData.start_date && {
          start_date: new Date(updateData.start_date),
        }),
        ...(updateData.renewal_date && {
          renewal_date: new Date(updateData.renewal_date),
        }),
        ...(departmentIds !== undefined && {
          departments: {
            connect: departmentIds.map((dId) => ({ id: dId })),
          },
        }),
      },
      include: SUBSCRIPTION_INCLUDE,
    });
  });
};

// ---------------------------------------------------------------------------
// DELETE (Soft)
// ---------------------------------------------------------------------------

/**
 * Soft-deletes a subscription by setting deletedAt to now().
 *
 * WHY SOFT DELETE INSTEAD OF HARD DELETE?
 * ----------------------------------------
 * Subscriptions are financial/compliance records. Hard deletion would:
 * - Lose audit trail (who cancelled what, when)
 * - Break any historical reports referencing the subscription
 * - Make accidental deletions unrecoverable
 *
 * With soft delete, the record stays in the DB. All queries filter
 * `deletedAt: null`, so it disappears from the application. It can be
 * restored by an admin if needed.
 */
export const deleteSubscription = async (id: string, adminId: string) => {
  // Verify it exists and belongs to this tenant before deleting
  await getSubscriptionById(id, adminId);

  return prisma.subscription.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
};

// ---------------------------------------------------------------------------
// TRANSFER OWNERSHIP
// ---------------------------------------------------------------------------

/**
 * Transfers subscription ownership to a new user.
 *
 * Uses a transaction because we need to:
 * 1. Verify the new owner exists (read)
 * 2. Update the ownerId (write)
 *
 * Without a transaction, another concurrent request could delete the new owner
 * between our check and our update. Inside a transaction, the read and write
 * are atomic — the state we checked is guaranteed to be the state we update.
 */
export const transferOwnership = async (
  subscriptionId: string,
  newOwnerId: string,
  adminId: string
) => {
  return prisma.$transaction(async (tx) => {
    // Step 1: verify subscription exists and belongs to this tenant
    const subscription = await tx.subscription.findFirst({
      where: { id: subscriptionId, adminId, deletedAt: null },
    });
    if (!subscription) {
      throw new AppError(
        404,
        `Subscription with ID "${subscriptionId}" not found.`
      );
    }

    // Step 2: verify the new owner belongs to this tenant
    const newOwner = await tx.user.findFirst({ where: { id: newOwnerId, adminId } });
    if (!newOwner) {
      throw new AppError(404, `User with ID "${newOwnerId}" not found.`);
    }

    // Step 3: atomically update the ownership
    return tx.subscription.update({
      where: { id: subscriptionId },
      data: { ownerId: newOwnerId },
      include: SUBSCRIPTION_INCLUDE,
    });
  });
};

// ---------------------------------------------------------------------------
// EXPIRING SOON
// ---------------------------------------------------------------------------

/**
 * Returns active/trial subscriptions expiring within the next N days.
 * Used for renewal alerts on the dashboard.
 *
 * HOW THIS SCALES:
 * ----------------
 * For large datasets, add a DB index on (renewal_date, status, deletedAt).
 * For real-time alerts, move this to a scheduled job (cron / BullMQ) that
 * runs nightly and sends email/Slack notifications to subscription owners.
 */
export const getExpiringSubscriptions = async (days = 30, adminId: string) => {
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  return prisma.subscription.findMany({
    where: {
      deletedAt: null,
      adminId,
      status: { in: [Status.ACTIVE, Status.TRIAL] },
      renewal_date: {
        gte: now,
        lte: futureDate,
      },
    },
    include: SUBSCRIPTION_INCLUDE,
    orderBy: { renewal_date: "asc" },
  });
};
