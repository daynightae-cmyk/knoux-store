import { NextResponse } from 'next/server';
import { storeCurrency } from '@/lib/commerce/catalog';
import { loadCatalog, loadShippingMethods } from '@/lib/commerce/repository';

export const dynamic = 'force-dynamic';

/**
 * The public catalog.
 *
 * Returns only active products and delivery methods, using the service-role
 * adapter so a single query shape serves the storefront regardless of the
 * visitor's RLS grants. A failure to read the catalog is reported as a 503 with
 * no internal detail — an empty catalog must never be mistaken for "the store
 * has no products".
 */
export async function GET() {
  try {
    const [products, shippingMethods] = await Promise.all([loadCatalog(), loadShippingMethods()]);
    return NextResponse.json(
      { currency: storeCurrency(), products, shippingMethods },
      { headers: { 'cache-control': 'no-store' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'catalog-unavailable', message: 'The catalog could not be read right now.' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
}
