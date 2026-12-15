import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OrderLookup } from '@/components/store/OrderLookup';
import { isOrderReference } from '@/lib/commerce/reference';
import { pageMetadata } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata(
    'Order',
    'Read a KNOuX Store order with its reference and the email it was placed with. The page shows only what the store has recorded.',
    '/store/order',
  ),
  robots: { index: false, follow: false },
};

/**
 * The page a card provider returns the buyer to, and the reading surface for
 * an order whose checkout response was lost.
 *
 * The reference is not a secret and is not treated as one: the lookup still
 * asks for the email, and the API answers a wrong pair exactly like an unknown
 * reference.
 */
export default async function StoreOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { reference } = await params;
  if (!isOrderReference(reference)) notFound();
  const query = await searchParams;

  return (
    <main id="main-content" tabIndex={-1}>
      <OrderLookup
        reference={reference}
        returned={query.paid === '1'}
        cancelled={query.paid === '0'}
      />
    </main>
  );
}
