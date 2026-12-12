'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { Artwork, monogram } from '../shared/artwork';
import { MgIcon } from '../shared/icons';

export type TemplateCardData = {
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  version: string;
  ownerType: string;
  registryStatus: string;
  license: string;
  technologies: string[];
  frameworks: string[];
  art: MarketAsset | null;
};

export type CategoryOption = { slug: string; name: string; count: number };

/**
 * Catalogue browser.
 *
 * Filtering runs on the already-validated registry that the server rendered, so
 * a search is instant and never invents a result. The URL stays on the catalogue
 * route: each card is a real link, and the toolbar is a plain form of buttons so
 * keyboard and screen-reader users get the same state a pointer user sees.
 */
export function CatalogBrowser({ items, categories, initialCategory = 'all' }: { items: TemplateCardData[]; categories: CategoryOption[]; initialCategory?: string }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory || 'all');
  const [sort, setSort] = useState('name');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (category !== 'all' && item.categorySlug !== category) return false;
      if (!needle) return true;
      return [item.name, item.category, ...item.technologies, ...item.frameworks].join(' ').toLowerCase().includes(needle);
    });
    return [...filtered].sort((a, b) => (sort === 'version' ? b.version.localeCompare(a.version) : a.name.localeCompare(b.name)));
  }, [items, query, category, sort]);

  return (
    <div className={styles.route} style={{ gap: '12px' }}>
      <div className={styles.catalogToolbar}>
        <label className={styles.searchField}>
          <MgIcon name="search" size={16} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the registry — name, technology, framework"
            aria-label="Search templates"
          />
        </label>
        <select className={styles.sortSelect} value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort templates">
          <option value="name">Sort · name</option>
          <option value="version">Sort · version</option>
        </select>
      </div>

      <div className={styles.chips} role="group" aria-label="Filter by category">
        <button type="button" className={styles.chip} aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
          All · {items.length}
        </button>
        {categories.map((entry) => (
          <button
            key={entry.slug}
            type="button"
            className={styles.chip}
            aria-pressed={category === entry.slug}
            onClick={() => setCategory(entry.slug)}
          >
            {entry.name} · {entry.count}
          </button>
        ))}
      </div>

      <p className={styles.resultLine} aria-live="polite">
        <b>{visible.length}</b> of {items.length} first-party templates
      </p>

      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((item) => (
            <article key={item.slug} className={styles.card}>
              <div className={styles.cardArt}>
                <Artwork asset={item.art} monogram={monogram(item.name)} label={item.category} icon="layout" />
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <span className={styles.cardKicker}>{item.category}</span>
                  <span className={styles.tag}>v{item.version}</span>
                </div>
                <h3 className={styles.cardTitle}>{item.name}</h3>
                <p className={styles.cardText}>
                  {item.technologies.length ? item.technologies.join(' · ') : 'No technology list recorded in the manifest.'}
                </p>
                <div className={styles.tags}>
                  {item.frameworks.map((framework) => (
                    <span key={framework} className={styles.tag}>{framework}</span>
                  ))}
                  <span className={styles.tag}>{item.license}</span>
                </div>
                <div className={styles.cardFoot}>
                  <span className={styles.cardMeta}>{item.registryStatus}</span>
                  <Link className={styles.cardLink} href={`/build/market/templates/${item.slug}`}>
                    Open <MgIcon name="arrow" size={13} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <MgIcon name="search" size={26} />
          <strong>No template matches this filter</strong>
          <p>The registry holds {items.length} first-party templates. Clear the search or pick another category — nothing is hidden behind a fabricated result.</p>
          <button type="button" className={`${styles.button} ${styles.buttonGhost}`} onClick={() => { setQuery(''); setCategory('all'); }}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}