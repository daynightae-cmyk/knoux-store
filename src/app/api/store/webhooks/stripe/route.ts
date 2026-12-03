import { NextResponse, type NextRequest } from 'next/server';
import {
  confirmPayment,
  deleteWebhookEvent,
  getOrderByReference,
  markPaymentFailed,
  recordWebhookEvent,
} from '@/lib/commerce/repository';
import { describeSettlement, parseStripeEvent, verifyStripeSignature } from '@/lib/commerce/stripe-webhook';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const MAX_BODY_BYTES = 1_000_000;

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } });
}

/**
 * Stripe webhook.
 *
 * The signature is the authentication: there is deliberately no session check
 * and no origin check here, because Stripe posts from its own infrastructure.
 * An unverified body is refused before it is parsed.
 *
 * Deduplication is by the provider's event id: a redelivery is a 200 no-op.
 * If processing throws, the recorded id is removed so Stripe's retry reprocesses
 * the event instead of being suppressed as a duplicate.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return reply({ error: 'webhook-not-configured' }, 503);
  }

  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return reply({ error: 'body-too-large' }, 413);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return reply({ error: 'body-too-large' }, 413);
  }

  const verdict = verifyStripeSignature(raw, request.headers.get('stripe-signature'), secret);
  if (!verdict.ok) {
    return reply({ error: 'invalid-signature', reason: verdict.reason }, 400);
  }

  const parsed = parseStripeEvent(raw);
  if (!parsed.ok) {
    return reply({ error: 'invalid-event' }, 400);
  }

  let isNew: boolean;
  try {
    isNew = await recordWebhookEvent(parsed.event.id, 'stripe', parsed.event.type);
  } catch {
    return reply({ error: 'store-unavailable' }, 500);
  }
  if (!isNew) {
    return reply({ received: true, duplicate: true });
  }

  try {
    const settlement = describeSettlement(parsed.event);
    if (settlement.kind === 'ignored') {
      return reply({ received: true, ignored: settlement.reason });
    }

    const order = await getOrderByReference(settlement.reference);
    if (!order) {
      return reply({ received: true, matched: false });
    }

    if (settlement.kind === 'paid') {
      await confirmPayment(order.id, 'stripe', settlement.paymentRef);
    } else {
      await markPaymentFailed(order.id, 'stripe', settlement.paymentRef);
    }
    return reply({ received: true, matched: true, settlement: settlement.kind });
  } catch {
    // Leave the event unrecorded so Stripe's retry is processed, not skipped.
    await deleteWebhookEvent(parsed.event.id).catch(() => undefined);
    return reply({ error: 'processing-failed' }, 500);
  }
}