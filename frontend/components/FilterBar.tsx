"use client";

import { Department, Status } from "@/types/subscription";

const ALL_STATUSES: Status[] = [
  "TRIAL",
  "ACTIVE",
  "PAUSED",
  "CANCELLED",
  "EXPIRED",
];

interface FilterBarProps {
  selectedStatus: string;
  selectedDepartment: string;
  departments: Department[];
  onStatusChange: (status: string) => void;
  onDepartmentChange: (deptId: string) => void;
}

export default function FilterBar({
  selectedStatus,
  selectedDepartment,
  departments,
  onStatusChange,
  onDepartmentChange,
}: FilterBarProps) {
  const selectClass =
    "border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-shadow shadow-sm hover:border-slate-300";

  return (
    <div className="flex gap-4 items-end flex-wrap">
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
          Status
        </label>
        <select
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value)}
          className={selectClass}
        >
          <option value="">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
          Department
        </label>
        <select
          value={selectedDepartment}
          onChange={(e) => onDepartmentChange(e.target.value)}
          className={selectClass}
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {(selectedStatus || selectedDepartment) && (
        <button
          onClick={() => {
            onStatusChange("");
            onDepartmentChange("");
          }}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-700 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
          Clear filters
        </button>
      )}
    </div>
  );
}
