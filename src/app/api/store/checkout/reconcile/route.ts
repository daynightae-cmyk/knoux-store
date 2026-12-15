import { NextResponse, type NextRequest } from 'next/server';
import { checkRequestOrigin, intakeRateLimit, publicRequestOrigin, readBoundedJson } from '@/lib/contact/intake-guard';
import { normalizeIdempotencyKey } from '@/lib/commerce/reference';
import { getOrderStateByKey } from '@/lib/commerce/repository';

export const dynamic = 'force-dynamic';

/**
 * Reconcile an unresolved checkout.
 *
 * A checkout can fail after the order was written — a lost response, a proxy
 * timeout, a provider that started a session and then errored. The browser
 * cannot tell "no order" from "order exists" in that case, so it asks here
 * instead of telling the buyer either story.
 *
 * The idempotency key is the capability: it is generated in the buyer's browser
 * and never appears in a URL, so a caller who does not know it learns nothing.
 * The answer excludes the address, email and line items; ownership of the
 * attempt is not ownership of an account.
 */
export async function POST(request: NextRequest) {
  if (!checkRequestOrigin(request.headers, publicRequestOrigin(request)).ok) {
    return NextResponse.json({ error: 'blocked' }, { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  const limit = intakeRateLimit(request);
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate-limited', message: 'Too many reconciliation attempts. Try again shortly.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds ?? 60), 'cache-control': 'no-store' } },
    );
  }

  const body = await readBoundedJson(request);
  const record = body.ok && body.value && typeof body.value === 'object' ? (body.value as Record<string, unknown>) : null;
  const key = normalizeIdempotencyKey(record?.idempotencyKey);
  if (!key) {
    return NextResponse.json({ error: 'invalid-key' }, { status: 422, headers: { 'cache-control': 'no-store' } });
  }

  try {
    const order = await getOrderStateByKey(key);
    return NextResponse.json(
      { found: Boolean(order), order: order ?? null },
      { headers: { 'cache-control': 'no-store' } },
    );
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
