import { NextResponse, type NextRequest } from 'next/server';
import { checkRequestOrigin, intakeRateLimit, publicRequestOrigin, readBoundedJson } from '@/lib/contact/intake-guard';
import { parseCheckoutRequest } from '@/lib/commerce/request';
import { placeOrder } from '@/lib/commerce/service';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Place an order.
 *
 * The checkout is a real order only when a payment provider is configured: with
 * none, `placeOrder` refuses with `payments-not-configured` and writes nothing.
 * A successful response carries the order and how payment will be collected —
 * never a claim that it has been.
 */
export async function POST(request: NextRequest) {
  if (!checkRequestOrigin(request.headers, publicRequestOrigin(request)).ok) {
    return NextResponse.json({ error: 'blocked', message: 'Cross-site checkout refused.' }, { status: 403 });
  }
  const limit = intakeRateLimit(request);
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate-limited', message: 'Too many checkout attempts. Try again shortly.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds ?? 60) } },
    );
  }

  const body = await readBoundedJson(request);
  if (!body.ok || !body.value) {
    return NextResponse.json({ error: 'invalid-body', message: 'Expected an order in the request body.' }, { status: 400 });
  }
  const parsed = parseCheckoutRequest(body.value);
  if (!parsed) {
    return NextResponse.json(
      { error: 'invalid-order', message: 'The order is missing valid items, contact details or a delivery address.' },
      { status: 422 },
    );
  }

  try {
    const result = await placeOrder(parsed);
    if (!result.ok) {
      const status =
        result.code === 'payments-not-configured' ? 409
        : result.code === 'cart-unavailable' || result.code === 'empty-cart' ? 409
        : result.code === 'payment-provider-error' || result.code === 'payment-provider-unreachable' ? 502
        : result.code === 'order-persistence-failed' ? 500
        : 422;
      return NextResponse.json(result, { status, headers: { 'cache-control': 'no-store' } });
    }
    return NextResponse.json(result, { status: 201, headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'checkout-unavailable', message: 'The checkout could not be completed right now. No charge was made.' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
}
