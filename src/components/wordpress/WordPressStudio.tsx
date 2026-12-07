'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ExternalItem } from '@/lib/wordpress/external';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { cueAtmosphere } from '@/components/build/dev/living-atmosphere';
import { SiteLanguagePicker } from '@/components/i18n/SiteLanguage';
import { WordPressCockpit, type WordPressPreviewKind } from './WordPressCockpit';
import { WordPressLibraryGateway } from './WordPressLibraryGateway';
import { ThemeExplorer } from './journeys/ThemeExplorer';
import { LiveCanvas } from './journeys/LiveCanvas';
import { DomainIntelligence } from './journeys/DomainIntelligence';
import { SiteIdentity, readIdentityDraft, saveIdentityDraft, DEFAULT_IDENTITY_DRAFT } from './journeys/SiteIdentity';
import { readComposerBlocks, saveComposerBlocks } from './journeys/ComposerDocument';
import { useStudioCatalog } from './StudioCatalogData';
import { StudioDraftControls } from './StudioDraftControls';
import { readStudioCatalog, restoreStudioSelection } from '@/lib/wordpress/studio-client';
import type { WordPressDraft, WordPressDraftDocument } from '@/lib/wordpress/site-drafts';
import { InfrastructureMap } from './journeys/InfrastructureMap';
import { OperationsCenter } from './journeys/OperationsCenter';
import { VisualComposer } from './journeys/VisualComposer';
import { BuildPipeline } from './journeys/BuildPipeline';
import { PluginIntelligence } from './journeys/PluginIntelligence';
import styles from './WordPressStudio.module.css';

/**
 * WordPress Studio — ten journeys, in the order the work actually happens.
 *
 * Each journey is rendered honestly: values come from registries, providers
 * and theme data only. Nothing here invents a price, an uptime promise, a
 * provider connection or a theme that has not been fetched.
 *
 * The ten sections mirror the supplied originals:
 *   01 Arrival   02 Domain Intelligence   03 Theme Explorer   04 Site Identity
 *   05 Plugin Intelligence   06 Live Responsive Canvas   07 Visual Composer
 *   08 Hosting & Infrastructure   09 Build & Deployment   10 Operations Command Center
 */

function useRouteCopy() {
  const language = useSiteLanguage();
  return (english: string, arabic?: string) => resolveRouteCopy(language, english, arabic);
}

const JOURNEYS = [
  { id: 'arrival', code: '01', label: 'Arrival', ar: 'بوابة الوصول' },
  { id: 'domain', code: '02', label: 'Domain Intelligence', ar: 'ذكاء النطاقات' },
  { id: 'theme', code: '03', label: 'Theme Explorer', ar: 'مستكشف القوالب' },
  { id: 'identity', code: '04', label: 'Site Identity', ar: 'هوية الموقع' },
  { id: 'plugins', code: '05', label: 'Plugin Intelligence', ar: 'ذكاء الإضافات' },
  { id: 'canvas', code: '06', label: 'Live Responsive Canvas', ar: 'لوحة الاستجابة الحية' },
  { id: 'composer', code: '07', label: 'Visual Composer', ar: 'المحرر المرئي' },
  { id: 'hosting', code: '08', label: 'Hosting & Infrastructure', ar: 'الاستضافة والبنية التحتية' },
  { id: 'build', code: '09', label: 'Build & Deployment', ar: 'البناء والنشر' },
  { id: 'operations', code: '10', label: 'Operations Command Center', ar: 'مركز عمليات القيادة' },
] as const;

export type StudioJourney = (typeof JOURNEYS)[number]['id'];
export const STUDIO_JOURNEY_COUNT = JOURNEYS.length;

/**
 * The reference shell closes with a horizontal command dock under the stage.
 * Every entry is a real destination that already exists above: five journeys
 * plus the WordPress library dialog, which is the honest home of Blocks. No
 * entry is invented and no button claims a destination it does not open.
 */
const DOCK_ORDER: readonly (StudioJourney | 'blocks')[] = [
  'theme',
  'plugins',
  'canvas',
  'blocks',
  'identity',
  'operations',
];

const JOURNEY_BY_ID = Object.fromEntries(
  JOURNEYS.map((entry) => [entry.id, entry] as const),
) as Record<StudioJourney, (typeof JOURNEYS)[number]>;

function DockGlyph({ id }: { id: string }) {
  switch (id) {
    case 'theme':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M9 4v16" />
        </svg>
      );
    case 'plugins':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 3v5M15 3v5" />
          <path d="M7 8h10v2a5 5 0 0 1-10 0z" />
          <path d="M12 15v6" />
        </svg>
      );
    case 'canvas':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case 'blocks':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'identity':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 8h8M17 8h3M4 16h3M12 16h8" />
          <circle cx="15" cy="8" r="2.4" />
          <circle cx="9.5" cy="16" r="2.4" />
        </svg>
      );
    case 'operations':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h4l2.5 6L13 6l2.5 6H21" />
        </svg>
      );
    default:
      return null;
  }
}

export function WordPressStudio({
  themes,
  plugins,
  active,
  onJourneyChange,
  onBack,
}: {
  themes: Readonly<ExternalItem[]>;
  plugins: Readonly<ExternalItem[]>;
  active: StudioJourney;
  onJourneyChange: (journey: StudioJourney) => void;
  onBack: () => void;
}) {
  const t = useRouteCopy();
  const journeys = useRef<HTMLDialogElement>(null);
  const library = useRef<HTMLDialogElement>(null);
  const accountDrafts = useRef<HTMLDialogElement>(null);
  const restoreLookup = useRef<AbortController | null>(null);
  const journeyHeading = useRef<HTMLHeadingElement>(null);
  const journeyTrigger = useRef<HTMLButtonElement>(null);
  const [primary, setPrimary] = useState<'draft' | 'starter'>('draft');
  const [slug, setSlug] = useState<string>(themes[0]?.slug ?? '');
  const [pluginSlug, setPluginSlug] = useState<string>(plugins[0]?.slug ?? '');
  const [previewKind, setPreviewKind] = useState<WordPressPreviewKind>('site');
  const [pluginSlugs, setPluginSlugs] = useState<string[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<ExternalItem | undefined>(themes[0]);
  const [selectedPlugin, setSelectedPlugin] = useState<ExternalItem | undefined>(plugins[0]);
  const [restoreVersion, setRestoreVersion] = useState(0);
  const themeCatalog = useStudioCatalog('theme', themes, themes.length ? 'ok' : 'unavailable', active === 'arrival' || active === 'theme');
  const pluginCatalog = useStudioCatalog('plugin', plugins, plugins.length ? 'ok' : 'unavailable', active === 'arrival' || active === 'plugins');
  const theme = themeCatalog.items.find((item) => item.slug === slug) ?? (selectedTheme?.slug === slug ? selectedTheme : undefined);
  const plugin = pluginCatalog.items.find((item) => item.slug === pluginSlug) ?? (selectedPlugin?.slug === pluginSlug ? selectedPlugin : undefined);

  // One registry verdict for the whole surface: both catalogues come from the
  // same WordPress.org API, so a reachable-but-empty answer is not an outage.
  const registryLive = themeCatalog.state === 'ok' || pluginCatalog.state === 'ok';
  const registryEmpty = !registryLive && (themeCatalog.state === 'empty' || pluginCatalog.state === 'empty');
  const registryTone = registryLive ? 'ok' : registryEmpty ? 'idle' : 'off';
  const registryLabel = registryLive
    ? t('WordPress.org live', 'ووردبريس.أورج مباشر')
    : registryEmpty
      ? t('No matching entries', 'لا توجد نتائج مطابقة')
      : t('Directory unavailable', 'الدليل غير متاح');

  const restoreDraft = useCallback((saved: WordPressDraft) => {
    restoreLookup.current?.abort();
    const controller = new AbortController();
    restoreLookup.current = controller;
    const selection = restoreStudioSelection(saved);
    saveIdentityDraft(saved.document.identity ?? DEFAULT_IDENTITY_DRAFT);
    saveComposerBlocks(saved.document.blocks);
    setSlug(selection.themeSlug ?? '');
    setPluginSlug(selection.pluginSlug ?? '');
    setPluginSlugs(saved.document.pluginSlugs);
    setSelectedTheme(themes.find((item) => item.slug === selection.themeSlug));
    setSelectedPlugin(plugins.find((item) => item.slug === selection.pluginSlug));
    setPreviewKind(selection.kind);
    setPrimary('draft');
    setRestoreVersion((version) => version + 1);
    // A saved selection may live beyond the current catalogue page. Resolve its
    // official metadata without changing the user's active search or filters.
    for (const [kind, selectedSlug] of [['theme', selection.themeSlug], ['plugin', selection.pluginSlug]] as const) {
      if (!selectedSlug) continue;
      void readStudioCatalog({ kind, search: selectedSlug, page: 1, perPage: 9 }, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        const item = result.items.find((candidate) => candidate.slug === selectedSlug);
        if (kind === 'theme') setSelectedTheme(item); else setSelectedPlugin(item);
      }).catch(() => { /* Keep the saved slug; unavailable metadata never changes selection. */ });
    }
  }, [themes, plugins]);

  useEffect(() => () => restoreLookup.current?.abort(), []);

  function snapshot(): WordPressDraftDocument {
    const selectedPlugins = pluginSlug && previewKind === 'plugin' && !pluginSlugs.includes(pluginSlug)
      ? [...pluginSlugs, pluginSlug].slice(-50) : pluginSlugs;
    return {
      schema: 1, identity: readIdentityDraft(), blocks: readComposerBlocks(),
      themeSlug: slug || null, pluginSlugs: selectedPlugins,
      selection: { kind: previewKind, pluginSlug: selectedPlugins.includes(pluginSlug) ? pluginSlug : null },
    };
  }
  // The arrival composer hands its words here — same tab via the event,
  // a return visit via session storage. The stored sentence is read through
  // an external-store subscription so server and client renders agree.
  const [intent, setIntent] = useState<string>('');

  useEffect(() => {
    const readStored = () => {
      try { return window.sessionStorage.getItem('knoux-wp-studio-intent') ?? ''; } catch { return ''; }
    };
    const sync = () => setIntent(readStored());
    const receive = (event: Event) => {
      const words = (event as CustomEvent<string>).detail;
      if (typeof words === 'string' && words.trim()) {
        setIntent(words.trim());
        cueAtmosphere('ready');
      }
    };
    sync();
    window.addEventListener('knoux:wp-studio-intent', receive);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('knoux:wp-studio-intent', receive);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const journey = JOURNEYS.find((entry) => entry.id === active) ?? JOURNEYS[0];
  function changeJourney(next: StudioJourney) {
    if (next === active) return;
    cueAtmosphere('confirm');
    onJourneyChange(next);
    window.requestAnimationFrame(() => {
      if (next === 'arrival') journeyTrigger.current?.focus();
      else journeyHeading.current?.focus();
    });
  }

  function selectTheme(next: string) {
    restoreLookup.current?.abort();
    setSelectedTheme(themeCatalog.items.find((item) => item.slug === next) ?? (theme?.slug === next ? theme : undefined));
    setSlug(next);
    setPreviewKind('theme');
  }

  function selectPlugin(next: string) {
    restoreLookup.current?.abort();
    setSelectedPlugin(pluginCatalog.items.find((item) => item.slug === next) ?? (plugin?.slug === next ? plugin : undefined));
    setPluginSlugs((current) => [...new Set([...current, next])].slice(-50));
    setPluginSlug(next);
    setPreviewKind('plugin');
  }

  function changePlugins(next: string[]) {
    setPluginSlugs(next);
    if (!next.includes(pluginSlug)) {
      setPluginSlug(next.at(-1) ?? '');
      if (previewKind === 'plugin') setPreviewKind('site');
    }
  }
  const requestParams = new URLSearchParams({
    requestType: 'wordpress',
    items: [
      intent ? `WordPress site: ${intent}` : 'WordPress site',
      theme ? `theme: ${theme.name}; source: ${theme.sourceUrl}` : 'theme selection',
      'domain and hosting review',
      'maintenance',
    ].join('; '),
  });

  return (
    <section className={styles.studio} aria-label="WordPress Studio" data-preview-home={active === 'arrival'}>
      <header className={styles.header}>
        <button id="wordpress-studio-back" type="button" className={styles.back} onClick={onBack}>
          <span aria-hidden="true">←</span> {t('Exit to arrival', 'العودة إلى بوابة الدخول')}
        </button>
        <SiteLanguagePicker />
      </header>

      {active === 'arrival' && <p className={styles.wordmark}>KNOuX <span>STORE</span></p>}
      {/* The arrival gateway owns the page's only <h1>. The Studio is a modal
          region on top of it, so its title is an accessible level-one heading
          without becoming a second document heading. */}
      <p id="wordpress-studio-title" role="heading" aria-level={1} className={styles.studioTitle}>WordPress Studio</p>
      <div className={styles.toolbar}>
        <button ref={journeyTrigger} type="button" onClick={() => journeys.current?.showModal()}>{t('Studio journeys', 'رحلات الاستوديو')}</button>
        <button type="button" onClick={() => accountDrafts.current?.showModal()}>{t('Account drafts', 'مسودات الحساب')}</button>
        {active === 'arrival' && <button type="button" onClick={() => library.current?.showModal()}>{t('WordPress library', 'مكتبة ووردبريس')}</button>}
        {active !== 'arrival' && <button type="button" onClick={() => changeJourney('arrival')}>{t('Preview orbit', 'مدار المعاينة')}</button>}
      </div>

      <dialog ref={journeys} className={styles.contextPanel} aria-labelledby="wordpress-journey-title">
        <header>
          <h3 id="wordpress-journey-title">{t('Studio journeys', 'رحلات الاستوديو')}</h3>
          <button type="button" onClick={() => journeys.current?.close()}>{t('Close', 'إغلاق')}</button>
        </header>
        <nav className={styles.rail} aria-label={t('Studio journeys', 'رحلات الاستوديو')}>
          {JOURNEYS.map((entry) => {
            const label = t(entry.label, entry.ar);
            return (
              <button key={entry.id} type="button" className={styles.journey} aria-pressed={entry.id === active} title={label}
                onClick={() => {
                  journeys.current?.close();
                  changeJourney(entry.id);
                }}>
                {label}
              </button>
            );
          })}
        </nav>
      </dialog>

      <dialog ref={accountDrafts} className={styles.contextPanel} aria-labelledby="wordpress-account-drafts-title">
        <header>
          <h3 id="wordpress-account-drafts-title">{t('Account drafts', 'مسودات الحساب')}</h3>
          <button type="button" onClick={() => accountDrafts.current?.close()}>{t('Close', 'إغلاق')}</button>
        </header>
        <p>{t('Save or restore this site’s identity, layout and selections in your signed-in account. Saving does not publish a WordPress site.', 'احفظ أو استرجع هوية الموقع وتخطيطه واختياراته في حسابك المسجّل. الحفظ لا ينشر موقع ووردبريس.')}</p>
        <StudioDraftControls visible title={() => readIdentityDraft().name.trim() || 'WordPress site draft'} snapshot={snapshot} onRestore={restoreDraft} />
      </dialog>

      {/* The library dialog stays mounted so the command dock's Blocks entry
          can open it from any journey. It is closed until requested. */}
      <dialog ref={library} className={`${styles.contextPanel} ${styles.libraryPanel}`} aria-labelledby="wordpress-library-panel">
        <header>
          <h3 id="wordpress-library-panel">{t('WordPress library', 'مكتبة ووردبريس')}</h3>
          <button type="button" onClick={() => library.current?.close()}>{t('Close', 'إغلاق')}</button>
        </header>
        <WordPressLibraryGateway />
      </dialog>

      <div className={styles.statusStrip} data-studio-status-strip>
        <span className={styles.statusBrand}>KNOuX <b>STORE</b> <span aria-hidden="true">/</span> WordPress Studio</span>
        <span className={styles.statusItem} data-tone={registryTone}>
          <i aria-hidden="true" />
          {registryLabel}
        </span>
        <span className={styles.statusItem}>{themeCatalog.items.length} {t('themes', 'قالب')}</span>
        <span className={styles.statusItem}>{pluginCatalog.items.length} {t('plugins', 'إضافة')}</span>
      </div>

      <div className={styles.workspace}>
        {/* The reference dashboards all carry the ten journeys as a permanent
            rail. It is presentational navigation only: the modal remains the
            keyboard-first route, and the rail disappears before the journey
            grids need their width. */}
        <nav className={styles.workspaceRail} aria-label={t('Studio sections', 'أقسام الاستوديو')} data-studio-rail>
          <p className={styles.railBrand}>KNOuX <span>STUDIO</span></p>
          <ol className={styles.railList}>
            {JOURNEYS.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className={styles.railItem}
                  aria-pressed={entry.id === active}
                  onClick={() => changeJourney(entry.id)}
                >
                  <span className={styles.railCode}>{entry.code}</span>
                  <span className={styles.railLabel}>{t(entry.label, entry.ar)}</span>
                </button>
              </li>
            ))}
          </ol>
          <span className={styles.railFoot}>
            <i aria-hidden="true" data-tone={registryLive || registryEmpty ? 'ok' : 'off'} />
            {registryLive || registryEmpty ? t('Registry connected', 'السجل متصل') : t('Registry offline', 'السجل غير متصل')}
          </span>
        </nav>

        <div className={styles.body}>
        {active !== 'arrival' && <h2 ref={journeyHeading} tabIndex={-1} className={styles.heading}>{t(journey.label, journey.ar)}</h2>}
        {active === 'arrival' && (
          <section className={styles.section} aria-label={t('Document previews', 'معاينات المستند')}>
            {intent && <p className={styles.intent} role="status"><span>{t('Your words', 'وصفك')}</span> “{intent}”</p>}
            <WordPressCockpit
              themes={themeCatalog.items}
              plugins={pluginCatalog.items}
              themeCatalog={themeCatalog}
              pluginCatalog={pluginCatalog}
              selectedTheme={theme}
              selectedPlugin={plugin}
              selectedSlug={slug}
              pluginSlug={pluginSlug}
              kind={previewKind}
              onKindChange={setPreviewKind}
              onSelectTheme={selectTheme}
              onSelectPlugin={selectPlugin}
              t={t}
              primary={primary}
              onSwitch={setPrimary}
              onCustomize={() => changeJourney('composer')}
            />
          </section>
        )}

        {/* 02 Domain Intelligence — reference 83378: real search instrument on
            the live registrar boundary, honest states, selected-domain panel. */}
        {active === 'domain' && <DomainIntelligence />}

        {/* 04 Site Identity — reference 83382: live brand design tool with the
            canonical mark, honest draft state, request composition. */}
        {active === 'identity' && <SiteIdentity key={restoreVersion} />}

        {/* 08 Hosting & Infrastructure — reference 83379: orbital map with the
            canonical mark, honest provider states and the seven real services. */}
        {active === 'hosting' && <InfrastructureMap />}

        {/* 10 Operations Command Center — reference 83383: real service
            capabilities, honest readouts and a true session feed. */}
        {active === 'operations' && <OperationsCenter />}

        {/* 07 Visual Website Composer — reference 83375: a working block
            composer with palette, layers, live preview and inspector. */}
        {active === 'composer' && <VisualComposer key={restoreVersion} onPreview={() => changeJourney('canvas')} />}

        {/* 09 Build & Deployment — reference 83376: the real pipeline stages,
            honest checkpoints, no fabricated telemetry. */}
        {active === 'build' && <BuildPipeline />}

        {/* 05 Plugin Intelligence — capability search on live registry data
            with a compatibility readout built only from returned fields. */}
        {active === 'plugins' && <PluginIntelligence plugins={pluginCatalog.items} catalog={pluginCatalog} selectedItem={plugin} selectedSlug={pluginSlug} onSelect={selectPlugin} selectedPlugins={pluginSlugs} onPluginsChange={changePlugins} />}

        {/* 03 Theme Explorer — reference 83377: searchable library + selected
            theme stage with real registry facts and device-framed preview. */}
        {active === 'theme' && (
          <ThemeExplorer themes={themeCatalog.items} catalog={themeCatalog} selectedItem={theme} selectedSlug={slug} onSelect={selectTheme} />
        )}

        {/* 06 Live Responsive Canvas — reference 83381: device toggles, scale
            control, breakpoints and three framed viewports on one podium. */}
        {active === 'canvas' && (
          <LiveCanvas key={restoreVersion} themes={theme ? [theme, ...themeCatalog.items.filter((item) => item.slug !== theme.slug)] : []} selectedSlug={slug} onSelect={selectTheme} onEdit={() => changeJourney('composer')} />
        )}

        <a className={styles.request} href={`/contact?${requestParams.toString()}`}>{t('Compose a site request')} ↗</a>
        <a className={styles.browse} href="/wordpress/themes">{t('Search the full catalogue')} →</a>
        </div>

        <aside className={styles.studioAside} aria-label={t('Studio status', 'حالة الاستوديو')} data-studio-aside>
          <section className={styles.asideCard}>
            <header className={styles.asideHead}>
              <span className={styles.asideCode}>00</span>
              <h3>{t('Studio status', 'حالة الاستوديو')}</h3>
            </header>
            <dl className={styles.asideFacts}>
              <div><dt>{t('Themes loaded', 'القوالب المحمّلة')}</dt><dd>{themeCatalog.items.length}</dd></div>
              <div><dt>{t('Plugins loaded', 'الإضافات المحمّلة')}</dt><dd>{pluginCatalog.items.length}</dd></div>
              <div><dt>{t('Directory', 'الدليل')}</dt><dd>{registryLive ? t('Live', 'مباشر') : registryEmpty ? t('No matches', 'لا نتائج') : t('Unavailable', 'غير متاح')}</dd></div>
              <div><dt>{t('Selected theme', 'القالب المختار')}</dt><dd>{theme?.name ?? t('None', 'لا شيء')}</dd></div>
            </dl>
          </section>

          <section className={styles.asideCard}>
            <header className={styles.asideHead}>
              <span className={styles.asideCode}>01</span>
              <h3>{t('Next move', 'الخطوة التالية')}</h3>
            </header>
            <div className={styles.asideLinks}>
              <button type="button" onClick={() => changeJourney('theme')}>{t('Theme Explorer', 'مستكشف القوالب')} <span aria-hidden="true">→</span></button>
              <button type="button" onClick={() => changeJourney('plugins')}>{t('Plugin Intelligence', 'ذكاء الإضافات')} <span aria-hidden="true">→</span></button>
              <button type="button" onClick={() => changeJourney('composer')}>{t('Visual Composer', 'المحرر المرئي')} <span aria-hidden="true">→</span></button>
              <button type="button" onClick={() => changeJourney('build')}>{t('Build & Deployment', 'البناء والنشر')} <span aria-hidden="true">→</span></button>
            </div>
          </section>

          <section className={`${styles.asideCard} ${styles.asideOrbit}`} aria-hidden="true">
            <span className={styles.asideOrbitMark} />
            <span className={styles.asideOrbitRing} />
            <span className={styles.asideOrbitRing} data-ring="outer" />
            <small>KNOuX / WP</small>
          </section>
        </aside>
      </div>

      {/* Horizontal command dock — the reference's glass switcher. It mirrors
          six real destinations and is hidden below 900px, where the modal
          remains the small-screen journey switcher. */}
      <nav className={styles.dock} data-studio-dock aria-label={t('Studio destinations', 'وجهات الاستوديو')}>
        {DOCK_ORDER.map((id) => {
          if (id === 'blocks') {
            return (
              <button key="blocks" type="button" className={styles.dockItem} aria-haspopup="dialog"
                onClick={() => library.current?.showModal()}>
                <span className={styles.dockGlyph} aria-hidden="true">
                  <DockGlyph id="blocks" />
                </span>
                <span className={styles.dockLabel}>{t('Blocks', 'الكتل')}</span>
              </button>
            );
          }
          const entry = JOURNEY_BY_ID[id];
          const label = t(entry.label, entry.ar);
          return (
            <button key={id} type="button" className={styles.dockItem} aria-pressed={id === active} title={label}
              onClick={() => changeJourney(id)}>
              <span className={styles.dockGlyph} aria-hidden="true">
                <DockGlyph id={id} />
                <small className={styles.dockCode}>{entry.code}</small>
              </span>
              <span className={styles.dockLabel}>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer status bar — only observed state. The registry verdict is the
          same one the strip and aside read; counts come from the loaded
          catalogue; the WordPress version is reported as unobserved rather
          than filled with a number the app has never seen. */}
      <footer className={styles.studioFooter} data-studio-footer aria-label={t('Studio status', 'حالة الاستوديو')}>
        <span className={styles.footerItem} data-tone={registryTone}>
          <i aria-hidden="true" />
          <span className={styles.footerValue}>{registryLabel}</span>
        </span>
        <span className={styles.footerItem}>
          <span className={styles.footerKey}>{t('Themes loaded', 'القوالب المحمّلة')}</span>
          <span className={styles.footerValue}>{themeCatalog.items.length}</span>
        </span>
        <span className={styles.footerItem}>
          <span className={styles.footerKey}>{t('Plugins loaded', 'الإضافات المحمّلة')}</span>
          <span className={styles.footerValue}>{pluginCatalog.items.length}</span>
        </span>
        <span className={styles.footerItem}>
          <span className={styles.footerKey}>{t('Selected theme', 'القالب المختار')}</span>
          <span className={styles.footerValue}>{theme?.name ?? t('No theme selected', 'لا يوجد قالب مختار')}</span>
        </span>
        <span className={styles.footerItem}>
          <span className={styles.footerValue}>{t('WordPress version not reported', 'إصدار ووردبريس غير مُبلَّغ عنه')}</span>
        </span>
      </footer>
    </section>
  );
}
