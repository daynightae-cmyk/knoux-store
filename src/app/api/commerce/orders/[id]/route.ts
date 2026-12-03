import { type NextRequest } from 'next/server';
import { noStore, requireCommerceOperator } from '@/lib/commerce/admin-guard';
import { parseOrderPatch } from '@/lib/commerce/request';
import { adjustStock, confirmPayment, setOrderStatus } from '@/lib/commerce/repository';

export const dynamic = 'force-dynamic';

/**
 * Operator actions on an order.
 *
 * `confirm-payment` is the only way an order reaches a settled state, and it is
 * a deliberate human action (or a verified webhook, later) — never a side
 * effect of the customer returning from a payment page. `adjust-stock` records
 * a real inventory change with a reason.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireCommerceOperator(request, { mutate: true });
  if (guard.denied) return guard.denied;
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStore({ error: 'invalid-body' }, 400);
  }
  const action = parseOrderPatch(body);
  if (!action) return noStore({ error: 'invalid-action' }, 422);

  try {
    if (action.action === 'status') {
      await setOrderStatus(id, action.status);
      return noStore({ ok: true, order: id, status: action.status });
    }
    if (action.action === 'confirm-payment') {
      await confirmPayment(id, action.provider, action.ref);
      return noStore({ ok: true, order: id, payment: 'succeeded' });
    }
    const quantity = await adjustStock(action.variantId, action.delta, action.note);
    return noStore({ ok: true, variant: action.variantId, stockQty: quantity });
  } catch {
    return noStore({ error: 'write-failed' }, 500);
  }
}
