import { type NextRequest } from 'next/server';
import { noStore, requireCommerceOperator } from '@/lib/commerce/admin-guard';
import { listOrders } from '@/lib/commerce/repository';
import { resolvePaymentProvider } from '@/lib/commerce/payments';

export const dynamic = 'force-dynamic';

/** The order book, newest first, plus how payment is currently collected. */
export async function GET(request: NextRequest) {
  const guard = await requireCommerceOperator(request);
  if (guard.denied) return guard.denied;
  try {
    const orders = await listOrders(200);
    const provider = resolvePaymentProvider(process.env);
    return noStore({ orders, payment: provider ? { id: provider.id, label: provider.label } : null });
  } catch {
    return noStore({ error: 'orders-unavailable' }, 503);
  }
}
