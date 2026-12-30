import { PageIntro } from '@/components/PageIntro';
import { DivisionBridge, NextLink, RevealGroup } from '@/components/blocks';
import { pageMetadata } from '@/lib/metadata';
import { softwareAuditDate, softwareAuditOwner } from '@/data/software';
import { softwareCoinProducts, softwareLedgerRows } from '@/data/software-field';
import { divisions } from '@/lib/entities';
import { CoinLibrary } from '@/components/products/CoinLibrary';
import { stackIconsFor } from '@/lib/tech-icons';
import styles from '@/components/ProductUniverse.module.css';

export const metadata = pageMetadata(
  'Software Universe',
  'Audited KNOuX software systems: desktop workspaces, engineering tooling, media capture and local security, indexed as an audited coin register.',
  '/products',
);

/**
 * /products — the audited software register.
 *
 * One block, one idea (v2 §Software): the CoinLibrary shelf. Each published
 * system is a coin carrying its real badge; flipping it opens the audited
 * record (status, stack, repository, dossier). Families filter the shelf and
 * "What was audited" pulls the repository ledger out from under it. The
 * earlier stacked topology, recovery rail and spotlight blocks repeated the
 * same seven systems; they were removed so each fact is shown once.
 */
export default function ProductsPage() {
  const products = softwareCoinProducts();
  const stackIcons = Object.fromEntries(
    products.map((product) => [product.id, stackIconsFor(product.technologies)]),
  );

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <PageIntro
        index="01"
        label="Software"
        title="The product"
        italic="universe."
        description={`Every public KNOuX system, classified from repository evidence. Audited ${softwareAuditDate} against ${softwareAuditOwner}. Nothing is listed that a repository does not establish.`}
      />

      <CoinLibrary
        products={products}
        ledger={softwareLedgerRows()}
        auditDate={softwareAuditDate}
        stackIcons={stackIcons}
      />

      <RevealGroup>
        <section className="shell" style={{ paddingBottom: 'clamp(80px, 9vw, 150px)' }}>
          <div className="shell" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <DivisionBridge
              label="NEXT LAYER"
              title="Need one of these running on your own machine?"
              body="KNOuX Software is built and maintained in-house. Custom implementation, deployment and support are handled by the Web and Composer divisions."
              href="/build"
              action="Compose a stack"
            />
          </div>
          <div style={{ marginTop: 60 }}>
            <NextLink label="The other divisions" name="WordPress ecosystem" href="/wordpress" />
          </div>
          <p className="meta-row" style={{ marginTop: 40 }}>
            {divisions.length} divisions / one engineering practice / one data model
          </p>
        </section>
      </RevealGroup>
    </main>
  );
}
