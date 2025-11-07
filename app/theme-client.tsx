"use client";

import { useEffect, useState } from "react";

const prefersDarkKey = "card-minder-prefers-dark";

export function ThemeClient() {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? window.localStorage.getItem(prefersDarkKey)
        : null;
    if (stored) {
      setIsDark(stored === "true");
      return;
    }
    const prefers =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    setIsDark(prefers ?? false);
  }, []);

  useEffect(() => {
    if (isDark === null) return;
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    window.localStorage.setItem(prefersDarkKey, String(isDark));
  }, [isDark]);

  return (
    <button
      type="button"
      className="group inline-flex items-center gap-2 rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:-translate-y-px hover:bg-white hover:text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      onClick={() => setIsDark((prev) => !(prev ?? false))}
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/60 to-primary/90 opacity-0 transition group-hover:opacity-100 dark:from-slate-700 dark:to-slate-600" />
        <span className="relative text-base">{isDark ? "🌙" : "☀️"}</span>
      </span>
      Toggle {isDark ? "light" : "dark"} mode
    </button>
  );
}
