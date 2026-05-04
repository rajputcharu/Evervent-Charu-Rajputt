/**
 * Subscription Routes
 *
 * IMPORTANT: /expiring must be registered BEFORE /:id
 * Otherwise, Express would try to match "expiring" as an :id parameter
 * and call getSubscriptionById("expiring") → 404 instead of the right handler.
 */
import { Router } from "express";
import {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionById,
  updateSubscription,
  deleteSubscription,
  transferOwnership,
  getExpiringSubscriptions,
} from "../controllers/subscription.controller";
import { validate } from "../middlewares/validate.middleware";
import {
  createSubscriptionSchema,
  updateSubscriptionSchema,
  transferOwnershipSchema,
} from "../validators/subscription.validator";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

// GET /api/subscriptions/expiring?days=30
router.get("/expiring", requireAuth, getExpiringSubscriptions);

// POST /api/subscriptions
router.post("/", requireAdmin, validate(createSubscriptionSchema), createSubscription);

// GET /api/subscriptions?status=ACTIVE&departmentId=xxx
router.get("/", requireAuth, getAllSubscriptions);

// GET /api/subscriptions/:id
router.get("/:id", requireAuth, getSubscriptionById);

// PUT /api/subscriptions/:id
router.put("/:id", requireAdmin, validate(updateSubscriptionSchema), updateSubscription);

// DELETE /api/subscriptions/:id  (soft delete)
router.delete("/:id", requireAdmin, deleteSubscription);

// PATCH /api/subscriptions/:id/owner  (ownership transfer)
router.patch(
  "/:id/owner",
  requireAdmin,
  validate(transferOwnershipSchema),
  transferOwnership
);

export default router;
