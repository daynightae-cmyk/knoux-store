import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog } from '@/lib/market-agents/catalog';

export const metadata: Metadata = {
  title: 'KNOUX Market — my library',
  description: 'Owned, saved and installed assets. This deployment has no marketplace account service, so the library reports its real state.',
};

export default function MarketLibraryPage() {
  const collections = catalog.categories;

  return (
    <div className={styles.route}>
      <SectionMasthead area="market" active="library" />

      <section className={styles.hero} style={{ minHeight: 0, paddingBlock: 'clamp(18px, 2.2vw, 30px)' }}>
        <div className={styles.heroCopy}>
          <span className={styles.heroKicker}><i aria-hidden="true" />MY LIBRARY</span>
          <h1 className={styles.heroTitle}>Everything you own,<br /><em>in one place.</em></h1>
          <p className={styles.heroLede}>
            A library can only list what an account actually owns. This deployment has no marketplace account service
            connected, so ownership is zero — and the page shows zero instead of a furnished shelf.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.button} href="/build/market/catalog"><MgIcon name="compass" size={16} /> Browse the catalogue</Link>
          </div>
        </div>
        <div className={styles.heroArtWrap} style={{ display: 'grid', placeItems: 'center', background: 'radial-gradient(ellipse 60% 60% at 50% 40%, color-mix(in srgb, var(--brand) 22%, transparent), transparent 70%), color-mix(in srgb, var(--bg-0) 70%, transparent)' }}>
          <span className={styles.artFallback} style={{ position: 'relative', inset: 'auto', width: '100%', height: '100%', background: 'transparent' }}>
            <MgIcon name="layers" size={30} />
            <b>0</b>
            <small>owned assets</small>
          </span>
        </div>
      </section>

      <div className={styles.statRow}>
        <div className={styles.statCard}><i><MgIcon name="download" size={17} /></i><span><b>0</b><span>Owned assets</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="layers" size={17} /></i><span><b>0</b><span>Collections</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="history" size={17} /></i><span><b>0</b><span>Installs</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="store" size={17} /></i><span><b>{catalog.templates.length}</b><span>Catalogue records</span></span></div>
      </div>

      <section className={styles.sectionHead}>
        <div>
          <h2><MgIcon name="layers" size={17} /> My collections</h2>
          <p>Registry categories available to organise an account once one exists.</p>
        </div>
      </section>

      <div className={styles.categoryRow}>
        {collections.map((collection) => (
          <Link key={collection.id} href={`/build/market/catalog?category=${collection.slug}`} className={styles.categoryTile}>
            <i aria-hidden="true"><MgIcon name="layers" size={17} /></i>
            <strong>{collection.name}</strong>
            <span>{catalog.templates.filter((template) => template.categoryId === collection.id).length} available</span>
          </Link>
        ))}
      </div>

      <div className={styles.columns}>
        <section className={styles.panel}>
          <div className={styles.panelHead}><MgIcon name="package" size={16} /><h3>Assets</h3><small>window unavailable</small></div>
          <div className={styles.empty}>
            <MgIcon name="lock" size={26} />
            <strong>No owned assets to show</strong>
            <p>
              The library reads ownership from the marketplace account service. That service is not configured on this
              deployment, so there is no window to list. Nothing here is a placeholder for a purchase.
            </p>
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/market/catalog">Open the catalogue</Link>
          </div>
          <p className={styles.note}>
            A recovery path exists: once a marketplace service issues an ownership window, this table will list it through the
            same catalogue contract used above — no schema change is required.
          </p>
        </section>

        <aside className={styles.panel}>
          <div className={styles.panelHead}><MgIcon name="history" size={16} /><h3>Recently used</h3></div>
          <div className={styles.empty} style={{ padding: '22px 14px' }}>
            <MgIcon name="history" size={22} />
            <strong>No recent activity</strong>
            <p>Recency is measured by the same account service. Nothing has been opened through it here.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}