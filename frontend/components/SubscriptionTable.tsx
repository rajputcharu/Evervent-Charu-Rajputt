"use client";

import Link from "next/link";
import { Subscription } from "@/types/subscription";
import StatusBadge from "./StatusBadge";

interface SubscriptionTableProps {
  subscriptions: Subscription[];
  onDelete: (id: string) => void;
  isAdmin?: boolean;
}

export default function SubscriptionTable({
  subscriptions,
  onDelete,
  isAdmin = false,
}: SubscriptionTableProps) {
  if (subscriptions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
          <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <p className="text-slate-700 font-semibold">No subscriptions found</p>
        <p className="text-sm text-slate-400 mt-1">Add one to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm bg-white">
      <table className="min-w-full divide-y divide-slate-100 text-sm">
        <thead>
          <tr className="bg-slate-50">
            {["Tool", "Vendor", "Plan", "Status", "Renewal Date", "Seats", "Owner", "Departments", "Actions"].map(
              (header) => (
                <th
                  key={header}
                  className="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-widest whitespace-nowrap"
                >
                  {header}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {subscriptions.map((sub) => {
            const renewalDate = new Date(sub.renewal_date);
            const now = new Date();
            const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
            const isExpiringSoon =
              renewalDate > now &&
              renewalDate <= thirtyDaysFromNow &&
              (sub.status === "ACTIVE" || sub.status === "TRIAL");

            return (
              <tr key={sub.id} className="hover:bg-slate-50/70 transition-colors group">
                {/* Tool Name */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-indigo-600 font-bold text-xs">{sub.tool_name.charAt(0)}</span>
                    </div>
                    <span className="font-semibold text-slate-800">{sub.tool_name}</span>
                  </div>
                </td>

                {/* Vendor */}
                <td className="px-5 py-4 text-slate-500 whitespace-nowrap">{sub.vendor}</td>

                {/* Plan */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-lg font-medium">{sub.plan}</span>
                </td>

                {/* Status */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <StatusBadge status={sub.status} />
                </td>

                {/* Renewal Date */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className={isExpiringSoon ? "text-orange-600 font-semibold" : "text-slate-600"}>
                    {renewalDate.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                    {isExpiringSoon && (
                      <span className="ml-1.5 text-[10px] bg-orange-100 text-orange-600 border border-orange-200 px-1.5 py-0.5 rounded-full font-semibold">
                        Soon
                      </span>
                    )}
                  </span>
                </td>

                {/* Seats */}
                <td className="px-5 py-4 text-slate-600 whitespace-nowrap font-medium">{sub.seats}</td>

                {/* Owner */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                      {sub.owner.name.charAt(0)}
                    </div>
                    <span className="text-slate-600 text-sm">{sub.owner.name}</span>
                  </div>
                </td>

                {/* Departments */}
                <td className="px-5 py-4">
                  <div className="flex gap-1.5 flex-wrap min-w-[100px]">
                    {sub.departments.length > 0 ? (
                      sub.departments.map((d) => (
                        <span
                          key={d.id}
                          className="bg-indigo-50 text-indigo-600 text-[11px] px-2 py-0.5 rounded-full border border-indigo-100 whitespace-nowrap font-medium"
                        >
                          {d.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </div>
                </td>

                {/* Actions */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex gap-2 items-center opacity-70 group-hover:opacity-100 transition-opacity">
                    {isAdmin ? (
                      <>
                        <Link
                          href={`/subscriptions/${sub.id}/edit`}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => onDelete(sub.id)}
                          className="text-xs font-semibold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">View only</span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

