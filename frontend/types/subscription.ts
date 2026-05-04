/**
 * Shared TypeScript types for the frontend.
 * These mirror the Prisma models and API response shapes.
 * Defined once here — used in components, pages, and API lib.
 */

export type Status = "TRIAL" | "ACTIVE" | "PAUSED" | "CANCELLED" | "EXPIRED";
export type PaymentCycle = "MONTHLY" | "YEARLY";
export type Role = "ADMIN" | "MEMBER";

export interface Department {
  id: string;
  name: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role?: Role;
  isActive?: boolean;
  createdAt?: string;
}

export interface Subscription {
  id: string;
  tool_name: string;
  vendor: string;
  plan: string;
  start_date: string;      // ISO datetime string from API
  renewal_date: string;    // ISO datetime string from API
  payment_cycle: PaymentCycle;
  status: Status;
  seats: number;
  cost?: number | null;
  owner: User;
  departments: Department[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubscriptionPayload {
  tool_name: string;
  vendor: string;
  plan: string;
  start_date: string;      // ISO datetime string
  renewal_date: string;    // ISO datetime string
  payment_cycle: PaymentCycle;
  status: Status;
  seats: number;
  cost?: number;
  ownerId: string;
  departmentIds: string[];
}

export type UpdateSubscriptionPayload = Partial<CreateSubscriptionPayload>;
