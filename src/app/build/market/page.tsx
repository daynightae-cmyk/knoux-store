import { pageMetadata } from '@/lib/metadata';
import Image from 'next/image';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { TemplateCard } from '@/components/market-agents/shared/cards';
import { SectionHero } from '@/components/market-agents/shared/hero';
import { MgIcon, type MgIconName } from '@/components/market-agents/shared/icons';
import { SectionHead, SectionMasthead } from '@/components/market-agents/shared/section';
import { asset, catalog, categoryAsset, templateAsset } from '@/lib/market-agents/catalog';

export const metadata = pageMetadata('KNOUX Market — create, discover, build', 'The KNOUX first-party market: eighteen real template records, their technologies, licences and remix rights.', '/build/market');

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
  const tiles = [
    ...catalog.categories.map((category) => ({
      key: category.id,
      label: category.name,
      icon: CATEGORY_ICONS[category.slug] ?? 'shapes',
      href: `/build/market/catalog?category=${category.slug}`,
      active: category.slug === 'websites',
    })),
    { key: 'agents', label: 'KNOUX Agents', icon: 'bot' as MgIconName, href: '/build/agents', active: false },
  ];

  return (
    <div className={`${styles.route} ${styles.homeFit}`}>
      <SectionMasthead area="market" active="home" searchAction="/build/market/catalog" />

      <SectionHero
        kicker="KNOUX MARKET"
        title={<>Create. Discover.<br /><em>Build something extraordinary.</em></>}
        lede="Premium digital assets, production-ready templates, creative tools and original work from the KNOUX ecosystem — every record below is read from the first-party registry."
        actions={
          <Link className={`${styles.button} ${styles.buttonSolid}`} href="/build/market/catalog">
            Explore market <MgIcon name="arrow" size={13} />
          </Link>
        }
        art={asset('market-hero')}
        alt="A crystalline marketplace of translucent glass structures orbiting inside a violet nebula"
      />

      <ul className={styles.categoryRow} aria-label="Market categories">
        {tiles.map((tile) => (
          <li key={tile.key}>
            <Link href={tile.href} className={styles.categoryTile} data-active={tile.active ? 'true' : undefined}>
              <i aria-hidden="true"><MgIcon name={tile.icon} size={18} /></i>
              <strong>{tile.label}</strong>
            </Link>
          </li>
        ))}
      </ul>

      <SectionHead title="Featured templates" href="/build/market/catalog" />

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
          <strong className={styles.headTitle}><i aria-hidden="true" />Explore 3D world</strong>
          <p>Premium 3D models and scenes recorded in the registry, with their licence and remix rights.</p>
          <Link className={`${styles.button} ${styles.buttonViolet} ${styles.smallButton}`} href="/build/market/catalog?category=3d">Browse 3D assets <MgIcon name="arrow" size={12} /></Link>
          {categoryAsset('3d') ? (
            <Image src={categoryAsset('3d')!.path} alt="" width={categoryAsset('3d')!.width ?? 800} height={categoryAsset('3d')!.height ?? 597} sizes="220px" />
          ) : null}
        </article>
        <article className={styles.promo}>
          <strong className={styles.headTitle}><i aria-hidden="true" />KNOUX Remix Lab</strong>
          <p>Fork, customise and plan a remix against a package&apos;s real customisation slots and licence.</p>
          <Link className={`${styles.button} ${styles.smallButton}`} href="/build/market/remix">Open Remix Lab <MgIcon name="arrow" size={12} /></Link>
          {categoryAsset('motion') ? (
            <Image src={categoryAsset('motion')!.path} alt="" width={categoryAsset('motion')!.width ?? 800} height={categoryAsset('motion')!.height ?? 597} sizes="220px" />
          ) : null}
        </article>
        <article className={styles.promo}>
          <strong className={styles.headTitle}><i aria-hidden="true" />Built with KNOUX Agents</strong>
          <p>{catalog.agents.length} registered agents and {catalog.workflows.length} team workflows for smarter creation.</p>
          <Link className={`${styles.button} ${styles.buttonViolet} ${styles.smallButton}`} href="/build/agents">Explore agents <MgIcon name="arrow" size={12} /></Link>
          {asset('agents-hero') ? (
            <Image src={asset('agents-hero')!.path} alt="" width={asset('agents-hero')!.width ?? 2048} height={asset('agents-hero')!.height ?? 1143} sizes="220px" />
          ) : null}
        </article>
      </div>
    </div>
  );
}
