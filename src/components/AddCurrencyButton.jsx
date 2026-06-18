import React from "react";
import { ReactComponent as PlusIcon } from "../assets/icons/plus.svg";

export default function AddCurrencyButton({ onClick, count, max }) {
  const disabled = count >= max;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-xl bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-300/60 transition hover:bg-slate-300/80 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700/60 dark:hover:bg-slate-700"
    >
      <PlusIcon className="h-4 w-4" aria-hidden="true" />
      <span>Add currency</span>
      <span className="text-xs text-slate-500 dark:text-slate-400">
        ({count}/{max})
      </span>
    </button>
  );
}
