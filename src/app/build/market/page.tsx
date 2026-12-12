import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { Artwork, monogram } from '@/components/market-agents/shared/artwork';
import { MgIcon, type MgIconName } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { asset, catalog, templateAsset } from '@/lib/market-agents/catalog';

export const metadata: Metadata = {
  title: 'KNOUX Market — create, discover, build',
  description: 'The KNOUX first-party market: eighteen real template records, their technologies, licences and remix rights.',
};

const CATEGORY_ICONS: Record<string, MgIconName> = {
  portfolios: 'user',
  websites: 'globe',
  'ui-kits': 'palette',
  dashboards: 'layout',
  '3d': 'cube',
  motion: 'move',
  'knoux-first-party': 'award',
};

export default function MarketHomePage() {
  const hero = asset('market-hero');
  const featured = catalog.templates.slice(0, 4);
  const categories = catalog.categories.map((category) => ({
    ...category,
    count: catalog.templates.filter((template) => template.categoryId === category.id).length,
  }));

  return (
    <div className={styles.route}>
      <SectionMasthead area="market" active="home" />

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.heroKicker}><i aria-hidden="true" />KNOUX MARKET</span>
          <h1 className={styles.heroTitle}>Create. Discover.<br /><em>Build something extraordinary.</em></h1>
          <p className={styles.heroLede}>
            The first-party registry, opened as a working surface: eighteen real template records with their
            technologies, licences, remix rights and customisation slots — the manifest, not a marketing page.
          </p>
          <ul className={styles.heroStats}>
            <li><strong>{catalog.templates.length}</strong><span>templates</span></li>
            <li><strong>{catalog.categories.length}</strong><span>categories</span></li>
            <li><strong>{catalog.agents.length}</strong><span>agents</span></li>
            <li><strong>{catalog.workflows.length}</strong><span>workflows</span></li>
          </ul>
          <div className={styles.heroActions}>
            <Link className={styles.button} href="/build/market/catalog"><MgIcon name="compass" size={16} /> Explore the catalogue</Link>
            <Link className={`${styles.button} ${styles.buttonGhost}`} href="/build/market/remix"><MgIcon name="move" size={16} /> Remix Lab</Link>
          </div>
        </div>
        <div className={styles.heroArtWrap}>
          {hero ? <Image src={hero.path} alt={hero.alt} width={hero.width} height={hero.height} priority sizes="(max-width: 980px) 92vw, 42vw" /> : null}
        </div>
      </section>

      <section className={styles.sectionHead}>
        <div>
          <h2><MgIcon name="shapes" size={17} /> Categories</h2>
          <p>Every tile is a registry category and states how many packages it actually contains.</p>
        </div>
        <Link href="/build/market/catalog">View all <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.categoryRow}>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/build/market/catalog?category=${category.slug}`}
            className={styles.categoryTile}
            data-active={category.featured ? 'true' : undefined}
          >
            <i aria-hidden="true"><MgIcon name={CATEGORY_ICONS[category.slug] ?? 'shapes'} size={18} /></i>
            <strong>{category.name}</strong>
            <span>{category.count} packages</span>
          </Link>
        ))}
      </div>

      <section className={styles.sectionHead}>
        <div>
          <h2><MgIcon name="sparkles" size={17} /> Featured templates</h2>
          <p>Four records from the same registry the catalogue reads — no separate curation database, no invented badges.</p>
        </div>
        <Link href="/build/market/catalog">View all <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.row}>
        {featured.map((template) => {
          const art = templateAsset(template.slug);
          return (
            <article key={template.slug} className={styles.card}>
              <div className={styles.cardArt}>
                <Artwork asset={art} monogram={monogram(template.name)} label={template.category} icon="layout" />
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <span className={styles.cardKicker}>{template.category}</span>
                  <span className={styles.tag}>v{template.version}</span>
                </div>
                <h3 className={styles.cardTitle}>{template.name}</h3>
                <p className={styles.cardText}>{template.technologies.slice(0, 4).join(' · ') || 'No technology list recorded.'}</p>
                <div className={styles.cardFoot}>
                  <span className={styles.cardMeta}>{template.license}</span>
                  <Link className={styles.cardLink} href={`/build/market/templates/${template.slug}`}>
                    View details <MgIcon name="arrow" size={12} />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className={styles.promos}>
        <article className={styles.promo}>
          <strong>KNOUX Remix Lab</strong>
          <p>Open a registered package, read its customisation slots, and plan a remix against its real licence.</p>
          <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/market/remix">Open Remix Lab <MgIcon name="arrow" size={12} /></Link>
        </article>
        <article className={styles.promo}>
          <strong>Built with KNOUX Agents</strong>
          <p>{catalog.agents.length} registered agents, {catalog.workflows.length} DAG workflows, {catalog.agents.reduce((total, agent) => total + agent.capabilities.length, 0)} declared capabilities.</p>
          <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/agents">Explore Agents <MgIcon name="arrow" size={12} /></Link>
        </article>
        <article className={styles.promo}>
          <strong>Creator Studio</strong>
          <p>Authoring surface for the registry. The editor runtime is not connected to this deployment, and the surface says so.</p>
          <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/market/studio">Open Studio <MgIcon name="arrow" size={12} /></Link>
        </article>
      </div>

      <p className={styles.note}>
        Registry contract v{catalog.schemaVersion} · {catalog.templates.length} template manifests, {catalog.agents.length} agent definitions and{' '}
        {catalog.workflows.length} team workflows parsed from the data foundation. Prices, ratings and download counts are not measured here,
        so this surface never shows one.
      </p>
    </div>
  );
}