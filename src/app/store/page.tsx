import { StoreFront } from '@/components/store/StoreFront';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata(
  'Store',
  'The KNOuX Store: real software and services with server-priced carts and operator-confirmed payment. No invented products or prices.',
  '/store',
);

export default function StorePage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <StoreFront />
    </main>
  );
}
