import { StoreAdmin } from '@/components/store/StoreAdmin';
import { pageMetadata } from '@/lib/metadata';

export const metadata = {
  ...pageMetadata(
    'Store back office',
    'Operator back office for KNOuX Store products, real prices, stock and orders.',
    '/store/admin',
  ),
  robots: { index: false, follow: false },
};

export default function StoreAdminPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <StoreAdmin />
    </main>
  );
}
