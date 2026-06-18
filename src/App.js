import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./App.css";
import { ThemeProvider } from "./context/ThemeProvider";
import Header from "./components/Header";
import CurrencyCard from "./components/CurrencyCard";
import AddCurrencyButton from "./components/AddCurrencyButton";
import { fetchRates } from "./services/rates";
import { convertAmount } from "./utils/convert";
import currencyDataJson from "./data/currency.json";

const CURRENCIES = currencyDataJson.data;
const ALL_CODES = Object.keys(CURRENCIES);
const MAX_CARDS = 6;
const DEFAULT_BASE = "USD";
const DEFAULT_TARGETS = ["IDR", "MYR"];

let slotCounter = 0;
const nextSlotId = () => {
  slotCounter += 1;
  return `slot-${slotCounter}`;
};

function makeTargetSlots(codes) {
  return codes.map((code) => ({ id: nextSlotId(), code }));
}

export default function App() {
  const [baseCode, setBaseCode] = useState(DEFAULT_BASE);
  const [baseAmount, setBaseAmount] = useState(1);
  const [targets, setTargets] = useState(() =>
    makeTargetSlots(DEFAULT_TARGETS),
  );

  const [rates, setRates] = useState({ [DEFAULT_BASE]: 1 });
  const [date, setDate] = useState(null);
  const [status, setStatus] = useState("loading"); // 'loading' | 'idle' | 'error'
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Track the most recent fetch so out-of-order responses can be ignored.
  const requestIdRef = useRef(0);

  const quoteCodes = useMemo(
    () => targets.map((t) => t.code).filter((c) => c && c !== baseCode),
    [baseCode, targets],
  );
  // Stable key for the effect's dependency.
  const quotesKey = useMemo(
    () => [...quoteCodes].sort().join(","),
    [quoteCodes],
  );

  useEffect(() => {
    let cancelled = false;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setStatus("loading");
    setError(null);

    fetchRates(baseCode, quotesKey ? quotesKey.split(",") : [])
      .then((payload) => {
        if (cancelled || requestId !== requestIdRef.current) return;
        setRates(payload.rates);
        setDate(payload.date);
        setStatus("idle");
      })
      .catch((err) => {
        if (cancelled || requestId !== requestIdRef.current) return;
        setError(err);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [baseCode, quotesKey, reloadKey]);

  const handleRefresh = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const handleBaseCodeChange = useCallback(
    (newCode) => {
      if (newCode === baseCode) return;
      // If the picked code is already in the targets, swap it with the old base
      // so we don't lose the old base from the visible set.
      setTargets((prev) => {
        const idx = prev.findIndex((t) => t.code === newCode);
        if (idx === -1) return prev;
        const copy = [...prev];
        copy[idx] = { ...copy[idx], code: baseCode };
        return copy;
      });
      // Convert the displayed baseAmount into the new base using current rates
      // so the user's typed number keeps a sensible meaning across the switch.
      const conversion = convertAmount(
        baseAmount,
        rates[baseCode],
        rates[newCode],
      );
      if (conversion !== null) {
        setBaseAmount(conversion);
      }
      setBaseCode(newCode);
    },
    [baseAmount, baseCode, rates],
  );

  const handleTargetCodeChange = useCallback((slotId, newCode) => {
    setTargets((prev) =>
      prev.map((t) => (t.id === slotId ? { ...t, code: newCode } : t)),
    );
  }, []);

  const handleRemoveTarget = useCallback((slotId) => {
    setTargets((prev) => prev.filter((t) => t.id !== slotId));
  }, []);

  const handleAddTarget = useCallback(() => {
    setTargets((prev) => {
      const used = new Set([baseCode, ...prev.map((t) => t.code)]);
      const next = ALL_CODES.find((c) => !used.has(c));
      if (!next) return prev;
      return [...prev, { id: nextSlotId(), code: next }];
    });
  }, [baseCode]);

  const handleBaseAmountChange = useCallback((newAmount) => {
    setBaseAmount(newAmount);
  }, []);

  const handleTargetAmountChange = useCallback(
    (code, newAmount) => {
      const rate = rates[code];
      const converted = convertAmount(newAmount, rate, 1);
      if (converted !== null) {
        setBaseAmount(converted);
      }
    },
    [rates],
  );

  const baseOptions = useMemo(() => {
    const usedTargets = new Set(targets.map((t) => t.code));
    return ALL_CODES.filter((c) => c === baseCode || !usedTargets.has(c));
  }, [baseCode, targets]);

  const targetOptionsFor = useCallback(
    (slotCode) => {
      const usedTargets = new Set(targets.map((t) => t.code));
      return ALL_CODES.filter(
        (c) => c === slotCode || (c !== baseCode && !usedTargets.has(c)),
      );
    },
    [baseCode, targets],
  );

  const totalCards = 1 + targets.length;
  const totalCodesUsed = new Set([baseCode, ...targets.map((t) => t.code)])
    .size;
  const canAddMore =
    totalCards < MAX_CARDS && totalCodesUsed < ALL_CODES.length;

  return (
    <ThemeProvider>
      <div className="flex min-h-full flex-col bg-slate-100 text-slate-900 transition-colors dark:bg-slate-900 dark:text-slate-100">
        <Header date={date} status={status} onRefresh={handleRefresh} />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-32 pt-6">
          {status === "error" && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200">
              <p className="font-semibold">Couldn't load rates</p>
              <p className="mt-1">
                {error?.message || "Unknown error."} You can try the refresh
                button.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <CurrencyCard
              kind="base"
              code={baseCode}
              value={baseAmount}
              currencies={CURRENCIES}
              options={baseOptions}
              onCodeChange={handleBaseCodeChange}
              onAmountChange={handleBaseAmountChange}
            />

            {targets.map((slot) => {
              const rate = rates[slot.code];
              const value = convertAmount(baseAmount, 1, rate);
              return (
                <CurrencyCard
                  key={slot.id}
                  kind="target"
                  code={slot.code}
                  value={value}
                  currencies={CURRENCIES}
                  options={targetOptionsFor(slot.code)}
                  onCodeChange={(code) => handleTargetCodeChange(slot.id, code)}
                  onAmountChange={(amount) =>
                    handleTargetAmountChange(slot.code, amount)
                  }
                  onRemove={() => handleRemoveTarget(slot.id)}
                />
              );
            })}

            <div className="pt-1">
              <AddCurrencyButton
                onClick={handleAddTarget}
                count={totalCards}
                max={MAX_CARDS}
              />
              {!canAddMore && totalCards < MAX_CARDS && (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No more currencies available.
                </p>
              )}
            </div>
          </div>

          {status === "loading" && !date && (
            <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Loading exchange rates…
            </p>
          )}
        </main>
      </div>
    </ThemeProvider>
  );
}
