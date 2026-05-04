/**
 * API Client Library
 *
 * Centralizes all backend API calls in one place.
 * Each function corresponds to a backend endpoint.
 *
 * WHY A CENTRALIZED API LIB?
 * ---------------------------
 * - If the API URL or endpoint changes, update in one place
 * - Error handling is consistent (fetchJSON throws with a clean message)
 * - Components stay clean — no fetch() calls scattered across the codebase
 */
import {
  Subscription,
  CreateSubscriptionPayload,
  UpdateSubscriptionPayload,
  User,
  Department,
} from "@/types/subscription";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

/**
 * Generic fetch wrapper.
 * - Sets Content-Type header
 * - Attaches Bearer token from localStorage when present
 * - Throws a clean Error with the API's error message on non-OK responses
 * - Returns undefined for 204 No Content responses (e.g., DELETE)
 */
async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(url, {
    headers,
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---------------------------------------------------------------------------
// Subscription API
// ---------------------------------------------------------------------------
export const subscriptionApi = {
  getAll: (params?: { status?: string; departmentId?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.departmentId) query.set("departmentId", params.departmentId);
    const qs = query.toString();
    return fetchJSON<Subscription[]>(
      `${BASE_URL}/subscriptions${qs ? `?${qs}` : ""}`
    );
  },

  getById: (id: string) =>
    fetchJSON<Subscription>(`${BASE_URL}/subscriptions/${id}`),

  create: (data: CreateSubscriptionPayload) =>
    fetchJSON<Subscription>(`${BASE_URL}/subscriptions`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateSubscriptionPayload) =>
    fetchJSON<Subscription>(`${BASE_URL}/subscriptions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchJSON<void>(`${BASE_URL}/subscriptions/${id}`, { method: "DELETE" }),

  transferOwner: (id: string, newOwnerId: string) =>
    fetchJSON<Subscription>(`${BASE_URL}/subscriptions/${id}/owner`, {
      method: "PATCH",
      body: JSON.stringify({ newOwnerId }),
    }),

  getExpiring: (days = 30) =>
    fetchJSON<Subscription[]>(
      `${BASE_URL}/subscriptions/expiring?days=${days}`
    ),
};

// ---------------------------------------------------------------------------
// User API
// ---------------------------------------------------------------------------
export const userApi = {
  getAll: () => fetchJSON<User[]>(`${BASE_URL}/users`),
  getById: (id: string) => fetchJSON<User>(`${BASE_URL}/users/${id}`),
  create: (data: { name: string; email: string; role?: string; password: string }) =>
    fetchJSON<User>(`${BASE_URL}/users`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name?: string; email?: string; role?: string; password?: string; isActive?: boolean }) =>
    fetchJSON<User>(`${BASE_URL}/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchJSON<void>(`${BASE_URL}/users/${id}`, { method: "DELETE" }),
};

// ---------------------------------------------------------------------------
// Department API
// ---------------------------------------------------------------------------
export const departmentApi = {
  getAll: () => fetchJSON<Department[]>(`${BASE_URL}/departments`),
  create: (data: { name: string }) =>
    fetchJSON<Department>(`${BASE_URL}/departments`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name: string }) =>
    fetchJSON<Department>(`${BASE_URL}/departments/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchJSON<void>(`${BASE_URL}/departments/${id}`, { method: "DELETE" }),
};
