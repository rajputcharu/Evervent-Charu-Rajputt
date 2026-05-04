"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SubscriptionForm from "@/components/SubscriptionForm";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";

export default function NewSubscriptionPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.replace("/login");
    if (!isLoading && user?.role !== "ADMIN") router.replace("/dashboard");
  }, [isLoading, user, router]);

  if (isLoading || !user || user.role !== "ADMIN") return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-60 flex-1 px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline">
            ← Back to Dashboard
          </Link>
          <h2 className="text-xl font-bold text-slate-900 mt-3">Add Subscription</h2>
          <p className="text-sm text-slate-400 mt-0.5">Track a new software subscription for your organization.</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm max-w-3xl">
          <SubscriptionForm />
        </div>
      </main>
    </div>
  );
}
