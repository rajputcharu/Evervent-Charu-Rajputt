/**
 * Express Application Setup
 *
 * This file wires together all middleware and routes.
 * It does NOT start the server — that's server.ts.
 * Keeping them separate makes the app testable (import app without listening).
 */
import express from "express";
import cors from "cors";

import { errorHandler } from "./middlewares/errorHandler.middleware";
import authRoutes from "./routes/auth.routes";
import subscriptionRoutes from "./routes/subscription.routes";
import userRoutes from "./routes/user.routes";
import departmentRoutes from "./routes/department.routes";

const app = express();

// --- Global Middleware -------------------------------------------------------

// CORS: allow the frontend origin to call this API
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

// Parse JSON request bodies
app.use(express.json());

// --- Routes ------------------------------------------------------------------
// Route → Controller → Service → Prisma (clean architecture layers)

app.use("/api/auth", authRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);

// Health check — useful for container orchestration (K8s, ECS)
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// --- Centralized Error Handler -----------------------------------------------
// MUST be registered LAST — Express identifies error handlers by their 4-param signature
app.use(errorHandler);

export default app;
