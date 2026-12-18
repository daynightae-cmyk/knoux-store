'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { workspaceFacts } from '../dev/workspace-facts';
import { DEV_DESTINATIONS, isDestinationActive, armNavFocusTrap } from '../dev/DevWorkspaceShell';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { EdgeSmoke } from './EdgeSmoke';
import { BuildAtmosphere } from '../dev/BuildAtmosphere';
import { BuildSound } from '../dev/BuildSound';
import { cueAtmosphere } from '../dev/living-atmosphere';

/* The particle subject mounts client-only with the exact contract the legacy
   shell uses (DevWorkspaceShell:20), so /build keeps the canonical KNOuX mark
   behind its content instead of losing it with the legacy shell. */
const LivingMark = dynamic(() => import('../dev/BuildLivingMarkBackdrop').then((mod) => mod.BuildLivingMarkBackdrop), { ssr: false });
/* The real command palette and session-activity dialog the legacy shell mounts
   (DevWorkspaceShell:22/71-72). R3's footer «Commands» button used to dispatch
   `knoux:r3-commands`, which had zero listeners in src — a dead control. */
const CommandPalette = dynamic(() => import('../dev/WorkspaceUtilities').then((mod) => mod.WorkspaceCommandPalette), { ssr: false });
const SessionActivity = dynamic(() => import('../dev/WorkspaceUtilities').then((mod) => mod.WorkspaceActivity), { ssr: false });
const Registry = dynamic(() => import('../dev/ProductMachine').then((mod) => mod.ProductMachine), { ssr: false });
const Code = dynamic(() => import('../surfaces/CodeSurface').then((mod) => mod.CodeSurface), { ssr: false });

type R3View = 'build' | 'preview' | 'code' | 'registry';

const VIEW_LABELS: Record<R3View, readonly [string, string]> = {
  build: ['BUILD', 'بناء'],
  preview: ['PREVIEW', 'معاينة'],
  code: ['CODE', 'شفرة'],
  registry: ['REGISTRY', 'السجل'],
};

/** Header facts are real reads. No value is invented for an unread field. */
function Pill({ label, value, tone }: { label: string; value: string; tone?: 'ok' | 'dim' }) {
  return <span className="r3-pill" data-tone={tone ?? 'default'}><span className="r3-pill__k">{label}</span><span className="r3-pill__v">{value}</span></span>;
}

/**
 * The R3 shell is a fixed 100dvh grid: header 56 / body minmax(0,1fr) / footer 28.
 * Every child carries min-height:0 and min-width:0, so no descendant can force
 * the frame to grow; content has to be *distributed*, never hidden.
 *
 * It is mounted only on `/build`; the other Build routes keep their legacy shell.
 */
export function R3Shell({ children, projects = [], registryCount }: { children: ReactNode; projects?: readonly { id: string; slug: string; name: string }[]; registryCount?: number }) {
  const pathname = usePathname();
  const { state, dispatch, refresh } = useBuildWorkspace();
  const facts = workspaceFacts(state, { registryCount });
  const language = useSiteLanguage();
  const copy = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const surface = state.workspace.activeSurface;
  const view: R3View = surface === 'preview' || surface === 'code' ? surface : surface === 'data' ? 'registry' : 'build';
  const setView = (next: R3View) => {
    /* `/build` and `/build#workspace` are the two real destinations. Keep the
       URL in step with the surface so BuildEntry's history sync cannot restore
       a stale surface a frame later. */
    const url = new URL(window.location.href);
    url.hash = next === 'preview' ? 'workspace' : '';
    window.history.pushState(window.history.state, '', url);
    dispatch({ type: 'surface/active', surface: next === 'build' ? 'genesis' : next === 'registry' ? 'data' : next });
    window.dispatchEvent(new CustomEvent('knoux:r3-view', { detail: { view: next } }));
    requestAnimationFrame(() => dispatch({ type: 'surface/active', surface: next === 'build' ? 'genesis' : next === 'registry' ? 'data' : next }));
    if (next === 'preview') window.dispatchEvent(new HashChangeEvent('hashchange')); // Preview has the canonical #workspace compatibility route only.
  };
  const [navOpen, setNavOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  // VISUAL_R3 mobile drawer: trap focus, close on Escape and return focus to the
  // toggle — the same contract the legacy shell provides, so the R3 sidebar is a
  // real dialog while open instead of an untrapped panel.
  useEffect(() => {
    if (!navOpen) return;
    return armNavFocusTrap(sidebarRef.current, menuRef.current, () => setNavOpen(false));
  }, [navOpen]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [previewSync, setPreviewSync] = useState(false);

  useEffect(() => {
    const onSync = () => setPreviewSync((value) => !value);
    window.addEventListener('knoux:preview-sync-scroll', onSync);
    return () => window.removeEventListener('knoux:preview-sync-scroll', onSync);
  }, []);
  useEffect(() => {
    const onView = (event: Event) => {
      const detail = (event as CustomEvent<{ view?: R3View }>).detail;
      if (!detail?.view) return;
      dispatch({ type: 'surface/active', surface: detail.view === 'build' ? 'genesis' : detail.view === 'registry' ? 'data' : detail.view });
    };
    window.addEventListener('knoux:r3-view', onView);
    return () => window.removeEventListener('knoux:r3-view', onView);
  }, [dispatch]);

  /* Legacy shell contract (DevWorkspaceShell:175): Ctrl/⌘+K toggles the real
     WorkspaceCommandPalette. Wired here because R3 owns the shell on /build. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setNavOpen(false);
        setCommandsOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* VISUAL_R3 C5 — Sigil Warp. Only the content region changes: the header,
     sidebar, footer and smoke stay mounted. The content subtree is keyed by
     the active view so React mounts it fresh and the CSS `enter` keyframe runs
     (102%→100% + fade 160ms, one violet→gold beam in the reading direction).
     Reduced motion collapses to a 120ms fade (CSS). No ref reads during
     render and no setState inside an effect: the transition is driven by the
     key change + CSS only. */
  const displayed = children;
  const title = view === 'preview' || view === 'code' ? copy('Knoux Build Studio', 'استوديو بناء KNOuX') : copy('KNOuX Build OS', 'نظام KNOuX للبناء');
  const subtitle = state.intent ? copy('Intent compiled', 'تمت ترجمة النية') : copy('Project workspace', 'مساحة عمل المشاريع');
  const devServer = state.runtime.status === 'running';
  const notifications = state.activity.length;

  /** Reserved grid slots replace the old fixed floating buttons. */
  const openDocuments = () => window.dispatchEvent(new CustomEvent('knoux:document-hub', { detail: { open: true } }));
  const openGuide = () => window.dispatchEvent(new CustomEvent('knoux:sentinel-guide', { detail: { open: true } }));
  /* Owner R4 directive: a real activation gesture wakes the cosmic sky, exactly
     like the legacy shell (DevWorkspaceShell:169-173). cueAtmosphere coalesces
     wakes inside ACTIVATION_DURATION_MS, so repeated gestures never stack. */
  const openLauncher = () => { cueAtmosphere('wake'); setNavOpen(false); window.dispatchEvent(new CustomEvent('knoux:r3-launcher', { detail: { open: true } })); };

  return <div className="r3-shell" data-r3-view={view}>
    {/* OWNER DIRECTIVE (R4): the cosmic backdrop stays visible on /build.
        Layer order inside the isolated shell (all z-index:-1, painted in DOM
        order): shell background → sky canvas → particle mark → edge smoke →
        content. BuildAtmosphere keeps the legacy reduced-motion +
        suspend-when-hidden behavior; LivingMark is the canonical KNOuX particle
        subject the legacy stage carried (DevWorkspaceShell:314-315). */}
    <BuildAtmosphere reduced={state.preferences.motion === 'reduced'} />
    <LivingMark />
    <EdgeSmoke />
    <header className="r3-header" data-region="header">
      <div className="r3-header__identity">
        <span className="r3-mark" aria-hidden="true"><svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}><defs><linearGradient id="r3-mark-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--text-1)" /><stop offset="1" stopColor="var(--brand)" /></linearGradient></defs>{MARK_PATHS.map((path) => <path key={path.id} d={path.d} fill="url(#r3-mark-grad)" />)}</svg></span>
        <span className="r3-header__titles"><strong>{title}</strong><small>{subtitle}</small></span>
      </div>

      {/* The ONE source of Build surface tabs in the visible DOM (0.2 #1). */}
      <nav className="r3-views" aria-label="Build surfaces">
        {(['build', 'preview', 'code', 'registry'] as const).map((item) => <button key={item} type="button" aria-label={VIEW_LABELS[item][0]} aria-pressed={view === item} className={`r3-views__tab ${view === item ? 'is-active' : ''}`} onClick={() => setView(item)}>{VIEW_LABELS[item][0]}</button>)}
      </nav>

      <div className="r3-header__pills">
        <Pill label={copy('Project', 'المشروع')} value={state.project?.name ?? copy('UNREAD', 'غير مقروء')} tone={state.project ? 'ok' : 'dim'} />
        <Pill label={copy('Environment', 'البيئة')} value={state.adapter.environment.toUpperCase()} tone="ok" />
        <Pill label={copy('Branch', 'الفرع')} value={state.git?.branch ?? (state.git?.available === false ? 'NO .git' : copy('UNREAD', 'غير مقروء'))} tone={state.git?.branch ? 'ok' : 'dim'} />
      </div>

      <span className={`r3-devserver ${devServer ? 'is-on' : ''}`} role="status"><i aria-hidden="true" />{copy('Dev Server', 'خادم التطوير')} · {state.runtime.status.toUpperCase()}</span>

      <div className="r3-header__actions">
        {/* Decorative glyph + count are aria-hidden so the accessible name (the
            aria-label) is not a label-content-name-mismatch; the visible text is
            not required inside the name once it is hidden from AT. */}
        <button type="button" className="r3-icon" aria-label={copy('Search', 'بحث')} aria-expanded={searchOpen} onClick={() => setSearchOpen((v) => !v)}><span aria-hidden="true">⌕</span></button>
        <button type="button" className="r3-icon" aria-label={notifications ? copy(`♢ Notifications (${notifications}) · ${notifications}`, `♢ الإشعارات (${notifications}) · ${notifications}`) : copy('♢ Notifications', '♢ الإشعارات')} onClick={() => setActivityOpen(true)}><span aria-hidden="true">♢</span>{notifications > 0 ? <b className="r3-badge" aria-hidden="true">{notifications}</b> : null}</button>
        <span className="r3-avatar" aria-label={copy('Account', 'الحساب')}>K</span>
        {view === 'preview' ? <><button type="button" className="r3-icon" aria-label="INSPECT" onClick={() => window.dispatchEvent(new CustomEvent('knoux:preview-inspect'))}>⌖</button><button type="button" className="r3-icon" aria-label="SYNC SCROLL" aria-pressed={previewSync} onClick={() => window.dispatchEvent(new CustomEvent('knoux:preview-sync-scroll'))}>↕</button></> : null}
        <button ref={menuRef} type="button" className="r3-menu" aria-expanded={navOpen} aria-controls="r3-sidebar" aria-label={`MENU — ${copy('Open workspace navigation', 'فتح تنقل مساحة العمل')}`} onClick={() => setNavOpen((v) => !v)}>{copy('MENU', 'القائمة')}</button>
        <details className="r3-details" open={detailsOpen} onToggle={(e) => setDetailsOpen((e.currentTarget as HTMLDetailsElement).open)}>
          <summary>{copy('Details', 'تفاصيل')}</summary>
          <div className="r3-details__pop" role="group" aria-label={copy('Workspace details', 'تفاصيل مساحة العمل')}>
            <dl>
              <div><dt>{copy('Framework', 'الإطار التقني')}</dt><dd>{state.project?.framework ?? copy('UNDECLARED', 'غير معلن')}</dd></div>
              <div><dt>{copy('Head', 'آخر التزام')}</dt><dd>{state.git?.headSha?.slice(0, 10) ?? copy('UNREAD', 'غير مقروء')}</dd></div>
              <div><dt>{copy('Working tree', 'شجرة العمل')}</dt><dd>{state.git?.available ? (state.git.dirty ? `${state.git.files.length} CHANGED` : 'CLEAN') : copy('UNKNOWN', 'غير معروف')}</dd></div>
              <div><dt>{copy('Routing', 'التوجيه')}</dt><dd>{state.ai.routing?.status === 'resolved' ? `${state.ai.routing.providerId ?? '—'} / ${state.ai.routing.modelId ?? '—'}` : copy('UNAVAILABLE', 'غير متاح')}</dd></div>
              <div><dt>{copy('Config', 'الإعدادات')}</dt><dd>{`${state.environment.signals.filter((s) => s.present).length}/${state.environment.signals.length}`}</dd></div>
              <div><dt>{copy('Registry', 'السجل')}</dt><dd>{facts.registryCount ?? copy('UNREAD', 'غير مقروء')}</dd></div>
            </dl>
            <button type="button" onClick={() => void refresh()}>{copy('Refresh facts', 'تحديث الحقائق')}</button>
          </div>
        </details>
      </div>

      {searchOpen ? <div className="r3-pop r3-pop--search" role="search"><input autoFocus type="search" placeholder={copy('Search workspace', 'ابحث في مساحة العمل')} aria-label={copy('Search workspace', 'ابحث في مساحة العمل')} /><button type="button" onClick={() => setSearchOpen(false)} aria-label={copy('Close search', 'إغلاق البحث')}>×</button></div> : null}
    </header>

    <div className="r3-body">
      {navOpen ? <button type="button" className="r3-backdrop" aria-label={copy('Close navigation', 'إغلاق التنقل')} onClick={() => setNavOpen(false)} /> : null}
      <aside ref={sidebarRef} id="r3-sidebar" role={navOpen ? 'dialog' : undefined} aria-modal={navOpen ? true : undefined} className={`r3-sidebar ${navOpen ? 'is-open' : ''}`} data-region="sidebar" aria-label={copy('Workspace navigation', 'تنقل مساحة العمل')}>
        <div className="r3-sidebar__brand dev-sidebar__brand"><Link href="/"><span className="r3-sidebar__sigil" aria-hidden="true">◈</span><strong>KNOuX</strong><small>BUILD</small></Link>{state.status === 'loading' ? <span className="r3-sidebar__loading" role="status">{copy('Measuring…', 'جارٍ القياس…')}</span> : null}</div>
        <button type="button" className="r3-sidebar__new" onClick={openLauncher}>{copy('New build', 'بناء جديد')} <span aria-hidden="true">↗</span></button>
        <nav className="r3-sidebar__nav" aria-label={copy('Destinations', 'الوجهات')}>
          {DEV_DESTINATIONS.slice(0, 9).map((item, index) => <Link key={item.href} href={item.href} style={{ '--r3-index': index } as CSSProperties} className={`r3-nav-link dev-nav-link ${isDestinationActive(pathname, item.href) ? 'is-active' : ''}`} aria-current={isDestinationActive(pathname, item.href) ? 'page' : undefined} onClick={() => { setNavOpen(false); if (item.href === '/build') cueAtmosphere('wake'); }}><span className="r3-nav-link__code">{item.code}</span><span aria-hidden="true">{item.icon}</span>{copy(item.label, item.ar)}</Link>)}
          <details className="r3-nav-more"><summary>{copy('More destinations', 'وجهات أخرى')} +{DEV_DESTINATIONS.length - 9}</summary><div>{DEV_DESTINATIONS.slice(9).map((item) => <Link key={item.href} href={item.href} className="dev-nav-link" onClick={() => setNavOpen(false)}>{copy(item.label, item.ar)}</Link>)}</div></details>
        </nav>
        <div className="r3-sidebar__projects"><span className="r3-sidebar__caption">{copy('PROJECTS', 'المشاريع')}</span>{projects.length ? projects.map((project) => <Link key={project.id} href={`/build/apps?product=${project.slug}`}>{project.name}</Link>) : <span className="r3-sidebar__empty">{copy('No projects connected', 'لا توجد مشاريع متصلة')}</span>}</div>
        {/* Reserved lower sidebar corner: the old fixed FABs live here now. */}
        <div className="r3-sidebar__dock">
          {/* The glyph is decorative (aria-hidden); the accessible name carries
              the visible word so it is not a label-content-name-mismatch. */}
          <button type="button" onClick={openDocuments} aria-label={copy('Open the Documents hub', 'افتح مركز الوثائق')}>{copy('Documents', 'الوثائق')} <span aria-hidden="true">▤</span></button>
          <button type="button" onClick={openGuide} aria-label={copy('Sigil — Sentinel guide', 'الشعار — دليل Sentinel')}>{copy('Sigil', 'الشعار')} <span aria-hidden="true">◈</span></button>
        </div>
      </aside>
      <main id="main-content" tabIndex={-1} className="r3-main" data-region="content">
        <div className="r3-warp" data-warp="enter" key={view}>
          <span className="r3-warp__beam" aria-hidden="true" />
          {view === 'registry' ? <div className="dev-stage-surface"><h1 className="dev-surface-title">Product constellation</h1><Registry /></div> : view === 'code' ? <div className="preview-workspace"><header className="preview-workspace-heading"><div><span>BUILD / CHECKOUT</span><h1>Code Constellation</h1></div></header><Code /></div> : displayed}
        </div>
        {state.status === 'loading' ? <div className="r3-skeleton" role="status" aria-label={copy('Loading workspace panels', 'جارٍ تحميل لوحات مساحة العمل')} data-region="loading-skeleton"><i /><i /><i /></div> : null}
      </main>
    </div>

    <footer className="r3-footer" data-region="footer" aria-label={copy('Workspace status', 'حالة مساحة العمل')}>
      <span className="r3-footer__status"><i aria-hidden="true" />{facts.runtime} · {facts.verification}</span>
      <span className="r3-footer__facts dev-sidebar__facts">{facts.environment} · {facts.adapter} · {facts.deployment}{state.access === 'refused' ? ` · ${copy('Access refused: sign in to inspect', 'الوصول مرفوض: سجّل الدخول للفحص')}` : ''}</span>
      <div className="r3-footer__actions">
        {/* The old «Sound» button dispatched 'knoux:r3-sound', which had no
            listener anywhere in src — a dead control (owner R4 audit). The real
            BuildSound component (aria-label "Build sound", Web Audio, persisted
            mute) replaces it 1:1 in the same footer slot. */}
        <BuildSound />
        <button type="button" onClick={() => setActivityOpen(true)}>{copy('Activity', 'النشاط')} · {notifications}</button>
        <button type="button" onClick={() => { setNavOpen(false); setCommandsOpen(true); }}>{copy('Commands', 'الأوامر')}</button>
      </div>
    </footer>
    {commandsOpen ? <CommandPalette onClose={() => setCommandsOpen(false)} onLaunch={() => { setCommandsOpen(false); window.dispatchEvent(new CustomEvent('knoux:r3-launcher', { detail: { open: true } })); }} /> : null}
    {activityOpen ? <SessionActivity onClose={() => setActivityOpen(false)} /> : null}
  </div>;
}
