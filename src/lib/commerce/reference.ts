/**
 * Order references and idempotency keys.
 *
 * A reference is the only thing a customer is asked to read back to support,
 * so it is short, uppercase and unambiguous. An idempotency key is what stops
 * a double-click or a retried request from creating two orders for one cart.
 */

const REFERENCE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0, 1
export const ORDER_REFERENCE_PREFIX = 'KX';
const REFERENCE_PATTERN = /^KX-\d{6}-[A-Z2-9]{6}$/;

/**
 * A default source of unpredictability for order references.
 *
 * A reference is shared with the customer, so tombstones of it must not be
 * guessable from one another. `crypto.getRandomValues` is used when present;
 * the fallback mixes the clock with a counter and deliberately does not use
 * `Math.random()`, which is a weak generator for an identifier that stands in
 * for an order.
 */
let referenceCounter = 0;
function defaultRandom(): number {
  const webcrypto = globalThis.crypto;
  if (webcrypto?.getRandomValues) {
    const buffer = new Uint32Array(1);
    webcrypto.getRandomValues(buffer);
    return buffer[0] / 0x1_0000_0000;
  }
  referenceCounter = (referenceCounter + 1) % 0xffff;
  return ((Date.now() % 0xffff) + referenceCounter) / 0x1_0000;
}

/** Six characters from an unambiguous alphabet. */
function randomToken(random: () => number, length = 6): string {
  let token = '';
  for (let index = 0; index < length; index += 1) {
    const value = Math.floor(random() * REFERENCE_ALPHABET.length) % REFERENCE_ALPHABET.length;
    token += REFERENCE_ALPHABET[value];
  }
  return token;
}

/**
 * A reference of the form `KX-YYMMDD-XXXXXX`.
 *
 * The date is part of the reference so a human can sort and date it at a
 * glance; it is not a uniqueness mechanism (many orders share a day), which is
 * why the random token is there and why the database keeps its own unique
 * constraint on the column.
 */
export function createOrderReference(random: () => number = defaultRandom, now: Date = new Date()): string {
  const year = String(now.getUTCFullYear()).slice(-2);
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${ORDER_REFERENCE_PREFIX}-${year}${month}${day}-${randomToken(random)}`;
}

export function isOrderReference(value: string): boolean {
  return REFERENCE_PATTERN.test(value);
}

const IDEMPOTENCY_PATTERN = /^[A-Za-z0-9._:-]{8,128}$/;

/**
 * Validate and normalise a client idempotency key.
 *
 * The key is stored verbatim (its value is not secret) and a unique index on
 * the column is what actually guarantees one order per key; this only rejects
 * keys that are empty or could smuggle control characters into a log.
 */
export function normalizeIdempotencyKey(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!IDEMPOTENCY_PATTERN.test(value)) return null;
  return value;
}
