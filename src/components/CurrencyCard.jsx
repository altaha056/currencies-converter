import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import CurrencyPicker from "./CurrencyPicker";
import { ReactComponent as CloseIcon } from "../assets/icons/close.svg";

const valueFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 4,
  useGrouping: true,
});

function formatValue(value) {
  if (value === null || value === undefined || !Number.isFinite(value))
    return "";
  return valueFormatter.format(value);
}

function parseDraft(raw) {
  // Accept whatever the user types but strip grouping commas before parsing.
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "") return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

/**
 * Live-format what the user is typing: group the integer part with commas
 * while preserving a trailing "." and trailing zeros after the decimal so the
 * caret-position experience stays natural ("1234." -> "1,234.", "1.50" stays
 * "1.50"). Unlike `formatValue`, this does NOT round-trip through Number, so
 * intermediate states the user is still typing are kept intact.
 */
function formatWhileTyping(raw) {
  if (raw == null) return "";
  // Drop anything that isn't a digit, decimal point, or minus sign.
  let s = String(raw).replace(/[^\d.-]/g, "");
  // Keep only a single leading minus.
  const negative = s.startsWith("-");
  s = s.replace(/-/g, "");
  // Keep only the first decimal point; drop any subsequent ones.
  const firstDot = s.indexOf(".");
  if (firstDot !== -1) {
    s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, "");
  }
  const dotIdx = s.indexOf(".");
  let intPart = dotIdx === -1 ? s : s.slice(0, dotIdx);
  const decPart = dotIdx === -1 ? undefined : s.slice(dotIdx + 1);
  // Strip stray leading zeros ("007" -> "7") but keep a lone "0".
  if (intPart.length > 1) intPart = intPart.replace(/^0+/, "") || "0";
  // Group thousands.
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  let result = grouped;
  if (decPart !== undefined) result += "." + decPart;
  if (negative && result !== "") result = "-" + result;
  return result;
}

// Characters in the formatted string that we treat as "significant" when
// mapping a caret position from the raw input to the reformatted output.
const SIGNIFICANT_CHAR = /[\d.-]/;

function countSignificant(str) {
  const m = str.match(/[\d.-]/g);
  return m ? m.length : 0;
}

function caretAfterSignificant(formatted, n) {
  if (n <= 0) return 0;
  let count = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (SIGNIFICANT_CHAR.test(formatted[i])) {
      count++;
      if (count === n) return i + 1;
    }
  }
  return formatted.length;
}

/**
 * One currency card. Used for both BASE and TARGET; the difference is just the
 * label and whether the remove button is rendered.
 *
 * The value input is editable on every card. When the user types here, the
 * parent re-derives every other card from the new amount.
 */
export default function CurrencyCard({
  kind,
  code,
  value,
  currencies,
  options,
  onCodeChange,
  onAmountChange,
  onRemove,
}) {
  const [draft, setDraft] = useState(formatValue(value));
  const [editing, setEditing] = useState(false);
  const inputRef = useRef(null);
  // When set to a number, the next layout effect restores the caret to that
  // index inside the input after React commits the new `draft` value.
  const pendingCaret = useRef(null);

  // Keep the displayed value in sync with the upstream `value` unless the user
  // is actively editing this card.
  useEffect(() => {
    if (!editing) setDraft(formatValue(value));
  }, [value, editing]);

  // After every render, if we just reformatted on input, restore the caret.
  useLayoutEffect(() => {
    if (pendingCaret.current !== null && inputRef.current) {
      const pos = pendingCaret.current;
      pendingCaret.current = null;
      try {
        inputRef.current.setSelectionRange(pos, pos);
      } catch {
        // Some input types reject setSelectionRange; safe to ignore.
      }
    }
  });

  const label = kind === "base" ? "BASE" : "TARGET";

  // Shared classes for the remove button (used in two render slots: inline in
  // the label row on narrow viewports, absolutely positioned outside the card
  // on wide viewports where there's enough gutter around `max-w-3xl`).
  const removeBtnClass =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-300/60 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200";

  return (
    <div className="relative">
      <section className="rounded-2xl bg-slate-200 p-4 shadow-sm ring-1 ring-slate-300/60 dark:bg-slate-800 dark:ring-slate-700/60">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </span>
          {/* Inline remove button: shown on mobile and narrow desktop where
              there isn't enough gutter to host the button outside the card.
              Hidden from `lg` upward, where the absolutely-positioned button
              below takes over. */}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${code}`}
              title={`Remove ${code}`}
              className={`${removeBtnClass} -my-1 -mr-1 lg:hidden`}
            >
              <CloseIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
          <CurrencyPicker
            value={code}
            options={options}
            currencies={currencies}
            onChange={onCodeChange}
          />
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            value={draft}
            onFocus={() => setEditing(true)}
            onBlur={() => {
              setEditing(false);
              setDraft(formatValue(value));
            }}
            onChange={(e) => {
              const input = e.target;
              const rawNext = input.value;
              const caretIn = input.selectionStart ?? rawNext.length;
              // Count significant chars (digits / dot / minus) to the left of
              // the caret in the user-typed value so we can re-anchor the caret
              // at the same logical position after we insert/remove commas.
              const sigLeft = countSignificant(rawNext.slice(0, caretIn));
              const formatted = formatWhileTyping(rawNext);
              pendingCaret.current = caretAfterSignificant(formatted, sigLeft);
              setDraft(formatted);
              const parsed = parseDraft(formatted);
              if (Number.isFinite(parsed)) {
                onAmountChange(parsed);
              }
            }}
            aria-label={`Amount in ${code}`}
            className="h-16 w-full rounded-xl bg-slate-100 px-3 text-right text-xl font-semibold tabular-nums text-slate-900 outline-none ring-1 ring-transparent transition focus:ring-indigo-400 dark:bg-slate-900/40 dark:text-slate-100 dark:focus:ring-indigo-500"
          />
        </div>
      </section>

      {/* Outside remove button: only on wide viewports (`lg` = 1024px and up),
          where the centered `max-w-3xl` (768px) container leaves ~128px of
          empty gutter on each side — plenty of room to host the button
          outside the card without overlapping anything. */}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${code}`}
          title={`Remove ${code}`}
          className={`${removeBtnClass} absolute left-full top-1/2 ml-3 hidden -translate-y-1/2 lg:inline-flex`}
        >
          <CloseIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
