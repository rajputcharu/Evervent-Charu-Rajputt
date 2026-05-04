"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Subscription,
  CreateSubscriptionPayload,
  Status,
  PaymentCycle,
  User,
  Department,
} from "@/types/subscription";
import { subscriptionApi, userApi, departmentApi } from "@/lib/api";

const ALL_STATUSES: Status[] = [
  "TRIAL",
  "ACTIVE",
  "PAUSED",
  "CANCELLED",
  "EXPIRED",
];
const ALL_CYCLES: PaymentCycle[] = ["MONTHLY", "YEARLY"];

interface SubscriptionFormProps {
  // If subscription is provided, the form is in EDIT mode.
  // If undefined, the form is in CREATE mode.
  subscription?: Subscription;
}

/**
 * Reusable form for both creating and editing subscriptions.
 * MODE is determined by whether the `subscription` prop is provided.
 */
export default function SubscriptionForm({
  subscription,
}: SubscriptionFormProps) {
  const router = useRouter();
  const isEdit = !!subscription;

  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state — mirrors CreateSubscriptionPayload
  // cost is kept as string for controlled input, converted to number on submit
  const [form, setForm] = useState({
    tool_name: subscription?.tool_name ?? "",
    vendor: subscription?.vendor ?? "",
    plan: subscription?.plan ?? "",
    // Convert ISO datetime to YYYY-MM-DD for <input type="date">
    start_date: subscription
      ? new Date(subscription.start_date).toISOString().split("T")[0]
      : "",
    renewal_date: subscription
      ? new Date(subscription.renewal_date).toISOString().split("T")[0]
      : "",
    payment_cycle: subscription?.payment_cycle ?? ("MONTHLY" as PaymentCycle),
    status: subscription?.status ?? ("TRIAL" as Status),
    seats: subscription?.seats ?? 1,
    cost: subscription?.cost?.toString() ?? "",
    ownerId: subscription?.owner?.id ?? "",
    departmentIds: subscription?.departments?.map((d) => d.id) ?? [],
  });

  // Load users and departments once on mount for dropdown options
  useEffect(() => {
    Promise.all([userApi.getAll(), departmentApi.getAll()])
      .then(([usersData, deptsData]) => {
        setUsers(usersData);
        setDepartments(deptsData);
      })
      .catch(() => setError("Failed to load form data. Is the backend running?"))
      .finally(() => setFormLoading(false));
  }, []);

  // Generic change handler for text/select/number inputs
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Toggle a department in/out of the selected list
  const handleDepartmentToggle = (deptId: string) => {
    setForm((prev) => ({
      ...prev,
      departmentIds: prev.departmentIds.includes(deptId)
        ? prev.departmentIds.filter((id) => id !== deptId)
        : [...prev.departmentIds, deptId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (form.departmentIds.length === 0) {
      setError("Please select at least one department.");
      setLoading(false);
      return;
    }

    // Build the payload — convert date strings to ISO 8601 datetimes
    const payload: CreateSubscriptionPayload = {
      ...form,
      start_date: new Date(form.start_date).toISOString(),
      renewal_date: new Date(form.renewal_date).toISOString(),
      seats: Number(form.seats),
      cost: form.cost ? Number(form.cost) : undefined,
    };

    try {
      if (isEdit) {
        await subscriptionApi.update(subscription!.id, payload);
      } else {
        await subscriptionApi.create(payload);
      }
      router.push("/dashboard");
      router.refresh(); // Revalidate the dashboard page cache
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (formLoading) {
    return (
      <div className="text-center py-8 text-gray-400">
        Loading form data...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Tool Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tool Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="tool_name"
            value={form.tool_name}
            onChange={handleChange}
            required
            placeholder="e.g. Slack"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Vendor */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Vendor <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="vendor"
            value={form.vendor}
            onChange={handleChange}
            required
            placeholder="e.g. Salesforce"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Plan */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Plan <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="plan"
            value={form.plan}
            onChange={handleChange}
            required
            placeholder="e.g. Business+"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Owner */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Owner <span className="text-red-500">*</span>
          </label>
          <select
            name="ownerId"
            value={form.ownerId}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Select owner...</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status <span className="text-red-500">*</span>
          </label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Payment Cycle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Cycle <span className="text-red-500">*</span>
          </label>
          <select
            name="payment_cycle"
            value={form.payment_cycle}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {ALL_CYCLES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0) + c.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="start_date"
            value={form.start_date}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Renewal Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Renewal Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="renewal_date"
            value={form.renewal_date}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Seats */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Seats / Licenses <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="seats"
            value={form.seats}
            onChange={handleChange}
            required
            min={1}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Cost per seat */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cost per Seat (USD)
            <span className="text-gray-400 font-normal ml-1">optional</span>
          </label>
          <input
            type="number"
            name="cost"
            value={form.cost}
            onChange={handleChange}
            min={0}
            step={0.01}
            placeholder="e.g. 12.50"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Departments — multi-select via toggle buttons */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Departments <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {departments.map((d) => {
            const selected = form.departmentIds.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleDepartmentToggle(d.id)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  selected
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {d.name}
              </button>
            );
          })}
        </div>
        {form.departmentIds.length === 0 && (
          <p className="text-red-500 text-xs mt-1">At least one department is required.</p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex gap-3 pt-2 border-t border-gray-100">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading
            ? "Saving..."
            : isEdit
            ? "Update Subscription"
            : "Add Subscription"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
