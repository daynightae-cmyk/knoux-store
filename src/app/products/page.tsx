import { FoundryWorld } from '@/components/products/foundry/FoundryWorld';
import { pageMetadata } from '@/lib/metadata';
import { softwareAuditDate, softwareAuditOwner } from '@/data/software';
import { softwareFoundryProducts, softwareLedgerRows } from '@/data/software-field';
import { stackIconsFor } from '@/lib/tech-icons';

export const metadata = pageMetadata(
  'Software Universe',
  'The KNOuX software foundry: seven audited systems cast around one mould, each with its real status, stack, repository and dossier.',
  '/products',
);

/**
 * /products — المسبك (The Foundry), Worlds brief §6.5.
 *
 * One scene, few words: a ladle pours into the ring mould and the seven
 * published systems ride the cast sockets as ingots with their real badges.
 * Selecting an ingot pours it again along the time handle (idea → alloy →
 * release) and stops at its real status stage; the detail plate carries only
 * evidence from the audited registry, and the repository ledger waits behind
 * one drawer. The server reads the catalogue and hands the browser a narrow
 * projection, so the registry never ships to the client.
 */
export default function ProductsPage() {
  const products = softwareFoundryProducts();
  const stackIcons = Object.fromEntries(
    products.map((product) => [product.id, stackIconsFor(product.technologies)]),
  );

  return (
    <main id="main-content" tabIndex={-1}>
      <FoundryWorld
        products={products}
        ledger={softwareLedgerRows()}
        stackIcons={stackIcons}
        auditDate={softwareAuditDate}
        auditOwner={softwareAuditOwner}
      />
    </main>
  );
}
