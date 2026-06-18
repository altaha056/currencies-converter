const API_URL = "https://api.frankfurter.dev/v2/rates";

/**
 * Fetch exchange rates from Frankfurter.
 *
 * @param {string} base    Base currency code, e.g. "USD".
 * @param {string[]} quotes Target currency codes; the base itself is dropped
 *                          before being sent.
 * @returns {Promise<{ date: string, base: string, rates: Record<string, number> }>}
 *          `rates` always includes the base mapped to 1, plus every supported
 *          quote. Quotes the API doesn't recognise are silently absent.
 */
export async function fetchRates(base, quotes) {
  const uniqueQuotes = Array.from(
    new Set(quotes.filter((q) => q && q !== base)),
  );

  // Frankfurter requires at least one quote. If the caller only wants the base
  // (e.g. all cards removed except the base), return a stub immediately.
  if (uniqueQuotes.length === 0) {
    return {
      date: new Date().toISOString().slice(0, 10),
      base,
      rates: { [base]: 1 },
    };
  }

  const params = new URLSearchParams({
    base,
    quotes: uniqueQuotes.join(","),
  });
  const res = await fetch(`${API_URL}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Rate request failed: ${res.status} ${res.statusText}`);
  }
  const payload = await res.json();
  if (!Array.isArray(payload)) {
    throw new Error("Unexpected rate response shape");
  }

  const rates = { [base]: 1 };
  let date = new Date().toISOString().slice(0, 10);
  for (const entry of payload) {
    if (
      entry &&
      typeof entry.quote === "string" &&
      Number.isFinite(entry.rate)
    ) {
      rates[entry.quote] = entry.rate;
    }
    if (entry && typeof entry.date === "string") {
      date = entry.date;
    }
  }
  return { date, base, rates };
}
