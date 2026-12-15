import { fromMinor, type Money } from '@/lib/commerce/money';

/**
 * Formatting for issued documents.
 *
 * The paper must never show a number the store did not compute, so every
 * amount arrives here already as `Money` in minor units and is only ever
 * divided by the currency's own exponent for display.
 */

const DOC_LOCALE = 'en-AE';

export function amountText(value: Money, withCode = false): string {
  const exponent = currencyExponent(value.currency);
  const major = fromMinor(value.amountMinor, value.currency);
  const body = major.toLocaleString(DOC_LOCALE, {
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  });
  return withCode ? `${value.currency} ${body}` : body;
}

export function currencyExponent(currency: string): number {
  switch (currency.toUpperCase()) {
    case 'AED':
    case 'USD':
    case 'EUR':
    case 'GBP':
      return 2;
    case 'JPY':
      return 0;
    default:
      return 2;
  }
}

/** `15 December 2026` in Gulf Standard Time, which is the store's operating zone. */
export function dateText(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dubai',
  }).format(date);
}

/** `15 December 2026 · 07:30 AM GST` — the exact form the issued paper uses. */
export function stampText(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return '—';
  const time = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Dubai',
  }).format(date);
  return `${dateText(date)} · ${time} GST`;
}

/** A date stamp for filenames: `2026-12-15`. */
export function fileStamp(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return 'undated';
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Dubai',
  }).format(date);
  return parts;
}

/**
 * A short, stable identifier for a generated document.
 *
 * It is derived from the content that identifies the document — never random
 * — so exporting the same record twice produces the same reference instead of
 * two records that look like two purchases.
 */
export function documentId(seed: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}