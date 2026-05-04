"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import SubscriptionForm from "@/components/SubscriptionForm";
import Sidebar from "@/components/Sidebar";
import { Subscription } from "@/types/subscription";
import { useAuth } from "@/context/AuthContext";
import { subscriptionApi } from "@/lib/api";

export default function EditSubscriptionPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
    if (!authLoading && user?.role !== "ADMIN") router.replace("/dashboard");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") return;
    subscriptionApi
      .getById(params.id)
      .then(setSubscription)
      .catch(() => router.replace("/dashboard"))
      .finally(() => setLoading(false));
  }, [user, params.id, router]);

  if (authLoading || loading || !subscription) return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-60 flex-1 px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline">
            ← Back to Dashboard
          </Link>
          <h2 className="text-xl font-bold text-slate-900 mt-3">Edit Subscription</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            {subscription.tool_name}{" "}
            <span className="text-slate-300">by {subscription.vendor}</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm max-w-3xl">
          <SubscriptionForm subscription={subscription} />
        </div>
      </main>
    </div>
  );
}
