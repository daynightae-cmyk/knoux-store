import { NextResponse, type NextRequest } from 'next/server';
import { checkRequestOrigin, intakeRateLimit, publicRequestOrigin, readBoundedJson } from '@/lib/contact/intake-guard';
import { CreateOrderError } from '@/lib/commerce/repository';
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
        : result.code === 'cart-unavailable' || result.code === 'empty-cart' || result.code === 'order-cancelled' ? 409
        : result.code === 'payment-provider-error' || result.code === 'payment-provider-unreachable' ? 502
        : result.code === 'order-persistence-failed' ? 500
        : 422;
      return NextResponse.json(result, { status, headers: { 'cache-control': 'no-store' } });
    }
    return NextResponse.json(result, { status: 201, headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    // The coupon and stock checks run inside the order transaction, so a
    // refusal there is a real answer about this cart, not an outage. Saying
    // "checkout unavailable" would hide the one fact the buyer needs.
    if (error instanceof CreateOrderError) {
      const message =
        error.failure === 'coupon-unavailable'
          ? 'That discount code is no longer available. Nothing was charged; review the cart and try again.'
          : error.failure === 'out-of-stock'
            ? 'An item in this order sold out while the order was being placed. Nothing was charged; review the cart and try again.'
            : 'This order has nothing that can be placed. Review the cart and try again.';
      return NextResponse.json(
        { error: error.failure, message },
        { status: 409, headers: { 'cache-control': 'no-store' } },
      );
    }
    // The outcome is genuinely unknown: the write may have happened before the
    // failure. The client keeps its idempotency key and reconciles, so it is
    // wrong — and unsafe — to claim no charge was made.
    return NextResponse.json(
      {
        error: 'checkout-unavailable',
        message:
          'The checkout outcome could not be confirmed. Retry: this attempt keeps its key, so the store returns the same order instead of creating or charging a second one.',
      },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
}
