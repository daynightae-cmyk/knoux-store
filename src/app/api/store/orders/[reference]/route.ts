import { NextResponse, type NextRequest } from 'next/server';
import { intakeRateLimit } from '@/lib/contact/intake-guard';
import { isOrderReference } from '@/lib/commerce/reference';
import { getOrderByReference } from '@/lib/commerce/repository';

export const dynamic = 'force-dynamic';

/**
 * Guest order lookup.
 *
 * An order is returned only when the caller already knows both the reference
 * and the exact email it was placed with. A missing or wrong pair is answered
 * with the same 404 as an unknown reference, so the endpoint cannot be used to
 * test whether a reference exists independent of the email.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ reference: string }> },
) {
  const limit = intakeRateLimit(request);
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate-limited', message: 'Too many lookups. Try again shortly.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds ?? 60) } },
    );
  }

  const { reference } = await params;
  const email = new URL(request.url).searchParams.get('email')?.trim().toLowerCase() ?? '';
  if (!isOrderReference(reference) || !email) {
    return NextResponse.json({ error: 'not-found' }, { status: 404 });
  }

  try {
    const order = await getOrderByReference(reference);
    if (!order || order.email.toLowerCase() !== email) {
      return NextResponse.json({ error: 'not-found' }, { status: 404 });
    }
    return NextResponse.json({ order }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
