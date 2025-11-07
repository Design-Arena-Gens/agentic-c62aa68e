"use client";

import { clsx } from "clsx";

interface ReminderChipProps {
  days: number[];
  label?: string;
}

export function ReminderChip({ days, label }: ReminderChipProps) {
  const sorted = [...days].sort((a, b) => a - b);

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {label && (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          {label}
        </span>
      )}
      {sorted.map((day) => (
        <span
          key={day}
          className={clsx(
            "rounded-full px-3 py-1 text-xs font-semibold shadow-sm",
            day <= 2
              ? "bg-danger/10 text-danger"
              : day <= 5
                ? "bg-warning/10 text-warning"
                : "bg-primary/10 text-primary"
          )}
        >
          −{day}d
        </span>
      ))}
    </div>
  );
}
