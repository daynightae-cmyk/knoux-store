import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Stripe webhook verification and settlement mapping.
 *
 * This module is deliberately pure and framework-free: the signature check and
 * the event-to-order mapping are the parts that must be provably correct, so
 * they are unit-tested directly rather than only through an HTTP handler.
 *
 * Two guarantees:
 *
 *  1. An event is trusted only after its HMAC over `${t}.${payload}` matches
 *     the `Stripe-Signature` header with a constant-time comparison, and its
 *     timestamp is inside the replay tolerance.
 *  2. A browser redirect is never treated as payment. Only a verified
 *     `checkout.session.completed` with `payment_status === 'paid'` (or an
 *     async success) maps to a settlement.
 */

export type SignatureVerdict =
  | { ok: true }
  | {
      ok: false;
      reason:
        | 'missing-secret'
        | 'missing-signature'
        | 'malformed'
        | 'timestamp-out-of-tolerance'
        | 'mismatch';
    };

export type VerifyOptions = {
  /** Milliseconds, injectable for tests. */
  nowMs?: number;
  /** Seconds a signed timestamp may differ from now. Stripe recommends 300. */
  toleranceSeconds?: number;
};

export function verifyStripeSignature(
  payload: string,
  header: string | null | undefined,
  secret: string | null | undefined,
  options: VerifyOptions = {},
): SignatureVerdict {
  if (!secret || !secret.trim()) return { ok: false, reason: 'missing-secret' };
  if (!header) return { ok: false, reason: 'missing-signature' };

  let timestampRaw: string | null = null;
  let timestamp: number | null = null;
  const signatures: string[] = [];

  for (const part of header.split(',')) {
    const trimmed = part.trim();
    const equals = trimmed.indexOf('=');
    if (equals <= 0) continue;
    const key = trimmed.slice(0, equals);
    const value = trimmed.slice(equals + 1).trim();
    if (key === 't') {
      const parsed = Number(value);
      if (Number.isInteger(parsed)) {
        timestampRaw = value;
        timestamp = parsed;
      }
    } else if (key === 'v1' && value) {
      signatures.push(value);
    }
  }

  if (timestampRaw === null || timestamp === null || signatures.length === 0) {
    return { ok: false, reason: 'malformed' };
  }

  const nowSeconds = (options.nowMs ?? Date.now()) / 1000;
  const tolerance = options.toleranceSeconds ?? 300;
  if (Math.abs(nowSeconds - timestamp) > tolerance) {
    return { ok: false, reason: 'timestamp-out-of-tolerance' };
  }

  const expected = createHmac('sha256', secret).update(`${timestampRaw}.${payload}`).digest('hex');
  const expectedBuffer = Buffer.from(expected, 'utf8');
  for (const signature of signatures) {
    const candidate = Buffer.from(signature, 'utf8');
    if (candidate.length === expectedBuffer.length && timingSafeEqual(candidate, expectedBuffer)) {
      return { ok: true };
    }
  }
  return { ok: false, reason: 'mismatch' };
}

export type StripeEvent = {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
};

export type ParseResult = { ok: true; event: StripeEvent } | { ok: false };

export function parseStripeEvent(payload: string): ParseResult {
  let value: unknown;
  try {
    value = JSON.parse(payload);
  } catch {
    return { ok: false };
  }
  if (!value || typeof value !== 'object') return { ok: false };
  const record = value as Record<string, unknown>;
  const id = record.id;
  const type = record.type;
  const data = record.data;
  if (typeof id !== 'string' || !id || typeof type !== 'string' || !type) return { ok: false };
  if (!data || typeof data !== 'object') return { ok: false };
  const object = (data as Record<string, unknown>).object;
  if (!object || typeof object !== 'object') return { ok: false };
  return { ok: true, event: { id, type, data: { object: object as Record<string, unknown> } } };
}

export type Settlement =
  | { kind: 'paid'; reference: string; paymentRef: string }
  | { kind: 'failed'; reference: string; paymentRef: string }
  | { kind: 'ignored'; reason: string };

function referenceOf(object: Record<string, unknown>): string | null {
  const direct = object.client_reference_id;
  if (typeof direct === 'string' && direct) return direct;
  const metadata = object.metadata;
  if (metadata && typeof metadata === 'object') {
    const value = (metadata as Record<string, unknown>).knoux_reference;
    if (typeof value === 'string' && value) return value;
  }
  return null;
}

/**
 * Map a verified event to an order action.
 *
 * `checkout.session.completed` arrives with `payment_status: 'unpaid'` for
 * delayed methods; that is not a payment and is ignored until
 * `checkout.session.async_payment_succeeded` confirms it.
 */
export function describeSettlement(event: StripeEvent): Settlement {
  const object = event.data.object;
  const reference = referenceOf(object);
  const objectId = typeof object.id === 'string' ? object.id : '';

  const paid = (): Settlement =>
    reference && objectId
      ? { kind: 'paid', reference, paymentRef: objectId }
      : { kind: 'ignored', reason: 'missing order reference or provider id' };

  const failed = (): Settlement =>
    reference && objectId
      ? { kind: 'failed', reference, paymentRef: objectId }
      : { kind: 'ignored', reason: 'missing order reference or provider id' };

  switch (event.type) {
    case 'checkout.session.completed':
      if (object.payment_status !== 'paid') return { kind: 'ignored', reason: 'checkout not yet paid' };
      return paid();
    case 'checkout.session.async_payment_succeeded':
      return paid();
    case 'checkout.session.async_payment_failed':
    case 'payment_intent.payment_failed':
      return failed();
    default:
      return { kind: 'ignored', reason: `unhandled event ${event.type}` };
  }
}