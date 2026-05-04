"use client";

import { Status } from "@/types/subscription";

const STATUS_STYLES: Record<Status, string> = {
  ACTIVE:    "bg-emerald-100 text-emerald-700 border-emerald-200",
  TRIAL:     "bg-amber-100 text-amber-700 border-amber-200",
  PAUSED:    "bg-slate-100 text-slate-500 border-slate-200",
  CANCELLED: "bg-red-100 text-red-700 border-red-200",
  EXPIRED:   "bg-rose-100 text-rose-700 border-rose-200",
};

const STATUS_DOTS: Record<Status, string> = {
  ACTIVE:    "bg-emerald-500",
  TRIAL:     "bg-amber-500",
  PAUSED:    "bg-slate-400",
  CANCELLED: "bg-red-500",
  EXPIRED:   "bg-rose-500",
};

const STATUS_LABELS: Record<Status, string> = {
  ACTIVE:    "Active",
  TRIAL:     "Trial",
  PAUSED:    "Paused",
  CANCELLED: "Cancelled",
  EXPIRED:   "Expired",
};

interface StatusBadgeProps {
  status: Status;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_STYLES[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOTS[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
