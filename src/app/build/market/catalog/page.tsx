import { pageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { CatalogBrowser, type TemplateCardData } from '@/components/market-agents/market/catalog-browser';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog, templateAsset } from '@/lib/market-agents/catalog';

export const metadata = pageMetadata('KNOUX Market — storefront catalogue', 'Search and filter the KNOUX first-party template registry by category, technology and framework.', '/build/market/catalog');

export default async function MarketCatalogPage({ searchParams }: Readonly<{ searchParams: Promise<{ category?: string; q?: string }> }>) {
  const { category, q } = await searchParams;

  const cards: TemplateCardData[] = catalog.templates.map((template) => ({
    slug: template.slug,
    name: template.name,
    category: template.category,
    categorySlug: template.categorySlug,
    version: template.version,
    ownerType: template.ownerType,
    registryStatus: template.registryStatus,
    license: template.license,
    technologies: template.technologies,
    frameworks: template.frameworks,
    art: templateAsset(template.slug),
  }));

  const categories = catalog.categories.map((entry) => ({
    slug: entry.slug,
    name: entry.name,
    count: catalog.templates.filter((template) => template.categoryId === entry.id).length,
  }));

  return (
    <div className={styles.route}>
      <SectionMasthead area="market" active="catalog" searchAction="/build/market/catalog" />

      <section className={styles.sectionHead}>
        <div>
          <h1><MgIcon name="store" size={18} /> Storefront</h1>
          <p>
            {catalog.templates.length} first-party packages across {catalog.categories.length} categories. A card states the
            registry status, the licence and the technologies it actually declares — nothing else is inferred.
          </p>
        </div>
        <Link href="/build/market">Back to overview <MgIcon name="arrow" size={12} /></Link>
      </section>

      <CatalogBrowser items={cards} categories={categories} initialCategory={category ?? 'all'} initialQuery={q ?? ''} />

      <div className={styles.panel}>
        <div className={styles.panelHead}><MgIcon name="shieldCheck" size={16} /><h2>Why there is no price, rating or download figure</h2></div>
        <p className={styles.note}>
          The registry contract in this repository stores template manifests, licences and remix rights. It does not store a price,
          a rating, a sale or a download. A marketplace service would own those measurements, and none is connected to this
          deployment — so the storefront renders the fields it can prove and leaves the rest absent rather than borrowed from a mock.
        </p>
      </div>
    </div>
  );
}