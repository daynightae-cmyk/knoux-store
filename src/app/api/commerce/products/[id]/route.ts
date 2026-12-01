import { type NextRequest } from 'next/server';
import { noStore, requireCommerceOperator } from '@/lib/commerce/admin-guard';
import { deleteProduct } from '@/lib/commerce/repository';
import { parseProductWrite, parseVariantWrite } from '@/lib/commerce/request';
import { upsertProduct, upsertVariant } from '@/lib/commerce/repository';

export const dynamic = 'force-dynamic';

/** Replace one product and its variants. */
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
  const record = (body ?? {}) as Record<string, unknown>;
  const product = parseProductWrite(record.product);
  if (!product || product.id !== id) return noStore({ error: 'invalid-product' }, 422);

  const rawVariants = Array.isArray(record.variants) ? record.variants : [];
  const variants = [];
  for (const raw of rawVariants) {
    const variant = parseVariantWrite(raw, id);
    if (!variant) return noStore({ error: 'invalid-variant' }, 422);
    variants.push(variant);
  }

  try {
    await upsertProduct(product);
    for (const variant of variants) await upsertVariant(variant);
    return noStore({ ok: true, id });
  } catch {
    return noStore({ error: 'write-failed' }, 500);
  }
}

/** Delete a product. Its variants cascade. */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireCommerceOperator(request, { mutate: true });
  if (guard.denied) return guard.denied;
  const { id } = await params;
  try {
    await deleteProduct(id);
    return noStore({ ok: true, id });
  } catch {
    return noStore({ error: 'write-failed' }, 500);
  }
}
