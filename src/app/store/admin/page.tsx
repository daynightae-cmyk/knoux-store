import { StoreAdmin } from '@/components/store/StoreAdmin';
import { pageMetadata } from '@/lib/metadata';
import { readBuildSession } from '@/lib/build/session';

export const dynamic = 'force-dynamic';

export const metadata = {
  ...pageMetadata(
    'Store back office',
    'Operator back office for KNOuX Store products, real prices, stock and orders.',
    '/store/admin',
  ),
  robots: { index: false, follow: false },
};

/**
 * The back office API is operator-only (`requireCommerceOperator`: a verified
 * session whose owner id is in `KNOUX_BUILD_OPERATOR_IDS`). The server proves
 * that here, once, so an anonymous visitor is shown the forbidden state without
 * the client firing two requests the guard would answer with 401.
 */
export default async function StoreAdminPage() {
  const session = await readBuildSession();
  return (
    <main id="main-content" tabIndex={-1}>
      <StoreAdmin allowed={session.operator} />
    </main>
  );
}
