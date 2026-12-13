'use client';

import { useMemo, useState } from 'react';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { TemplateCard } from '../shared/cards';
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

export type CategoryOption = { readonly slug: string; readonly name: string; readonly count: number };

export type CatalogBrowserProps = {
  readonly items: readonly TemplateCardData[];
  readonly categories: readonly CategoryOption[];
  readonly initialCategory?: string;
  readonly initialQuery?: string;
};

/**
 * Catalogue browser.
 *
 * Filtering runs on the already-validated registry that the server rendered, so
 * a search is instant and never invents a result. The toolbar is a real form of
 * pressed-states (a fieldset of buttons) rather than an ARIA `group`, and each
 * card is a real link, so keyboard and screen-reader users get the same state a
 * pointer user sees.
 */
export function CatalogBrowser({ items, categories, initialCategory = 'all', initialQuery = '' }: CatalogBrowserProps) {
  const [query, setQuery] = useState(initialQuery);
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

      <fieldset className={styles.chips} style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className={styles.visuallyHidden}>
          Filter by category
        </legend>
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
      </fieldset>

      <p className={styles.resultLine} aria-live="polite">
        <b>{visible.length}</b> of {items.length} first-party templates
      </p>

      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((item) => (
            <TemplateCard
              key={item.slug}
              slug={item.slug}
              name={item.name}
              category={item.category}
              version={item.version}
              technologies={item.technologies}
              meta={item.license}
              art={item.art}
            />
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