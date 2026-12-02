import { NextResponse, type NextRequest } from 'next/server';
import { checkRequestOrigin, intakeRateLimit, publicRequestOrigin, readBoundedJson } from '@/lib/contact/intake-guard';
import { parseCartLines } from '@/lib/commerce/request';
import { quoteCart } from '@/lib/commerce/service';

export const dynamic = 'force-dynamic';

/**
 * Price a cart without ordering it.
 *
 * The browser sends variant ids and quantities only; the price that comes back
 * was computed on the server from the catalog. This is the same function the
 * checkout uses, so the total a customer sees while editing is the total they
 * are charged.
 */
export async function POST(request: NextRequest) {
  if (!checkRequestOrigin(request.headers, publicRequestOrigin(request)).ok) {
    return NextResponse.json({ error: 'blocked', message: 'Cross-site quote refused.' }, { status: 403 });
  }
  const limit = intakeRateLimit(request);
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate-limited', message: 'Too many quote requests. Try again shortly.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds ?? 60) } },
    );
  }

  const body = await readBoundedJson(request);
  if (!body.ok || !body.value || typeof body.value !== 'object') {
    return NextResponse.json({ error: 'invalid-body', message: 'Expected a cart in the request body.' }, { status: 400 });
  }
  const record = body.value as Record<string, unknown>;
  const lines = parseCartLines(record.lines);
  if (!lines) {
    return NextResponse.json({ error: 'invalid-lines', message: 'Each line needs a variant and a whole quantity of 1 to 99.' }, { status: 422 });
  }

  try {
    const cart = await quoteCart({
      lines,
      couponCode: typeof record.couponCode === 'string' ? record.couponCode.trim().slice(0, 40) : undefined,
      shippingMethodId: typeof record.shippingMethodId === 'string' ? record.shippingMethodId.trim().slice(0, 120) : undefined,
    });
    return NextResponse.json(cart, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'catalog-unavailable', message: 'The catalog could not be read right now.' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
}
