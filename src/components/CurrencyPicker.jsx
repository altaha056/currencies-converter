import React, { useEffect, useMemo, useRef, useState } from "react";
import Flag from "./common/Flag";
import { ReactComponent as ChevronDownIcon } from "../assets/icons/chevron-down.svg";
import { ReactComponent as SearchIcon } from "../assets/icons/search.svg";

function matchesQuery(entry, q) {
  if (!q) return true;
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const code = entry.code?.toLowerCase() || "";
  const alpha2 = entry.country?.["alpha-2"]?.toLowerCase() || "";
  const name = entry.country?.name?.toLowerCase() || "";
  return (
    code.includes(needle) || alpha2.includes(needle) || name.includes(needle)
  );
}

/**
 * Custom dropdown showing flag + code + alpha-2 chip + country name.
 *
 * @param {object} props
 * @param {string} props.value           Currently selected currency code.
 * @param {string[]} props.options       Currency codes the user may pick.
 * @param {Record<string, {code:string, country:{name:string,"alpha-2":string}|null, flag:{flag:string,code:string}|null}>} props.currencies
 * @param {(code:string)=>void} props.onChange
 */
export default function CurrencyPicker({
  value,
  options,
  currencies,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef(null);
  const searchRef = useRef(null);
  const selected = currencies[value];

  useEffect(() => {
    if (!open) return undefined;
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  // Reset the search term when the dropdown closes; auto-focus when it opens.
  useEffect(() => {
    if (open) {
      // Defer to let the input mount before focusing.
      const id = window.setTimeout(() => searchRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
    setQuery("");
    return undefined;
  }, [open]);

  const filteredOptions = useMemo(() => {
    const sorted = [...options].sort((a, b) => a.localeCompare(b));
    if (!query.trim()) return sorted;
    return sorted.filter((code) => {
      const entry = currencies[code];
      return entry ? matchesQuery(entry, query) : false;
    });
  }, [options, currencies, query]);

  return (
    <div ref={wrapperRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-16 w-full items-center gap-3 rounded-xl bg-slate-100 px-3 text-left transition hover:bg-slate-200/80 dark:bg-slate-900/40 dark:hover:bg-slate-900/70"
      >
        <Flag
          url={selected?.flag?.flag}
          code={selected?.code || value}
          size={28}
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {selected?.code || value}
            </span>
            {selected?.country?.["alpha-2"] && (
              <span className="rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                {selected.country["alpha-2"]}
              </span>
            )}
          </span>
          <span className="block truncate text-xs text-slate-600 dark:text-slate-400">
            {selected?.country?.name || "—"}
          </span>
        </span>
        <ChevronDownIcon
          className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5 dark:border-slate-700 dark:bg-slate-900 dark:ring-white/10">
          <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-700">
            <SearchIcon
              className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code, country, or alpha-2…"
              aria-label="Search currencies"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <ul role="listbox" className="max-h-72 overflow-auto p-1">
            {filteredOptions.length === 0 && (
              <li className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                No matches
              </li>
            )}
            {filteredOptions.map((code) => {
              const entry = currencies[code];
              if (!entry) return null;
              const active = code === value;
              return (
                <li key={code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange(code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition ${
                      active
                        ? "bg-indigo-50 text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200"
                        : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Flag url={entry.flag?.flag} code={entry.code} size={24} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold">{entry.code}</span>
                        {entry.country?.["alpha-2"] && (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                            {entry.country["alpha-2"]}
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                        {entry.country?.name || "—"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
