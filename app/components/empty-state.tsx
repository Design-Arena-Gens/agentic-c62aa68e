"use client";

interface EmptyStateProps {
  title: string;
  description: string;
  compact?: boolean;
}

export function EmptyState({ title, description, compact }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 px-6 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400 ${
        compact ? "bg-slate-50/30 dark:bg-slate-900/30" : "bg-slate-50/60 dark:bg-slate-900/60"
      }`}
    >
      <span className="text-2xl">🔔</span>
      <p className="text-base font-semibold text-slate-600 dark:text-slate-200">
        {title}
      </p>
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}
