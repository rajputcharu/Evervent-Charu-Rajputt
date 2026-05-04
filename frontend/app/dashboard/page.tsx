"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Subscription, Department } from "@/types/subscription";
import { subscriptionApi, departmentApi } from "@/lib/api";
import SubscriptionTable from "@/components/SubscriptionTable";
import FilterBar from "@/components/FilterBar";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  // Re-fetch whenever filters change
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [subs, depts] = await Promise.all([
        subscriptionApi.getAll({
          status: statusFilter || undefined,
          departmentId: departmentFilter || undefined,
        }),
        departmentApi.getAll(),
      ]);
      setSubscriptions(subs);
      setDepartments(depts);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load subscriptions"
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, departmentFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this subscription? This action can be reversed by an admin."
      )
    )
      return;

    try {
      await subscriptionApi.delete(id);
      // Optimistically remove from UI without a full refetch
      setSubscriptions((prev) => prev.filter((s) => s.id !== id));
    } catch (err: unknown) {
      alert(
        err instanceof Error ? err.message : "Failed to delete subscription"
      );
    }
  };

  // Count subscriptions by status for quick stats
  const stats = {
    active: subscriptions.filter((s) => s.status === "ACTIVE").length,
    trial: subscriptions.filter((s) => s.status === "TRIAL").length,
    expiring: subscriptions.filter((s) => {
      const renewal = new Date(s.renewal_date);
      const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      return (
        renewal > new Date() &&
        renewal <= soon &&
        (s.status === "ACTIVE" || s.status === "TRIAL")
      );
    }).length,
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      {/* ── Main Content ── */}
      <main className="ml-60 flex-1 px-8 py-8 space-y-6">
        {/* Page title */}
        <div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-400 mt-0.5">Overview of all software subscriptions</p>
        </div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-emerald-600">{stats.active}</p>
                <p className="text-sm text-slate-500 mt-1 font-medium">Active</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-amber-500">{stats.trial}</p>
                <p className="text-sm text-slate-500 mt-1 font-medium">In Trial</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-orange-500">{stats.expiring}</p>
                <p className="text-sm text-slate-500 mt-1 font-medium">Expiring Soon</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* ── Filters ── */}
        <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 shadow-sm">
          <FilterBar
            selectedStatus={statusFilter}
            selectedDepartment={departmentFilter}
            departments={departments}
            onStatusChange={setStatusFilter}
            onDepartmentChange={setDepartmentFilter}
          />
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-sm text-slate-400 font-medium">
            Showing <span className="text-slate-700 font-semibold">{subscriptions.length}</span> subscription{subscriptions.length !== 1 ? "s" : ""}
          </p>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm flex justify-between items-center">
            <span>{error}</span>
            <button onClick={loadData} className="underline font-semibold hover:text-red-900">Retry</button>
          </div>
        )}

        {/* ── Table ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
            <svg className="animate-spin w-8 h-8 text-indigo-500 mb-3" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <p className="text-slate-400 text-sm">Loading subscriptions…</p>
          </div>
        ) : (
          <SubscriptionTable
            subscriptions={subscriptions}
            onDelete={handleDelete}
            isAdmin={user?.role === "ADMIN"}
          />
        )}
      </main>
    </div>
  );
}
