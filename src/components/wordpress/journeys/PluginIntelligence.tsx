'use client';

/**
 * 05 · Plugin Intelligence — the Theme Explorer's instrument language applied
 * to plugins, which are metadata rather than images: a searchable capability
 * list on the left, and a compatibility readout on the right built only from
 * fields WordPress.org actually returned (active installs, tested-up-to,
 * required PHP, version, rating). Selection composes a real request; nothing
 * is installed from the studio.
 */
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import type { ExternalItem } from '@/lib/wordpress/external';
import { cueAtmosphere } from '@/components/build/dev/living-atmosphere';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import studioStyles from '../WordPressStudio.module.css';
import { StudioCatalogPaging, type useStudioCatalog } from '../StudioCatalogData';
import s from './journeys.module.css';

function formatInstalls(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return String(value);
}

/** Real tags of the loaded plugins, counted per item. Never directory totals. */
function loadedCategories(plugins: Readonly<ExternalItem[]>) {
  const groups = new Map<string, { tag: string; count: number }>();
  for (const item of plugins) {
    const seen = new Set<string>();
    for (const raw of item.tags) {
      const tag = raw.trim();
      if (!tag) continue;
      const key = tag.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const entry = groups.get(key);
      if (entry) entry.count += 1;
      else groups.set(key, { tag, count: 1 });
    }
  }
  return [...groups.values()]
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, 10);
}

export function PluginIntelligence({ plugins, directory = false, selectedSlug, selectedItem, onSelect, catalog, selectedPlugins, onPluginsChange }: Readonly<{
  plugins: Readonly<ExternalItem[]>;
  directory?: boolean;
  selectedSlug?: string;
  onSelect?: (slug: string) => void;
  selectedItem?: ExternalItem;
  catalog?: ReturnType<typeof useStudioCatalog>;
  selectedPlugins?: string[];
  onPluginsChange?: (slugs: string[]) => void;
}>) {
  const language = useSiteLanguage();
  const t = (english: string, arabic?: string) => resolveRouteCopy(language, english, arabic);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [internalSlug, setInternalSlug] = useState<string>(plugins[0]?.slug ?? '');
  const slug = selectedSlug ?? internalSlug;
  // Selection tray: a real curated set (this session only), inspired by the
  // reference's tray — no installs happen here, the set composes one request.
  const [internalTray, setTray] = useState<string[]>([]);
  const tray = selectedPlugins ?? internalTray;
  const trayPanel = useRef<HTMLDialogElement>(null);
  const detailPanel = useRef<HTMLElement>(null);

  function toggleTray(target: string) {
    cueAtmosphere(tray.includes(target) ? 'settle' : 'confirm');
    const next = tray.includes(target) ? tray.filter((entry) => entry !== target) : [...tray, target].slice(0, 50);
    if (onPluginsChange) onPluginsChange(next); else setTray(next);
  }

  const categories = useMemo(() => loadedCategories(plugins), [plugins]);

  const searched = useMemo(() => {
    if (catalog) return plugins;
    const needle = query.trim().toLowerCase();
    if (!needle) return plugins;
    return plugins.filter((item) =>
      item.name.toLowerCase().includes(needle)
      || item.slug.includes(needle)
      || item.shortDescription.toLowerCase().includes(needle)
      || item.tags.some((tag) => tag.toLowerCase().includes(needle)));
  }, [plugins, query, catalog]);

  const filtered = useMemo(() => {
    if (!category) return searched;
    const key = category.toLowerCase();
    return searched.filter((item) => item.tags.some((tag) => tag.trim().toLowerCase() === key));
  }, [searched, category]);

  const plugin = selectedItem ?? plugins.find((item) => item.slug === slug) ?? (selectedSlug ? undefined : filtered[0]);

  function selectPlugin(target: string) {
    if (plugin?.slug !== target) cueAtmosphere('confirm');
    setInternalSlug(target);
    onSelect?.(target);
    if (directory && matchMedia('(max-width: 980px)').matches) {
      window.requestAnimationFrame(() => {
        detailPanel.current?.scrollIntoView({ block: 'start' });
        detailPanel.current?.focus({ preventScroll: true });
      });
    }
  }

  function toggleCategory(tag: string) {
    cueAtmosphere('settle');
    setCategory((current) => current.toLowerCase() === tag.toLowerCase() ? '' : tag);
  }

  if (!plugins.length && !catalog) {
    return (
      <section className={s.panel}>
        <h3 className={s.panelTitle}>{t('Plugin Intelligence')}</h3>
        <p className={s.empty} role="status">{t('The official plugin directory is unavailable this visit. Browse the full catalogue or compose a request without a plugin.', 'دليل الإضافات الرسمي غير متاح هذه الزيارة. تصفح الفهرس الكامل أو اكتب طلباً بدون إضافة.')}</p>
        <Link className={s.ghostAction} href="/wordpress/plugins" prefetch={false}>{t('Open the plugin catalogue', 'افتح فهرس الإضافات')} →</Link>
      </section>
    );
  }

  const requestHref = plugin ? `/contact?${new URLSearchParams({
    requestType: 'wordpress',
    items: `WordPress site; plugin: ${plugin.name}; source: ${plugin.sourceUrl}; installation and compatibility review; maintenance`,
  }).toString()}` : '/contact?requestType=wordpress';

  const trayPlugins = tray.map((slug) => plugins.find((item) => item.slug === slug) ?? (selectedItem?.slug === slug ? selectedItem : undefined)
    ?? { slug, name: slug, sourceUrl: `https://wordpress.org/plugins/${slug}/`, version: undefined });
  const trayHref = `/contact?${new URLSearchParams({
    requestType: 'wordpress',
    items: `WordPress site; plugins: ${trayPlugins.map((item) => `${item.name} (${item.sourceUrl})`).join('; ')}; installation and compatibility review; maintenance`,
  }).toString()}`;

  return (
    <section className={s.pluginsJourney} aria-label={t('Plugin Intelligence')}>
    <div className={s.explorer}>
      <div className={s.library}>
        <header className={s.libraryHead}>
          <div className={s.libraryTitle}>
            <h3 className={s.panelTitle}>{t('Plugin Directory', 'دليل الإضافات')}</h3>
            <span className={s.count}><b>{plugins.length}</b> {t('plugins loaded', 'إضافة محمّلة')}</span>
          </div>
        </header>
        {!directory && <label className={s.search}>
          <span className={s.visuallyHidden}>{t('Search plugins')}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" strokeLinecap="round" /></svg>
          <input type="search" maxLength={120} value={catalog?.search ?? query} onChange={(event) => catalog ? catalog.setSearch(event.target.value) : setQuery(event.target.value)} placeholder={t('Search capabilities — SEO, forms, cache…', 'ابحث عن قدرات — SEO، نماذج، كاش…')} />
        </label>}
        {catalog && <StudioCatalogPaging catalog={catalog} label="Plugin catalog pages" />}
        {categories.length ? (
          <div className={s.categoryRail} role="group" aria-label={t('Filter by loaded category', 'تصفية حسب فئة محمّلة')}>
            <div className={s.categoryHead}>
              <span className={s.categoryLabel}>{t('Categories', 'الفئات')}</span>
              <span className={s.categoryHint}>{t('Loaded counts', 'أعداد محمّلة')}</span>
            </div>
            <div className={s.categoryChips}>
              <button type="button" className={s.categoryChip} aria-pressed={!category} onClick={() => { cueAtmosphere('settle'); setCategory(''); }}>
                {t('All', 'الكل')} <b>{plugins.length}</b>
              </button>
              {categories.map(({ tag, count }) => (
                <button
                  key={tag}
                  type="button"
                  className={s.categoryChip}
                  aria-pressed={category.toLowerCase() === tag.toLowerCase()}
                  onClick={() => toggleCategory(tag)}
                >
                  {tag} <b>{count}</b>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {filtered.length ? (
          <ul className={s.pluginList} aria-label={t('Plugins')}>
            {filtered.map((item) => {
              const isSelected = plugin?.slug === item.slug;
              return (
                <li key={item.slug} className={s.pluginRowWrap}>
                  <button type="button" className={s.pluginCard} aria-pressed={isSelected}
                    onClick={() => selectPlugin(item.slug)}>
                    <span className={s.pluginCardHead}>
                      {item.iconUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- official icon through the existing allowlisted proxy
                        <img className={s.pluginIcon} src={`/api/wp-image?u=${encodeURIComponent(item.iconUrl)}`} alt="" loading="lazy" />
                      ) : <span className={s.pluginIconFallback} aria-hidden="true">◈</span>}
                      <span className={s.pluginCardTitles}>
                        <span className={s.pluginName}>{item.name}</span>
                        <span className={s.pluginAuthor}>{item.author}</span>
                      </span>
                      <span className={s.pluginInstalls}>
                        {typeof item.activeInstalls === 'number' ? `${formatInstalls(item.activeInstalls)}+ ${t('installs', 'تثبيت')}` : t('Installs not published', 'التثبيتات غير منشورة')}
                      </span>
                    </span>
                    {item.shortDescription ? <span className={s.pluginCardDesc}>{item.shortDescription}</span> : null}
                    <span className={s.pluginCardFoot}>
                      {item.tags.length ? (
                        <span className={s.pluginCardTags}>
                          {item.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}
                        </span>
                      ) : <span />}
                      <span className={s.pluginCompat}>
                        {item.testedWp ? <span>WP {item.testedWp}</span> : null}
                        {item.requiresPhp ? <span>PHP {item.requiresPhp}+</span> : null}
                        {typeof item.rating === 'number' && item.rating > 0 ? (
                          <span className={s.rating}>★ {(item.rating / 20).toFixed(1)}</span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className={s.trayToggle}
                    aria-pressed={tray.includes(item.slug)}
                    aria-label={tray.includes(item.slug) ? t(`Remove ${item.name} from the selection tray`, `أزل ${item.name} من مجموعة الاختيار`) : t(`Add ${item.name} to the selection tray`, `أضف ${item.name} إلى مجموعة الاختيار`)}
                    onClick={() => toggleTray(item.slug)}
                  >{tray.includes(item.slug) ? '✓' : '+'}</button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={s.empty} role="status">{t('No loaded plugin matches this search or category. Clear it or open the full catalogue.', 'لا توجد إضافة محمّلة تطابق البحث أو الفئة. امسحه أو افتح الفهرس الكامل.')}</p>
        )}
      </div>

      {plugin ? (
        <aside ref={detailPanel} tabIndex={-1} className={s.stagePanel} aria-label={t('Selected plugin')}>
          <header className={s.detailHead}>
            <h4>{plugin.name}</h4>
            {typeof plugin.rating === 'number' && plugin.rating > 0 ? (
              <span className={s.rating}>★ {(plugin.rating / 20).toFixed(1)}{plugin.ratingCount ? ` (${plugin.ratingCount.toLocaleString()})` : ''}</span>
            ) : null}
          </header>
          <p className={s.detailBy}>{t('by')} {plugin.author} · WordPress.org</p>
          {plugin.shortDescription ? <p className={s.detailDesc}>{plugin.shortDescription}</p> : null}
          <dl className={s.facts}>
            {typeof plugin.activeInstalls === 'number' ? (
              <div><dt>{t('Active installs', 'تثبيتات نشطة')}</dt><dd>{formatInstalls(plugin.activeInstalls)}+</dd></div>
            ) : null}
            {plugin.version ? <div><dt>{t('Version', 'الإصدار')}</dt><dd>{plugin.version}</dd></div> : null}
            {plugin.testedWp ? <div><dt>{t('Tested up to', 'مُختبَر حتى')}</dt><dd>WP {plugin.testedWp}</dd></div> : null}
            {plugin.requiresWp ? <div><dt>{t('Requires WP', 'يتطلب WP')}</dt><dd>{plugin.requiresWp}+</dd></div> : null}
            {plugin.requiresPhp ? <div><dt>PHP</dt><dd>{plugin.requiresPhp}+</dd></div> : null}
            {plugin.lastUpdated ? <div><dt>{t('Updated', 'آخر تحديث')}</dt><dd>{plugin.lastUpdated.slice(0, 10)}</dd></div> : null}
          </dl>
          {plugin.tags.length ? (
            <ul className={s.tags} aria-label={t('Capability tags')}>
              {plugin.tags.slice(0, 6).map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          ) : null}
          <div className={s.actions}>
            <a className={s.ghostAction} href={plugin.sourceUrl} target="_blank" rel="noreferrer noopener">{t('Official page', 'الصفحة الرسمية')} ↗</a>
            <a className={s.primaryAction} href={requestHref} onClick={() => cueAtmosphere('confirm')}>{t('Request this plugin', 'اطلب هذه الإضافة')} →</a>
          </div>
          <p className={s.boundary}>{t('Official registry facts, verbatim. KNOuX installs, configures and verifies compatibility on the real install — nothing runs from this preview.', 'بيانات رسمية حرفية. تثبّت KNOuX وتضبط وتتحقق من التوافق على التثبيت الحقيقي — لا شيء يعمل من هذه المعاينة.')}</p>
        </aside>
      ) : (
        <aside ref={detailPanel} tabIndex={-1} className={`${s.stagePanel} ${s.stageEmpty}`} aria-label={t('Selected plugin')}>
          <div className={s.emptyDevice} aria-hidden="true">
            <span className={s.emptyDeviceBar}><i /><i /><i /></span>
            <span className={s.emptyDeviceRing} />
            <span className={s.emptyDeviceCore} />
          </div>
          <p className={s.empty} role="status">
            {t('No plugin is selected. The official directory returned no entries this visit, so there are no registry facts to show. Open the full catalogue to browse the live directory.', 'لا توجد إضافة مختارة. لم يُرجع الدليل الرسمي أي نتائج هذه الزيارة، لذا لا توجد بيانات لعرضها. افتح الفهرس الكامل لتصفح الدليل المباشر.')}
          </p>
          <Link className={s.ghostAction} href="/wordpress/plugins" prefetch={false}>{t('Open the plugin catalogue', 'افتح دليل الإضافات')} →</Link>
        </aside>
      )}
    </div>

    {trayPlugins.length ? (
      <div className={s.trayBar} role="group" aria-label={t('Selection tray summary', 'ملخص مجموعة الاختيار')}>
        <span className={s.trayLabel}><b>{trayPlugins.length}</b> {t('selected', 'مختارة')}</span>
        <ul className={s.trayNames} aria-label={t('Selected plugin names', 'أسماء الإضافات المختارة')}>
          {trayPlugins.map((item) => (
            <li key={item.slug}>
              <span className={s.trayName}>{item.name}</span>
              <button type="button" aria-label={t(`Remove ${item.name} from the tray summary`, `أزل ${item.name} من ملخص الاختيار`)} onClick={() => toggleTray(item.slug)}>×</button>
            </li>
          ))}
        </ul>
        <button type="button" className={s.trayReview} onClick={() => trayPanel.current?.showModal()}>
          {t('Review selected plugins', 'راجع الإضافات المحددة')} ({trayPlugins.length})
        </button>
      </div>
    ) : null}
    <dialog ref={trayPanel} className={studioStyles.contextPanel} aria-labelledby="wp-plugin-selection">
      <header>
        <h3 id="wp-plugin-selection">{t('Selection tray')}</h3>
        <button type="button" onClick={() => trayPanel.current?.close()}>{t('Close', 'إغلاق')}</button>
      </header>
      {trayPlugins.length ? (
        <div className={s.selectionTray} role="group" aria-label={t('Selection tray')}>
          <span className={s.trayLabel}>
            <b>{trayPlugins.length}</b> {t('selected', 'مختارة')}
          </span>
          <ul className={s.trayChips} aria-label={t('Selected plugins')}>
            {trayPlugins.map((item) => (
              <li key={item.slug}>
                <span>{item.name}{item.version ? <em> v{item.version}</em> : null}</span>
                <button type="button" aria-label={t(`Remove ${item.name}`, `أزل ${item.name}`)} onClick={() => toggleTray(item.slug)}>×</button>
              </li>
            ))}
          </ul>
          <a className={s.primaryAction} href={trayHref} onClick={() => cueAtmosphere('confirm')}>
            {t(`Request this set (${trayPlugins.length})`, `اطلب هذه المجموعة (${trayPlugins.length})`)} →
          </a>
        </div>
      ) : <p role="status">{t('Select plugins from the directory to review them here.', 'اختر إضافات من الدليل لمراجعتها هنا.')}</p>}
    </dialog>
    </section>
  );
}