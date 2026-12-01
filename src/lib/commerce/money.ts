/**
 * Money for the KNOuX Store commerce core.
 *
 * Every amount in the store is an integer count of the currency's minor unit
 * (cents, piastres, fils) plus an ISO 4217 code. Nothing is ever stored,
 * transported or summed as a floating-point major-unit number: `0.1 + 0.2`
 * is the classic way a checkout quietly loses a unit, and a store that cannot
 * add up is worse than a store with no prices at all.
 *
 * The exponent comes from a small table rather than being assumed to be two.
 * A currency that is not in the table is refused rather than guessed, because
 * guessing "two" for a zero- or three-decimal currency produces a total that
 * is off by a factor of a hundred.
 */

export type Money = { readonly amountMinor: number; readonly currency: string };

/**
 * Minor-unit exponents for the currencies the store is allowed to trade in.
 *
 * The list is deliberately short and explicit. Adding a currency is a decision
 * that its exponent and its presence in the payment provider's supported set
 * have been confirmed, not a side effect of seeing its code somewhere.
 */
const CURRENCY_EXPONENTS: Record<string, number> = {
  USD: 2,
  EUR: 2,
  GBP: 2,
  AED: 2,
  SAR: 2,
  EGP: 2,
  QAR: 2,
  KWD: 3,
  BHD: 3,
  OMR: 3,
  JOD: 3,
  JPY: 0,
};

export function normalizeCurrency(currency: string): string {
  return currency.trim().toUpperCase();
}

export function isSupportedCurrency(currency: string): boolean {
  return Object.prototype.hasOwnProperty.call(CURRENCY_EXPONENTS, normalizeCurrency(currency));
}

/** The number of decimal places in a supported currency. Throws when unknown. */
export function currencyExponent(currency: string): number {
  const code = normalizeCurrency(currency);
  const exponent = CURRENCY_EXPONENTS[code];
  if (exponent === undefined) {
    throw new Error(`Unsupported currency: ${code || '(empty)'}`);
  }
  return exponent;
}

function assertMinorAmount(amountMinor: number): void {
  if (!Number.isSafeInteger(amountMinor)) {
    throw new Error(`Money must be a safe integer of minor units, received ${amountMinor}`);
  }
}

const DECIMAL_PATTERN = /^([+-]?)(\d*)(?:\.(\d*))?$/;

/**
 * Scale a decimal string to minor units, rounding half away from zero.
 *
 * String arithmetic, not `Number(x) * 10 ** exponent`, is what makes
 * `toMinor(1.005, 'USD')` equal 101: the binary double nearest to 1.005 is a
 * hair below it, so the floating-point product is 100.49999999999999 and
 * rounds down. The shortest round-trip decimal form (`String(1.005)` is
 * `"1.005"`) is exact, so the digits are rounded where they are still digits.
 *
 * Returns null when the value is not a plain decimal (for example scientific
 * notation), leaving the caller to fall back to a finite-number check.
 */
function scaleDecimalString(raw: string, exponent: number): number | null {
  const match = DECIMAL_PATTERN.exec(raw);
  if (!match || (!match[2] && !match[3])) return null;
  const sign = match[1] === '-' ? -1 : 1;
  const integerPart = match[2] || '0';
  const fraction = match[3] || '';
  const kept = fraction.slice(0, exponent).padEnd(exponent, '0');
  const dropped = fraction.slice(exponent);
  let minor = Number(`${integerPart}${kept}`);
  if (dropped && dropped[0] >= '5') minor += 1;
  return sign * minor;
}

/**
 * Convert a major-unit amount (a price a human typed) to minor units.
 *
 * The conversion is rounded half away from zero at the currency's own
 * exponent using the decimal digits where possible (see `scaleDecimalString`),
 * so `toMinor(1.005, 'USD')` is 101 and never 100. Non-finite input is refused
 * rather than coerced to NaN, which would otherwise enter the ledger as an
 * integer-ish `NaN`.
 */
export function toMinor(major: number | string, currency: string): number {
  const exponent = currencyExponent(currency);
  const raw = (typeof major === 'string' ? major : String(major)).trim();
  const scaled = scaleDecimalString(raw, exponent);
  if (scaled !== null) {
    assertMinorAmount(scaled);
    return scaled;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid major amount for ${normalizeCurrency(currency)}: ${String(major)}`);
  }
  const factor = 10 ** exponent;
  const minor = Math.sign(value) * Math.round(Math.abs(value) * factor);
  assertMinorAmount(minor);
  return minor;
}

/** Convert minor units back to a major-unit number, for display only. */
export function fromMinor(amountMinor: number, currency: string): number {
  const exponent = currencyExponent(currency);
  return amountMinor / 10 ** exponent;
}

export function money(amountMinor: number, currency: string): Money {
  assertMinorAmount(amountMinor);
  const code = normalizeCurrency(currency);
  currencyExponent(code);
  return { amountMinor, currency: code };
}

export function zeroMoney(currency: string): Money {
  return money(0, currency);
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new Error(`Cannot combine ${a.currency} with ${b.currency}`);
  }
}

export function addMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amountMinor + b.amountMinor, a.currency);
}

export function subtractMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amountMinor - b.amountMinor, a.currency);
}

/** Multiply a price by a whole quantity. A fractional quantity is refused. */
export function multiplyMoney(value: Money, quantity: number): Money {
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new Error(`Quantity must be a non-negative integer, received ${quantity}`);
  }
  return money(value.amountMinor * quantity, value.currency);
}

export function sumMoney(values: readonly Money[], currency: string): Money {
  const code = normalizeCurrency(currency);
  let total = 0;
  for (const value of values) {
    if (value.currency !== code) {
      throw new Error(`Cannot sum ${value.currency} into ${code}`);
    }
    total += value.amountMinor;
  }
  return money(total, code);
}

export function compareMoney(a: Money, b: Money): number {
  assertSameCurrency(a, b);
  return a.amountMinor === b.amountMinor ? 0 : a.amountMinor < b.amountMinor ? -1 : 1;
}

export function isZeroMoney(value: Money): boolean {
  return value.amountMinor === 0;
}

/**
 * Human-readable money. Formatting is presentation only; the value that is
 * stored and computed is always `amountMinor`.
 */
export function formatMoney(value: Money, locale = 'en'): string {
  const exponent = currencyExponent(value.currency);
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: value.currency,
      minimumFractionDigits: exponent,
      maximumFractionDigits: exponent,
    }).format(fromMinor(value.amountMinor, value.currency));
  } catch {
    // An environment without full ICU still shows an unambiguous value rather
    // than throwing inside a render.
    return `${value.currency} ${fromMinor(value.amountMinor, value.currency).toFixed(exponent)}`;
  }
}
