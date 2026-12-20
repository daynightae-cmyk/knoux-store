'use client';

/**
 * Project Hub — the BUILD surface of `/build`.
 *
 * The approved Project Hub reference supplies the composition, never product
 * facts. Projects, activity, integrations and deployment state below come from
 * the shared workspace adapter. Unknown values remain visibly unknown.
 */
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import styles from './build-dashboard.module.css';

export type DashboardTemplate = {
  slug: string;
  name: string;
  category: string;
  version: string;
  technologies: readonly string[];
  art: string | null;
};
export type DashboardStageState = 'complete' | 'active' | 'pending' | 'unavailable';
export type DashboardStage = { id: string; label: string; state: DashboardStageState; detail: string };
export type DashboardTone = 'ok' | 'warn' | 'bad' | 'none';
export type DashboardPlatform = { id: string; label: string; status: string; tone: DashboardTone; detail: string };
export type DashboardTarget = { id: string; label: string; ext: string; status: string; tone: DashboardTone; note: string; href?: string };
export type DashboardActivity = { id: string; at: string; message: string };
export type DashboardFacts = { project: string; branch: string; head: string; environment: string; runtime: string; provider: string; verification: string; deployment: string };
export type DashboardIntent = { label: string; prompt: string };
export type DashboardProject = { name: string; path: string; current: boolean };

type IconProps = { name: 'spark' | 'github' | 'grid' | 'box' | 'layers' | 'target' | 'plug' | 'pulse' | 'clock' | 'windows' | 'android' | 'web' | 'terminal' | 'create' | 'develop' | 'verify' | 'ship' | 'bot' | 'send' | 'folder' | 'search' | 'branch' };
const ICON_PATHS: Record<IconProps['name'], ReactNode> = {
  spark: <path d="M13 2 4 14h6l-1 8 9-12h-6z" />,
  github: <path d="M9 19c-4 1.5-4-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.3-.3 4.5-1.2 4.5-5A4 4 0 0 0 18 7.5 3.7 3.7 0 0 0 17.9 4S16.6 3.6 14 5.5a10.4 10.4 0 0 0-5 0C6.4 3.6 5.1 4 5.1 4A3.7 3.7 0 0 0 5 7.5 4 4 0 0 0 4 10.5c0 3.8 2.2 4.7 4.5 5-.6.6-.6 1.2-.5 2V21" />,
  grid: <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />,
  box: <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5" />,
  layers: <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5" />,
  target: <path d="M12 3v18M3 12h18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8" />,
  plug: <path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5" />,
  pulse: <path d="M3 12h4l2-6 3 12 2.5-6H21" />,
  clock: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2" />,
  windows: <path d="M3 5.5 10 4.5v7H3zM12 4.2 21 3v8.5h-9zM3 12.5h7v7L3 18.5zM12 12.5h9V21l-9-1.3z" />,
  android: <path d="M7 9h10v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM7 9a5 5 0 0 1 10 0M4 10v5M20 10v5M9 19v2M15 19v2M9.5 7.2v.01M14.5 7.2v.01" />,
  web: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3.6 9h16.8M3.6 15h16.8M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3" />,
  terminal: <path d="M4 6l5 6-5 6M12 18h8" />,
  create: <path d="M12 5v14M5 12h14" />,
  develop: <path d="M9 7 4 12l5 5M15 7l5 5-5 5" />,
  verify: <path d="m5 12 5 5L19 7" />,
  ship: <path d="M12 2c4 2.4 6 6.2 6 10l-3 3.5H9L6 12c0-3.8 2-7.6 6-10M9 15.5 7 21M15 15.5 17 21M12 11v.01" />,
  bot: <path d="M12 3v3M8 9h8a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3M9.5 13v.01M14.5 13v.01" />,
  send: <path d="M4 12 20 4l-7 16-2.5-6z" />,
  folder: <path d="M3 6h7l2 2h9v11H3zM3 6v13" />,
  search: <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 21 21" />,
  branch: <path d="M6 3v12M18 9v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 12c6 0 12-2 12-6" />,
};
function Icon({ name }: IconProps) { return <svg viewBox="0 0 24 24" aria-hidden="true">{ICON_PATHS[name]}</svg>; }
function KnouxMark({ className }: { className?: string }) {
  return <svg className={className} viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} aria-hidden="true"><defs><linearGradient id="knoux-hub-mark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--text-1)" /><stop offset="0.5" stopColor="var(--text-2)" /><stop offset="1" stopColor="var(--brand)" /></linearGradient></defs>{MARK_PATHS.map((path) => <path key={path.id} d={path.d} fill="url(#knoux-hub-mark)" />)}</svg>;
}
function relativeTime(iso: string, ar: boolean): string {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return ar ? 'الوقت غير معروف' : 'TIME UNKNOWN';
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  const unit = (value: number, suffix: string) => ar ? `منذ ${value}${suffix}` : `${value}${suffix} ago`;
  if (seconds < 60) return unit(seconds, ar ? ' ث' : 's');
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return unit(minutes, ar ? ' د' : 'm');
  const hours = Math.round(minutes / 60);
  if (hours < 24) return unit(hours, ar ? ' س' : 'h');
  return unit(Math.round(hours / 24), ar ? ' ي' : 'd');
}
function factIsReadable(value: string) { return !/UNREAD|UNKNOWN|WITHHELD|UNAVAILABLE|UNCONFIGURED|NOT |NO |PENDING/i.test(value); }

/** Display-only Arabic labels for the measured English state tokens. The raw
 *  value still drives readability and every state decision. */
const FACT_AR: Record<string, string> = {
  'PROJECT UNAVAILABLE': 'المشروع غير متاح',
  'PROJECT NOT READ': 'المشروع غير مقروء',
  'VERIFICATION NOT RUN': 'لم يُشغَّل التحقق',
  UNCONFIGURED: 'غير مُهيّأ',
  UNAVAILABLE: 'غير متاح',
  UNKNOWN: 'غير معروف',
  'NO RUNTIME REPORTED': 'لا تشغيل مُبلَّغ',
  'NOT RUN': 'لم يُشغَّل',
  'NO PROPOSAL YET': 'لا مقترح بعد',
  CONNECTED: 'متصل',
  'NOT CONNECTED': 'غير متصل',
  'NOT READ': 'غير مقروء',
  UNREAD: 'غير مقروء',
  RUNNING: 'يعمل',
  LOCAL: 'محلي',
  PRODUCTION: 'إنتاج',
  AVAILABLE: 'متاح',
  CONFIGURED: 'مُهيّأ',
  BLOCKED: 'محجوب',
  UNMEASURED: 'غير مقيس',
  'FRAMEWORK TARGET': 'هدف الإطار',
  'PROPOSAL READY': 'المقترح جاهز',
  'HISTORY NOT READ': 'السجل غير مقروء',
};
const STAGE_AR: Record<string, string> = {
  create: 'أنشئ مشروعًا',
  develop: 'طوّر وحسّن',
  verify: 'اختبر وتحقق',
  ship: 'ابنِ وانشر',
};

export type BuildDashboardProps = {
  templates: readonly DashboardTemplate[];
  journey: readonly DashboardStage[];
  platforms: readonly DashboardPlatform[];
  platformsNote: string;
  targets: readonly DashboardTarget[];
  activity: readonly DashboardActivity[];
  facts: DashboardFacts;
  intents: readonly DashboardIntent[];
  projects: readonly DashboardProject[];
  assistant: ReactNode;
  onOpenLauncher: () => void;
  onOpenProject: (path: string | null) => void;
  onQuickIntent: (text: string) => void;
  disabled: boolean;
};

type ProjectFilter = 'all' | 'current' | 'session';
/** §1.3: My Projects shows at most three rows; the rest live behind a real pager. */
const MAX_PAGE_SIZE = 3;
/** The registry strip shows four template tiles and five integration tiles. */
const MAX_LIBRARY_TILES = 4;
const MAX_INTEGRATION_TILES = 5;

/**
 * VISUAL_R3 C1: this grid never clips, never scrolls and never overlaps the
 * panel below it. The budget is measured geometrically: the hook compares the
 * real bottom edge of the last rendered child against the real bottom edge of
 * the container and drops one item at a time until everything genuinely fits.
 * The surrounding copy then reports the true number shown.
 */
function useFitBudget(ref: RefObject<HTMLElement | null>, max: number, content?: unknown) {
  const [fit, setFit] = useState(() => ({ max, content, budget: max }));
  const current = fit.max === max && Object.is(fit.content, content) ? fit : { max, content, budget: max };
  const budget = current.budget;
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setFit({ max, content, budget: max }));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, max, content]);
  useEffect(() => {
    const node = ref.current;
    if (!node || budget <= 1) return;
    const children = Array.from(node.children) as HTMLElement[];
    if (!children.length) return;
    const limit = node.getBoundingClientRect().bottom;
    const below = children.some((child) => child.getBoundingClientRect().bottom > limit + 1);
    if (below) setFit({ max, content, budget: budget - 1 });
  }, [ref, budget, content, max]);
  return budget;
}

export function BuildDashboard({ templates, journey, platforms, platformsNote, targets, activity, facts, intents, projects, assistant, onOpenLauncher, onOpenProject, onQuickIntent, disabled }: Readonly<BuildDashboardProps>) {
  const language = useSiteLanguage();
  const ar = language === 'ar';
  const copy = (en: string, arabic: string) => (ar ? arabic : en);
  const dir = ar ? 'rtl' : 'ltr';
  const arrow = ar ? '←' : '→';
  const factText = (value: string) => (ar ? FACT_AR[value] ?? value : value);

  const compactAssistant = true; // VISUAL_R3 §1.3: the Assistant is a drawer; a launcher stays in the rail at every width.
  const [assistantOpen, setAssistantOpen] = useState(false);
  const assistantLauncherRef = useRef<HTMLButtonElement>(null);
  const assistantDrawerRef = useRef<HTMLDivElement>(null);
  // Match server and hydration output; the body portal appears only after hydration.
  const portalReady = useSyncExternalStore(() => () => {}, () => true, () => false);
  useEffect(() => {
    if (!assistantOpen || !portalReady) return;
    const dialog = assistantDrawerRef.current;
    if (!dialog) return;
    const launcher = assistantLauncherRef.current;

    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const siblings: { element: HTMLElement; inert: boolean }[] = [];
    for (const element of Array.from(document.body.children)) {
      if (element instanceof HTMLElement && element !== dialog) {
        siblings.push({ element, inert: element.inert });
        element.inert = true;
      }
    }
    document.body.style.overflow = 'hidden';

    const controls = () => Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not(:disabled), textarea:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
    ));
    const onKey = (event: KeyboardEvent) => {
      if (!dialog.contains(document.activeElement)) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setAssistantOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = controls();
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        last?.focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === last) {
        first?.focus();
        event.preventDefault();
      }
    };
    document.addEventListener('keydown', onKey, true);
    controls()[0]?.focus();

    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = previousOverflow;
      for (const sibling of siblings) sibling.element.inert = sibling.inert;
      if (previous?.isConnected && previous !== document.body) previous.focus();
      else launcher?.focus();
    };
  }, [assistantOpen, portalReady]);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const [page, setPage] = useState(1);
  const [bottomTab, setBottomTab] = useState(0);
  const [railTab, setRailTab] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const libraryRef = useRef<HTMLDivElement>(null);
  const integrationRef = useRef<HTMLDivElement>(null);
  const activityPanelRef = useRef<HTMLElement>(null);
  const libraryTiles = useFitBudget(libraryRef, MAX_LIBRARY_TILES, templates.length);
  const integrationTiles = useFitBudget(integrationRef, MAX_INTEGRATION_TILES, platforms.length);
  const activityBudget = useFitBudget(activityPanelRef, 5, activity.length);
  const visibleActivity = activity.slice(0, activityBudget);
  const filteredProjects = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return projects.filter((project) => {
      if (filter === 'current' && !project.current) return false;
      if (filter === 'session' && project.current) return false;
      return !needle || `${project.name} ${project.path}`.toLocaleLowerCase().includes(needle);
    });
  }, [filter, projects, query]);
  const pageSize = useFitBudget(listRef, MAX_PAGE_SIZE, `${filter}:${query}:${filteredProjects.length}`);
  const pageCount = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleProjects = filteredProjects.slice((safePage - 1) * pageSize, safePage * pageSize);
  const factValues = [facts.project, facts.branch, facts.runtime, facts.verification, facts.provider, facts.deployment];
  const readableFacts = factValues.filter(factIsReadable).length;
  const readablePercent = Math.round((readableFacts / factValues.length) * 100);
  const currentCount = projects.filter((project) => project.current).length;
  const chooseFilter = (next: ProjectFilter) => { setFilter(next); setPage(1); };
  const platformStatus = (status: string) => (ar ? FACT_AR[status] ?? status : status);

  return <div className={styles.dash} dir={dir} data-region="project-hub">
    <div className={styles.main} data-region="hub-main">
      <section className={`${styles.panel} ${styles.hubHero}`} data-region="hub-hero" aria-labelledby="project-hub-title">
        <div className={styles.hubHeroCopy}>
          <span className={styles.hubHeroOrb}><KnouxMark className={styles.hubHeroMark} /></span>
          <div>
            <h1 id="project-hub-title">{copy('Project Hub', 'مركز المشاريع')}</h1>
            <p>{copy('Manage real projects, inspect their measured state and continue in Build Studio.', 'أدِر مشاريعك الحقيقية، افحص حالتها المقيسة، وأكمل العمل في استوديو البناء.')}</p>
          </div>
        </div>
        <span className={styles.hubHeroSignature}>{copy('Build. Verify. Ship.', 'ابنِ. تحقّق. أطلِق.')}</span>
      </section>

      <section className={styles.metricGrid} aria-label={copy('Workspace summary', 'ملخص مساحة العمل')}>
        <article className={styles.metric}><span className={styles.metricIcon}><Icon name="folder" /></span><div><small>{copy('Known Projects', 'المشاريع المعروفة')}</small><strong>{projects.length}</strong><span>{copy(`${currentCount} current · ${projects.length - currentCount} session`, `${currentCount} حالي · ${projects.length - currentCount} جلسة`)}</span></div></article>
        <article className={styles.metric}><span className={styles.metricIcon}><Icon name="box" /></span><div><small>{copy('Current Project', 'المشروع الحالي')}</small><strong>{currentCount}</strong><span title={facts.project}>{factText(facts.project)}</span></div></article>
        <article className={styles.metric}><span className={styles.metricIcon}><Icon name="pulse" /></span><div><small>{copy('Runtime', 'التشغيل')}</small><strong className={styles.metricFact}>{factText(facts.runtime)}</strong><span>{factText(facts.environment)}</span></div></article>
        <article className={styles.metric}><span className={styles.metricIcon}><Icon name="clock" /></span><div><small>{copy('Recent Activity', 'آخر نشاط')}</small><strong className={styles.metricFact}>{activity[0] ? relativeTime(activity[0].at, ar) : copy('NONE', 'لا يوجد')}</strong><span>{copy(`${activity.length} recorded events`, `${activity.length} حدثًا مسجلًا`)}</span></div></article>
      </section>

      <section className={`${styles.panel} ${styles.hubQuick}`} data-region="hub-quick" aria-labelledby="hub-quick-title">
        <div className={styles.panelHead}><div className={styles.panelTitle}><span className={styles.panelIcon}><Icon name="spark" /></span><h2 id="hub-quick-title">{copy('Quick Actions', 'إجراءات سريعة')}</h2></div><Link className={styles.moreLink} href="/build/apps">{copy(`View all actions ${arrow}`, `كل الإجراءات ${arrow}`)}</Link></div>
        <div className={styles.quickRow}>
          <button type="button" className={`${styles.quick} ${styles.quickPrimary}`} data-primary-cta onClick={onOpenLauncher} disabled={disabled}><span className={styles.quickIcon}><Icon name="create" /></span><span className={styles.quickText}>{copy('Create New Project', 'مشروع جديد')}<small>{copy('Project launcher', 'مشغّل المشاريع')}</small></span></button>
          <button type="button" className={styles.quick} onClick={onOpenLauncher} disabled={disabled}><span className={styles.quickIcon}><Icon name="github" /></span><span className={styles.quickText}>{copy('Import from GitHub', 'استيراد من GitHub')}<small>{copy('Existing project flow', 'مسار مشروع قائم')}</small></span></button>
          <Link className={styles.quick} href="/build/market/catalog"><span className={styles.quickIcon}><Icon name="grid" /></span><span className={styles.quickText}>{copy('Browse Templates', 'تصفّح القوالب')}<small>{copy(`${templates.length} first-party`, `${templates.length} من الطرف الأول`)}</small></span></Link>
          <Link className={styles.quick} href="/build/market"><span className={styles.quickIcon}><Icon name="box" /></span><span className={styles.quickText}>{copy('Open Marketplace', 'افتح السوق')}<small>{copy('Registry and agents', 'السجل والوكلاء')}</small></span></Link>
        </div>
      </section>

      <section className={`${styles.panel} ${styles.projectsPanel}`} data-region="hub-projects" aria-labelledby="my-projects-title">
        <div className={styles.projectsHead}>
          <div className={styles.panelTitle}><span className={styles.panelIcon}><Icon name="folder" /></span><h2 id="my-projects-title">{copy('My Projects', 'مشاريعي')}</h2></div>
          <label className={styles.projectSearch}><span className="visually-hidden">{copy('Search known projects', 'ابحث في المشاريع المعروفة')}</span><Icon name="search" /><input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder={copy('Search projects…', 'ابحث في المشاريع…')} /></label>
          <div className={styles.projectFilters} role="group" aria-label={copy('Project filters', 'مرشحات المشاريع')}>
            <button type="button" aria-pressed={filter === 'all'} onClick={() => chooseFilter('all')}>{copy(`All (${projects.length})`, `الكل (${projects.length})`)}</button>
            <button type="button" aria-pressed={filter === 'current'} onClick={() => chooseFilter('current')}>{copy(`Current (${currentCount})`, `الحالي (${currentCount})`)}</button>
            <button type="button" aria-pressed={filter === 'session'} onClick={() => chooseFilter('session')}>{copy(`Session (${projects.length - currentCount})`, `الجلسة (${projects.length - currentCount})`)}</button>
          </div>
        </div>
        <div className={styles.projectList} ref={listRef}>
          {visibleProjects.map((project) => <article className={styles.projectRow} key={`${project.path || 'native'}-${project.name}`}>
            <span className={styles.projectGlyph}><Icon name="box" /></span>
            <span className={styles.projectIdentity}><strong dir="auto">{project.name}</strong><small dir="auto">{project.path || copy('Current adapter checkout', 'نسخة المحوّل الحالية')}</small></span>
            <span className={styles.projectState} data-current={project.current || undefined}>{project.current ? copy('CURRENT', 'حالي') : copy('SESSION', 'جلسة')}</span>
            <span className={styles.projectBranch}><Icon name="branch" />{project.current ? facts.branch : copy('NOT READ', 'غير مقروء')}</span>
            <button type="button" className={styles.projectOpen} onClick={() => onOpenProject(project.current ? null : project.path)}>{copy('Open', 'افتح')} <span aria-hidden="true">{arrow}</span></button>
          </article>)}
          {!visibleProjects.length ? <div className={styles.hubEmpty}><KnouxMark className={styles.hubEmptyMark} /><strong>{projects.length ? copy('No projects match this view', 'لا مشاريع تطابق هذا العرض') : copy('No readable projects yet', 'لا مشاريع مقروءة بعد')}</strong><p>{projects.length ? copy('Clear the search or choose another real project filter.', 'امسح البحث أو اختر مرشحًا حقيقيًا آخر.') : copy('Create or import a project. Reference projects are never inserted into this list.', 'أنشئ مشروعًا أو استورده. مشاريع المرجع لا تُدرج أبدًا في هذه القائمة.')}</p>{projects.length ? <button type="button" onClick={() => { setQuery(''); chooseFilter('all'); }}>{copy('Clear filters', 'مسح المرشحات')}</button> : <button type="button" onClick={onOpenLauncher} disabled={disabled}>{copy('Create or import', 'أنشئ أو استورد')}</button>}</div> : null}
        </div>
        <div className={styles.projectFooter}><span>{copy(`Showing ${visibleProjects.length} of ${filteredProjects.length} matching projects`, `عرض ${visibleProjects.length} من ${filteredProjects.length} مشروعًا مطابقًا`)}</span>{pageCount > 1 ? <nav aria-label={copy('Project pages', 'صفحات المشاريع')}><button type="button" disabled={safePage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label={copy('Previous project page', 'صفحة المشاريع السابقة')}>←</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button type="button" key={number} aria-current={safePage === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button>)}<button type="button" disabled={safePage === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} aria-label={copy('Next project page', 'صفحة المشاريع التالية')}>→</button></nav> : <span className={styles.projectFooterBranch}><Icon name="branch" />{facts.branch}</span>}</div>
      </section>

      <div className={styles.hubBottom} data-region="hub-bottom">
        <div className={styles.hubTabs} role="tablist" aria-label={copy('Registry panels', 'لوحات السجل')}>
          {[copy('Templates', 'القوالب'), copy('Plugins', 'الإضافات'), copy('Deployment', 'النشر')].map((label, index) => <button key={label} type="button" role="tab" aria-selected={bottomTab === index} onClick={() => setBottomTab(index)}>{label}</button>)}
        </div>
        <section className={`${styles.panel} ${styles.hubLibrary}`} data-hub-active={bottomTab === 0 || undefined} aria-labelledby="hub-templates-title">
          <div className={styles.panelHead}><div className={styles.panelTitle}><span className={styles.panelIcon}><Icon name="layers" /></span><div><h2 id="hub-templates-title">{copy('Templates Library', 'مكتبة القوالب')}</h2><span className={styles.panelSub}>{copy('First-party registry', 'سجل الطرف الأول')}</span></div></div><Link className={styles.moreLink} href="/build/market/catalog">{copy(`View all ${arrow}`, `عرض الكل ${arrow}`)}</Link></div>
          {templates.length ? <div className={styles.libraryGrid} ref={libraryRef}>{templates.slice(0, libraryTiles).map((template) => <Link key={template.slug} className={styles.libraryItem} href={`/build/market/templates/${template.slug}`} title={`${template.name} · ${template.category}`}><span className={styles.libraryArt}>{template.art ? <Image src={template.art} alt="" width={240} height={240} sizes="72px" /> : <Icon name="layers" />}</span><span className={styles.libraryCopy}><strong dir="auto">{template.name}</strong></span></Link>)}</div> : <p className={styles.emptyNote}>{copy('The registry returned no templates for this render.', 'لم يُعِد السجل أي قوالب لهذا العرض.')}</p>}
        </section>
        <section className={`${styles.panel} ${styles.hubIntegrations}`} data-hub-active={bottomTab === 1 || undefined} aria-labelledby="hub-integrations-title" title={platformsNote || undefined}>
          <div className={styles.panelHead}><div className={styles.panelTitle}><span className={styles.panelIcon}><Icon name="plug" /></span><div><h2 id="hub-integrations-title">{copy('Plugins & Integrations', 'الإضافات والتكاملات')}</h2><span className={styles.panelSub}>{copy('Measured connection state', 'حالة الاتصال المقيسة')}</span></div></div><Link className={styles.moreLink} href="/build/settings">{copy(`View all ${arrow}`, `عرض الكل ${arrow}`)}</Link></div>
          {platforms.length ? <div className={styles.integrationGrid} ref={integrationRef}>{platforms.slice(0, integrationTiles).map((platform) => <Link key={platform.id} href="/build/settings" className={styles.integrationItem} title={`${platform.label}: ${platform.status} · ${platform.detail}`}><span className={styles.integrationMark} aria-hidden="true">{platform.label.slice(0, 2).toUpperCase()}</span><strong dir="auto">{platform.label}</strong><small data-tone={platform.tone}>{platformStatus(platform.status)}</small></Link>)}</div> : <p className={styles.emptyNote}>{copy('No integration inventory is readable on this deployment.', 'لا جرد تكاملات مقروء على هذا النشر.')}</p>}
        </section>
        <section className={`${styles.panel} ${styles.hubDeployment}`} data-hub-active={bottomTab === 2 || undefined} aria-labelledby="hub-deployment-title">
          <div className={styles.panelHead}><div className={styles.panelTitle}><span className={styles.panelIcon}><Icon name="ship" /></span><div><h2 id="hub-deployment-title">{copy('Deployment Status', 'حالة النشر')}</h2><span className={styles.panelSub}>{copy('Adapter-backed facts', 'حقائق من المحوّل')}</span></div></div><Link className={styles.moreLink} href="/build/deployments">{copy(`View all ${arrow}`, `عرض الكل ${arrow}`)}</Link></div>
          <div className={styles.deploymentFace}><span className={styles.deploymentMark}><Icon name={factIsReadable(facts.deployment) ? 'verify' : 'pulse'} /></span><div><strong>{factText(facts.deployment)}</strong><span>{copy('Deployment adapter', 'محوّل النشر')}</span></div></div>
          <dl className={styles.deploymentFacts}><div><dt>{copy('Verification', 'التحقق')}</dt><dd>{factText(facts.verification)}</dd></div><div><dt>{copy('Head', 'آخر التزام')}</dt><dd>{facts.head}</dd></div></dl>
          <div className={styles.targetMini}>{targets.map((target) => <span key={target.id} title={target.note} data-tone={target.tone}><strong>{target.label}</strong><small>{platformStatus(target.status)}</small></span>)}</div>
        </section>
      </div>
    </div>

    <aside className={styles.rail} data-region="hub-rail">
      <div className={styles.railTabs} role="tablist" aria-label={copy('Rail panels', 'لوحات الشريط الجانبي')}>
        {[copy('Overview', 'نظرة عامة'), copy('Activity', 'النشاط'), copy('Assistant', 'المساعد')].map((label, index) => <button key={label} type="button" role="tab" aria-selected={railTab === index} onClick={() => setRailTab(index)}>{label}</button>)}
      </div>
      <section className={`${styles.panel} ${styles.overviewPanel}`} data-rail-active={railTab === 0 || undefined} aria-labelledby="project-overview-title">
        <div className={styles.panelHead}><div className={styles.panelTitle}><span className={styles.panelIcon}><Icon name="pulse" /></span><h2 id="project-overview-title">{copy('Project Overview', 'نظرة عامة على المشروع')}</h2></div><span className={styles.moreLink}>{copy('CURRENT READ', 'قراءة حالية')}</span></div>
        <div className={styles.overviewBody}>
          <div className={styles.factRing} style={{ '--facts-read': `${readablePercent}%` } as CSSProperties}><div><strong>{readablePercent}%</strong><span>{copy('FACTS READ', 'حقائق مقروءة')}</span></div></div>
          <dl className={styles.overviewFacts}>
            <div><dt>{copy('Project', 'المشروع')}</dt><dd dir="auto">{factText(facts.project)}</dd></div>
            <div><dt>{copy('Runtime', 'التشغيل')}</dt><dd>{factText(facts.runtime)}</dd></div>
            <div><dt>{copy('Verification', 'التحقق')}</dt><dd>{factText(facts.verification)}</dd></div>
            <div><dt>{copy('Deployment', 'النشر')}</dt><dd>{factText(facts.deployment)}</dd></div>
          </dl>
        </div>
        <p className={styles.overviewNote}>{copy(`${readableFacts} of ${factValues.length} workspace facts are readable. This is not a project-health or success score.`, `${readableFacts} من ${factValues.length} حقائق لمساحة العمل مقروءة. هذه ليست درجة صحة أو نجاح للمشروع.`)}</p>
        <ol className={styles.journeyCompact} aria-label={copy('Build journey', 'رحلة البناء')}>
          {journey.map((stage) => <li key={stage.id} data-state={stage.state}><span><Icon name={stage.id === 'create' ? 'create' : stage.id === 'develop' ? 'develop' : stage.id === 'verify' ? 'verify' : 'ship'} /></span><div><strong>{ar ? STAGE_AR[stage.id] ?? stage.label : stage.label}</strong><small>{factText(stage.detail)}</small></div></li>)}
        </ol>
      </section>

      <section ref={activityPanelRef} className={styles.panel} data-rail-active={railTab === 1 || undefined} aria-labelledby="dash-activity">
        <div className={styles.railPanelTitle}><h2 id="dash-activity"><Icon name="clock" /> {copy('Recent Activity', 'آخر نشاط')}</h2><span className={styles.moreLink}>{visibleActivity.length < activity.length ? copy(`${visibleActivity.length} OF ${activity.length} EVENTS`, `${visibleActivity.length} من ${activity.length} أحداث`) : copy(`${activity.length} EVENTS`, `${activity.length} أحداث`)}</span></div>
        {activity.length ? <ul className={styles.activityList}>{visibleActivity.map((entry) => <li key={entry.id} className={styles.activityItem}><span className={styles.activityDot}><Icon name="pulse" /></span><span className={styles.activityBody}><span className={styles.activityMessage} dir="auto">{entry.message}</span><span className={styles.activityTime}>{relativeTime(entry.at, ar)}</span></span></li>)}</ul> : <p className={styles.emptyNote}>{copy('No activity has been recorded in this session. Events appear only after a real workspace read, route or request.', 'لم يُسجَّل نشاط في هذه الجلسة. تظهر الأحداث فقط بعد قراءة حقيقية لمساحة العمل أو مسار أو طلب.')}</p>}
      </section>

      {compactAssistant ? <section className={styles.panel} data-region="hub-assistant-launcher" data-rail-active={railTab === 2 || undefined}>
        <button ref={assistantLauncherRef} type="button" className={styles.assistantLaunch} aria-controls={assistantOpen ? 'knoux-assistant-drawer' : undefined} aria-expanded={assistantOpen} onClick={() => setAssistantOpen(true)}>
          <span className={styles.assistantOrb}><Icon name="bot" /></span>
          <span className={styles.assistantLaunchText}><strong>KNOuX Assistant</strong><small>{copy('Shared canonical planner · from idea to a build plan', 'المخطط المشترك المعتمد · من الفكرة إلى خطة بناء')}</small></span>
          <span className={styles.assistantLaunchCta}><span>{copy('Open assistant', 'افتح المساعد')}</span><span className={styles.assistantLaunchArrow} aria-hidden="true">{arrow}</span></span>
        </button>
      </section> : null}
      {compactAssistant && assistantOpen && portalReady ? createPortal(
        <div ref={assistantDrawerRef} id="knoux-assistant-drawer" className={styles.assistantDrawer} role="dialog" aria-modal="true" aria-labelledby="knoux-assistant-dialog-title" tabIndex={-1} dir={dir}>
          <div className={styles.assistantDrawerBody}>
            <div className={styles.assistantDrawerHead}>
              <strong id="knoux-assistant-dialog-title">KNOuX Assistant</strong>
              <button type="button" onClick={() => setAssistantOpen(false)} aria-label={copy('Close assistant', 'إغلاق المساعد')}>×</button>
            </div>
            <div className={styles.chips} role="group" aria-label={copy('Suggested intents', 'نوايا مقترحة')}>
              {intents.map((intent) => <button key={intent.label} type="button" className={styles.chip} disabled={disabled} onClick={() => onQuickIntent(intent.prompt)}>{intent.label}</button>)}
            </div>
            {assistant}
          </div>
        </div>,
        document.body,
        'knoux-assistant-drawer',
      ) : null}
    </aside>
  </div>;
}
