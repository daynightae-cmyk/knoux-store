import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { TemplateCard } from '@/components/market-agents/shared/cards';
import { SectionHero } from '@/components/market-agents/shared/hero';
import { MgIcon, type MgIconName } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { asset, catalog, categoryAsset, templateAsset } from '@/lib/market-agents/catalog';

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
  const featured = catalog.templates.slice(0, 4);
  const categories = catalog.categories.map((category) => ({
    ...category,
    count: catalog.templates.filter((template) => template.categoryId === category.id).length,
  }));

  return (
    <div className={styles.route}>
      <SectionMasthead area="market" active="home" />

      <SectionHero
        kicker="KNOUX MARKET"
        title={<>Create. Discover.<br /><em>Build something extraordinary.</em></>}
        lede="The first-party registry, opened as a working surface: eighteen real template records with their technologies, licences, remix rights and customisation slots — the manifest, not a marketing page."
        stats={[
          { label: 'templates', value: catalog.templates.length },
          { label: 'categories', value: catalog.categories.length },
          { label: 'agents', value: catalog.agents.length },
          { label: 'workflows', value: catalog.workflows.length },
        ]}
        actions={
          <>
            <Link className={styles.button} href="/build/market/catalog"><MgIcon name="compass" size={16} /> Explore the catalogue</Link>
            <Link className={`${styles.button} ${styles.buttonGhost}`} href="/build/market/remix"><MgIcon name="move" size={16} /> Remix Lab</Link>
          </>
        }
        art={asset('market-hero')}
        alt="A crystalline marketplace of translucent glass structures orbiting inside a violet nebula"
      />

      <section className={styles.sectionHead}>
        <div>
          <h2><MgIcon name="shapes" size={17} /> Categories</h2>
          <p>Every tile is a registry category and states how many packages it actually contains.</p>
        </div>
        <Link href="/build/market/catalog">View all <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.categoryRow}>
        {categories.map((category) => {
          const art = categoryAsset(category.slug);
          return (
          <Link
            key={category.id}
            href={`/build/market/catalog?category=${category.slug}`}
            className={styles.categoryTile}
            data-active={category.featured ? 'true' : undefined}
          >
            {art ? <Image src={art.path} alt="" width={art.width ?? 800} height={art.height ?? 597} sizes="140px" /> : null}
            <i aria-hidden="true"><MgIcon name={CATEGORY_ICONS[category.slug] ?? 'shapes'} size={18} /></i>
            <strong>{category.name}</strong>
            <span>{category.count} packages</span>
          </Link>
          );
        })}
      </div>

      <section className={styles.sectionHead}>
        <div>
          <h2><MgIcon name="sparkles" size={17} /> Featured templates</h2>
          <p>Four records from the same registry the catalogue reads — no separate curation database, no invented badges.</p>
        </div>
        <Link href="/build/market/catalog">View all <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.row}>
        {featured.map((template) => (
          <TemplateCard
            key={template.slug}
            slug={template.slug}
            name={template.name}
            category={template.category}
            version={template.version}
            technologies={template.technologies}
            meta={template.license}
            art={templateAsset(template.slug)}
          />
        ))}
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