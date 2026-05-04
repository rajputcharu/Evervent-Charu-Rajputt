"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { userApi } from "@/lib/api";

export default function EditUserPage() {
  const { user: currentUser, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "MEMBER">("MEMBER");
  const [isActive, setIsActive] = useState(true);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !currentUser) router.replace("/login");
    if (!authLoading && currentUser?.role !== "ADMIN") router.replace("/dashboard");
  }, [authLoading, currentUser, router]);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "ADMIN" || !params.id) return;
    userApi
      .getById(params.id)
      .then((u) => {
        setName(u.name);
        setEmail(u.email);
        setRole((u.role as "ADMIN" | "MEMBER") ?? "MEMBER");
        setIsActive(u.isActive ?? true);
      })
      .catch(() => setError("Failed to load user"))
      .finally(() => setFetchLoading(false));
  }, [currentUser, params.id]);

  if (authLoading || !currentUser || currentUser.role !== "ADMIN") return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload: { name: string; email: string; role: string; password?: string; isActive: boolean } = {
        name,
        email,
        role,
        isActive,
      };
      if (password.length > 0) payload.password = password;
      await userApi.update(params.id, payload);
      router.push("/users");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-60 flex-1 px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/users" className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline">
            ← Back to Users
          </Link>
          <h2 className="text-xl font-bold text-slate-900 mt-3">Edit User</h2>
          <p className="text-sm text-slate-400 mt-0.5">Update account details or change role</p>
        </div>

        {/* Loading */}
        {fetchLoading ? (
          <div className="flex items-center gap-3 py-12">
            <svg className="animate-spin w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-slate-400 text-sm">Loading user…</span>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-lg">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Smith"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@company.com"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  New Password
                  <span className="ml-1.5 text-slate-400 font-normal">(leave blank to keep current)</span>
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(["MEMBER", "ADMIN"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                        role === r
                          ? "border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm"
                          : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          role === r ? "border-indigo-500" : "border-slate-300"
                        }`}
                      >
                        {role === r && (
                          <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        )}
                      </span>
                      <div className="text-left">
                        <p className="font-semibold leading-none">{r}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {r === "ADMIN" ? "Full access" : "View only"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active / Inactive */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Account Status
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {([true, false] as const).map((val) => (
                    <button
                      key={String(val)}
                      type="button"
                      onClick={() => setIsActive(val)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                        isActive === val
                          ? val
                            ? "border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm"
                            : "border-red-300 bg-red-50 text-red-600 shadow-sm"
                          : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          isActive === val
                            ? val ? "border-emerald-500" : "border-red-400"
                            : "border-slate-300"
                        }`}
                      >
                        {isActive === val && (
                          <span className={`w-2 h-2 rounded-full ${ val ? "bg-emerald-500" : "bg-red-400"}`} />
                        )}
                      </span>
                      <div className="text-left">
                        <p className="font-semibold leading-none">{val ? "Active" : "Inactive"}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {val ? "Can log in" : "Login blocked"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-3.5 py-3 rounded-xl text-sm">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl py-2.5 text-sm font-semibold transition-all shadow shadow-indigo-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Saving…
                    </span>
                  ) : (
                    "Save Changes"
                  )}
                </button>
                <Link
                  href="/users"
                  className="px-5 py-2.5 text-sm font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
