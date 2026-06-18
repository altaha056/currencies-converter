/**
 * Pure currency conversion via a base pivot.
 *
 * Rates are expressed as "units of currency per 1 unit of the chosen base".
 * `convertAmount(amount, fromRate, toRate)` answers: "if `amount` is denominated
 * in the `from` currency, how many units of the `to` currency is that?"
 *
 *   amount_in_target = amount * (toRate / fromRate)
 *
 * Returns `null` when any input is non-finite so the UI can render an
 * "unavailable" placeholder instead of `NaN`.
 *
 * @param {number} amount
 * @param {number} fromRate
 * @param {number} toRate
 * @returns {number | null}
 */
export function convertAmount(amount, fromRate, toRate) {
  const a = Number(amount);
  const f = Number(fromRate);
  const t = Number(toRate);
  if (
    !Number.isFinite(a) ||
    !Number.isFinite(f) ||
    !Number.isFinite(t) ||
    f === 0
  ) {
    return null;
  }
  return a * (t / f);
}
