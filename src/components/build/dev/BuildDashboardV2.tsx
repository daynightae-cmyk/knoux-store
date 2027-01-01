'use client';

/**
 * BuildDashboardV2 — the Build workspace launcher.
 *
 * Every card is a real first-party registry record handed down by the server
 * page (queryTemplates). No fabricated templates, stars or update dates: the
 * fields shown are the record's own name, category, version, author, licence
 * and technologies. Styling lives in build-v2.module.css (token-only).
 */

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import s from './build-v2.module.css';

export type BuildV2Template = {
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  version: string;
  author: string;
  license: string;
  technologies: string[];
};

type CategoryTone = 'ai' | 'web' | 'mobile' | 'backend' | 'data' | 'infra';

function categoryTone(categorySlug: string): CategoryTone {
  const value = categorySlug.toLowerCase();
  if (/dash|data/.test(value)) return 'data';
  if (/site|web|portfolio|ui-kit/.test(value)) return 'web';
  if (/3d|motion/.test(value)) return 'mobile';
  if (/first-party/.test(value)) return 'backend';
  return 'web';
}

function CategoryBadge({ template }: Readonly<{ template: BuildV2Template }>) {
  const tone = categoryTone(template.categorySlug);
  const toneClass = s[`badge_${tone}`] ?? '';
  return <span className={[s.badge, toneClass].filter(Boolean).join(' ')}>{template.category}</span>;
}

type TemplateCardProps = Readonly<{
  template: BuildV2Template;
  onHover: (template: BuildV2Template | null) => void;
  onCreate: (template: BuildV2Template) => void;
}>;

function TemplateCard({ template, onHover, onCreate }: TemplateCardProps) {
  return (
    <article
      className={s.card}
      onMouseEnter={() => onHover(template)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(template)}
      onBlur={() => onHover(null)}
    >
      <div className={s.cardTop}>
        <CategoryBadge template={template} />
        <span className={s.techMore} dir="ltr">v{template.version}</span>
      </div>

      <h3 className={s.cardTitle}>{template.name}</h3>

      <div className={s.techRow} dir="ltr">
        {template.technologies.slice(0, 3).map((tech) => (
          <span key={tech} className={s.techChip}>{tech}</span>
        ))}
        {template.technologies.length > 3 && (
          <span className={s.techMore}>+{template.technologies.length - 3}</span>
        )}
      </div>

      <p className={s.cardMeta} dir="ltr">
        <span>{template.author}</span>
        <span>{template.license}</span>
      </p>

      <div className={s.cardActions}>
        <button type="button" className={s.btnPrimary} onClick={() => onCreate(template)}>
          Use template
        </button>
        <Link className={s.btnGhost} href={`/build/market/templates/${template.slug}`}>
          Details
        </Link>
      </div>
    </article>
  );
}

function LivePreview({ template }: Readonly<{ template: BuildV2Template | null }>) {
  if (!template) {
    return <div className={s.previewEmpty}>Hover or focus a template to preview its record.</div>;
  }

  return (
    <aside className={s.previewCard} aria-live="polite">
      <div className={s.previewArt} dir="ltr">{template.slug}</div>
      <h3 className={s.previewTitle}>{template.name}</h3>
      <div className={s.techRow}>
        <CategoryBadge template={template} />
        <span className={s.techMore} dir="ltr">v{template.version}</span>
      </div>
      <p className={s.previewDesc} dir="ltr">
        {template.technologies.join(' · ') || '—'}
      </p>
      <p className={s.previewMeta} dir="ltr">
        <span>By {template.author}</span>
        <span>Licence {template.license}</span>
      </p>
    </aside>
  );
}

type BuildDashboardV2Props = Readonly<{
  registryCount?: number;
  templates?: BuildV2Template[];
}>;

export function BuildDashboardV2({ registryCount = 0, templates = [] }: BuildDashboardV2Props) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [hoveredTemplate, setHoveredTemplate] = useState<BuildV2Template | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    for (const t of templates) {
      const entry = counts.get(t.categorySlug);
      if (entry) entry.count += 1;
      else counts.set(t.categorySlug, { label: t.category, count: 1 });
    }
    return [
      { id: 'all', label: 'All templates', count: templates.length },
      ...Array.from(counts.entries()).map(([id, value]) => ({ id, label: value.label, count: value.count })),
    ];
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    let result = templates;
    if (selectedCategory !== 'all') {
      result = result.filter((t) => t.categorySlug === selectedCategory);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.author.toLowerCase().includes(q) ||
          t.technologies.some((tech) => tech.toLowerCase().includes(q)),
      );
    }
    return result;
  }, [templates, searchQuery, selectedCategory]);

  const handleCreateProject = useCallback(
    (template: BuildV2Template) => {
      router.push(`/build/engineering?template=${encodeURIComponent(template.slug)}`);
    },
    [router],
  );

  const registrySuffix = registryCount ? ` · ${registryCount} registry entries` : '';

  return (
    <div className={s.dash}>
      <header className={s.dashHead}>
        <h1 className={s.dashTitle}>Build Workspace</h1>
        <p className={s.dashLede}>
          {`${templates.length} first-party templates from the KNOUX registry${registrySuffix}`}
        </p>
      </header>

      <div className={s.searchWrap}>
        <svg className={s.searchIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search templates, technologies, or authors…"
          aria-label="Search templates"
          className={s.searchInput}
        />
        {searchQuery && (
          <button type="button" className={s.searchClear} aria-label="Clear search" onClick={() => setSearchQuery('')}>
            ✕
          </button>
        )}
      </div>

      <section className={s.filterRow} aria-label="Template categories">
        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={s.filterPill}
              aria-pressed={active}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
              <span className={[s.pillCount, active ? s.pillCountActive : ''].filter(Boolean).join(' ')}>{cat.count}</span>
            </button>
          );
        })}
      </section>

      <div className={s.dashGrid}>
        <div>
          {filteredTemplates.length > 0 ? (
            <div className={s.cardsGrid}>
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.slug}
                  template={template}
                  onHover={setHoveredTemplate}
                  onCreate={handleCreateProject}
                />
              ))}
            </div>
          ) : (
            <div className={s.empty}>
              <h3 className={s.emptyTitle}>No templates found</h3>
              <p className={s.emptyBody}>Try adjusting your search or filters.</p>
            </div>
          )}
        </div>

        <div className={s.previewSticky}>
          <LivePreview template={hoveredTemplate} />
        </div>
      </div>

      <section className={s.quickPanel} aria-label="Quick actions">
        <h2 className={s.quickTitle}>Quick Actions</h2>
        <div className={s.quickRow}>
          <Link href="/build/terminal" className={s.quickLink}>
            <span aria-hidden="true">⌘</span>
            <span>Open Terminal</span>
          </Link>
          <Link href="/build/deployments" className={s.quickLink}>
            <span aria-hidden="true">↑</span>
            <span>View Deployments</span>
          </Link>
          <Link href="/build/docs" className={s.quickLink}>
            <span aria-hidden="true">?</span>
            <span>Documentation</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
