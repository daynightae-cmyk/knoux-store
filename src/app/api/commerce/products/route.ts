import { type NextRequest } from 'next/server';
import { noStore, requireCommerceOperator } from '@/lib/commerce/admin-guard';
import { parseProductWrite, parseVariantWrite } from '@/lib/commerce/request';
import { loadCatalogAll, loadShippingMethods, upsertProduct, upsertVariant } from '@/lib/commerce/repository';

export const dynamic = 'force-dynamic';

/**
 * Store back office: products.
 *
 * This is the management path for product data. KNOUX ships no invented
 * products, prices or stock — the operator enters the real values here, and the
 * storefront reflects exactly what was entered. A variant with no price is
 * valid and is shown as "request pricing"; it is never given a placeholder.
 */
export async function GET(request: NextRequest) {
  const guard = await requireCommerceOperator(request);
  if (guard.denied) return guard.denied;
  try {
    const [products, shippingMethods] = await Promise.all([loadCatalogAll(), loadShippingMethods()]);
    return noStore({ products, shippingMethods });
  } catch {
    return noStore({ error: 'catalog-unavailable' }, 503);
  }
}

export async function POST(request: NextRequest) {
  const guard = await requireCommerceOperator(request, { mutate: true });
  if (guard.denied) return guard.denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStore({ error: 'invalid-body' }, 400);
  }
  const record = (body ?? {}) as Record<string, unknown>;
  const product = parseProductWrite(record.product);
  if (!product) return noStore({ error: 'invalid-product' }, 422);

  const rawVariants = Array.isArray(record.variants) ? record.variants : [];
  const variants = [];
  for (const raw of rawVariants) {
    const variant = parseVariantWrite(raw, product.id);
    if (!variant) return noStore({ error: 'invalid-variant' }, 422);
    variants.push(variant);
  }
  if (!variants.length) return noStore({ error: 'variant-required' }, 422);

  try {
    await upsertProduct(product);
    await Promise.all(variants.map((variant) => upsertVariant(variant)));
    return noStore({ ok: true, id: product.id, variants: variants.length }, 201);
  } catch {
    return noStore({ error: 'write-failed' }, 500);
  }
}
