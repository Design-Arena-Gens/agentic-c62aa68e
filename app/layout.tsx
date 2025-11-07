import "./globals.css";
import type { Metadata } from "next";
import { ThemeClient } from "./theme-client";

export const metadata: Metadata = {
  title: "Card Minder | Multi-Person Credit Card Reminder",
  description:
    "Organize credit card bill reminders across households with smart nudges, schedules, and shared responsibility."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="h-full bg-slate-100 text-slate-900 antialiased transition-colors dark:bg-slate-950 dark:text-slate-100">
        <div className="min-h-screen">
          <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Card Minder
                </h1>
                <p className="max-w-xl text-sm text-slate-500 dark:text-slate-400">
                  Organize household credit card bills, assign owners, and
                  automate nudges before due dates hit.
                </p>
              </div>
              <ThemeClient />
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
          <footer className="border-t border-slate-200 bg-white/80 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-500">
            Built for busy households that tackle finances together.
          </footer>
        </div>
      </body>
    </html>
  );
}
