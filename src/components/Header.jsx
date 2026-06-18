import React from "react";
import { useTheme } from "../context/ThemeProvider";
import { ReactComponent as RefreshIcon } from "../assets/icons/refresh.svg";
import { ReactComponent as SunIcon } from "../assets/icons/sun.svg";
import { ReactComponent as MoonIcon } from "../assets/icons/moon.svg";

function formatUpdatedAt(date) {
  if (!date) return null;
  // Frankfurter returns YYYY-MM-DD; render it stably without depending on locale.
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function Header({ date, status, onRefresh }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const updatedAt = formatUpdatedAt(date);
  const loading = status === "loading";

  return (
    <header className="bg-slate-200/80 backdrop-blur dark:bg-slate-800/80">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-base font-semibold text-white shadow-sm"
            aria-hidden="true"
          >
            $€
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
              Currency Converter
            </h1>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {`By Altaha · `}
              {updatedAt
                ? `Rates as of ${updatedAt}`
                : "Loading exchange rates…"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-300/60 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
            aria-label="Refresh rates"
            title="Refresh rates"
          >
            <span className={loading ? "animate-spin" : undefined}>
              <RefreshIcon className="h-5 w-5" aria-hidden="true" />
            </span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-300/60 dark:text-slate-300 dark:hover:bg-slate-700/60"
            aria-label={
              isDark ? "Switch to light theme" : "Switch to dark theme"
            }
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {isDark ? (
              <SunIcon className="h-5 w-5" aria-hidden="true" />
            ) : (
              <MoonIcon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
