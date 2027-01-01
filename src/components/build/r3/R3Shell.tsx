'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { workspaceFacts } from '../dev/workspace-facts';
import { DEV_DESTINATIONS, DEV_NAV_GROUPS, isDestinationActive, armNavFocusTrap } from '../dev/DevWorkspaceShell';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { EdgeSmoke } from './EdgeSmoke';
import { LivingSigil } from '../dev/LivingSigil';
import { BuildAtmosphere } from '../dev/BuildAtmosphere';
import { BuildSound } from '../dev/BuildSound';
import { BuildBootSequence } from '../dev/BuildBootSequence';
import { BuildRouteTransition } from '../dev/BuildRouteTransition';
import { SentinelCompanion } from './SentinelCompanion';
import { MascotRuntime } from '@/components/mascot/MascotRuntime';
import { cueAtmosphere } from '../dev/living-atmosphere';
import { OPEN_EVENT } from '@/components/CommandPalette';

/* The particle subject mounts client-only with the exact contract the legacy
   shell uses (DevWorkspaceShell:20), so /build keeps the canonical KNOuX mark
   behind its content instead of losing it with the legacy shell. */
const LivingMark = dynamic(() => import('../dev/BuildLivingMarkBackdrop').then((mod) => mod.BuildLivingMarkBackdrop), { ssr: false });
const WorkspacePalette = dynamic(() => import('../dev/WorkspaceUtilities').then((mod) => mod.WorkspaceCommandPalette));
const WorkspaceActivity = dynamic(() => import('../dev/WorkspaceUtilities').then((mod) => mod.WorkspaceActivity));
const ProjectLauncher = dynamic(() => import('../dev/ProjectLauncher').then((mod) => mod.ProjectLauncher));
/* The engineering sky is WebGL: it mounts only on /build/engineering, exactly
   as the legacy shell did, so every other route never pays for it. */
const EngineeringSky = dynamic(() => import('../dev/EngineeringSky').then((mod) => mod.EngineeringSky), { ssr: false });

type R3View = 'build' | 'preview' | 'code' | 'registry';

const VIEW_LABELS: Record<R3View, readonly [string, string]> = {
  build: ['BUILD', 'بناء'],
  preview: ['PREVIEW', 'معاينة'],
  code: ['CODE', 'شفرة'],
  registry: ['REGISTRY', 'السجل'],
};

/**
 * Content reading direction, per real route.
 *
 * The shell chrome (header, sidebar, footer) is Arabic RTL. The content region
 * follows the language the page is actually written in: the Project Hub
 * (/build), /build/hub and the agent surfaces are Arabic RTL; every other
 * Build destination is authored in English and is laid out LTR so English
 * sentences, punctuation and LTR fields are not reordered by bidi.
 */
function contentDirection(pathname: string): 'ltr' | 'rtl' {
  if (pathname === '/build' || pathname === '/build/hub') return 'rtl';
  if (pathname === '/build/agents' || pathname.startsWith('/build/agents/')) return 'rtl';
  return 'ltr';
}

/** Header facts are real reads. No value is invented for an unread field. */
function Pill({ label, value, tone }: { label: string; value: string; tone?: 'ok' | 'dim' }) {
  return <span className="r3-pill" data-tone={tone ?? 'default'}><span className="r3-pill__k">{label}</span><span className="r3-pill__v" title={value}>{value}</span></span>;
}

/**
 * The R3 shell is a fixed 100dvh grid: header 56 / body minmax(0,1fr) / footer 28.
 * Every child carries min-height:0 and min-width:0, so no descendant can force
 * the frame to grow; content has to be *distributed*, never hidden.
 *
 * `src/app/build/layout.tsx` mounts it for every Build route: `/build` keeps
 * the fixed one-viewport hub stage (`data-scroll="stage"`) while the other
 * destinations scroll inside the content region (`data-scroll="page"`).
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
    /* Keep the URL hash in step with the surface. BuildEntry re-derives the
       surface from the hash whenever the keyed content region remounts (the
       Sigil Warp key includes the view), so CODE and REGISTRY need their own
       hashes: an empty hash meant "composer", and a switch to CODE/REGISTRY
       was immediately reset to BUILD by that remount. */
    const url = new URL(window.location.href);
    url.hash = next === 'preview' ? 'workspace' : next === 'code' ? 'code' : next === 'registry' ? 'registry' : '';
    window.history.pushState(window.history.state, '', url);
    /* Do not synthesise a `hashchange` here. BuildEntry listens for that event
       and derives the surface from the URL; firing it from inside the click
       queued a second reducer update that could land after this one and put
       the visitor back on BUILD when leaving `#workspace` for REGISTRY. The
       URL is already in step, and real browser history still fires its own
       popstate/hashchange listener. */
    dispatch({ type: 'surface/active', surface: next === 'build' ? 'genesis' : next === 'registry' ? 'data' : next });
  };
  const [navOpen, setNavOpen] = useState(false);
  const [utility, setUtility] = useState<'palette' | 'activity' | null>(null);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [bootNonce, setBootNonce] = useState(0);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  // VISUAL_R3 mobile drawer: trap focus, close on Escape and return focus to the
  // toggle — the same contract the legacy shell provides, so the R3 sidebar is a
  // real dialog while open instead of an untrapped panel.
  useEffect(() => {
    if (!navOpen) return;
    return armNavFocusTrap(sidebarRef.current, menuRef.current, () => setNavOpen(false));
  }, [navOpen]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      setNavOpen(false);
      setUtility((current) => current === 'palette' ? null : 'palette');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  /* VISUAL_R3 C5 — Sigil Warp. Only the content region changes: the header,
     sidebar, footer and smoke stay mounted. The content subtree is keyed by
     the active view so React mounts it fresh and the CSS `enter` keyframe runs
     (102%→100% + fade 160ms, one violet→gold beam in the reading direction).
     Reduced motion collapses to a 120ms fade (CSS). No ref reads during
     render and no setState inside an effect: the transition is driven by the
     key change + CSS only. */
  const displayed = children;
  /* One title contract, derived from the destination registry and the real
     pathname. The header never invents a page name a route does not own. */
  const hub = pathname === '/build';
  const current = DEV_DESTINATIONS.find((item) => isDestinationActive(pathname, item.href));
  const surfaceView: Record<R3View, readonly [string, string]> = {
    build: ['Project Hub', 'مركز المشاريع'],
    preview: ['Knoux Build Studio', 'استوديو بناء KNOuX'],
    code: ['Code Workspace', 'مساحة الشفرة'],
    registry: ['Registry', 'السجل'],
  };
  const title = hub ? copy(surfaceView[view][0], surfaceView[view][1]) : current ? copy(current.label, current.ar) : copy('KNOuX Build OS', 'نظام KNOuX للبناء');
  const subtitle = hub
    ? view === 'build'
      ? copy('Getting Started · KNOuX Build OS', 'البداية · نظام KNOuX للبناء')
      : copy(`${surfaceView[view][0]} · KNOuX Build OS`, `${surfaceView[view][1]} · نظام KNOuX للبناء`)
    : current ? copy(current.ar, current.label) : state.intent ? copy('Intent compiled', 'تمت ترجمة النية') : copy('Project workspace', 'مساحة عمل المشاريع');
  const surfaceLabel = current ? copy(current.label, current.ar) : copy('Workspace', 'مساحة العمل');
  const devServer = state.runtime.status === 'running';
  const notifications = state.activity.length;
  /** Reserved grid slots replace the old fixed floating buttons. */
  const openDocuments = () => window.dispatchEvent(new CustomEvent('knoux:document-hub', { detail: { open: true } }));
  const openGuide = () => window.dispatchEvent(new CustomEvent('knoux:sentinel-guide', { detail: { open: true } }));
  /* Owner R4 directive: a real activation gesture wakes the cosmic sky, exactly
     like the legacy shell (DevWorkspaceShell:169-173). cueAtmosphere coalesces
     wakes inside ACTIVATION_DURATION_MS, so repeated gestures never stack. */
  const openLauncher = () => { cueAtmosphere('wake'); setNavOpen(false); setLauncherOpen(true); };

  const menuLabel = copy('MENU', 'القائمة');
  const menuAriaLabel = `${menuLabel} — ${copy('Open workspace navigation', 'فتح تنقل مساحة العمل')}`;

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
    <BuildBootSequence key={bootNonce} replay={bootNonce > 0} />
    {/* Stays mounted on every route: it is the one pending-navigation
        feedback, driven by real Build link intent and the committed pathname. */}
    <BuildRouteTransition label={surfaceLabel} code={current?.code} />
    {/* The one Living Sentinel dock for every Build surface. It reads the real
        workspace state and never invents a state or a caption. */}
    <MascotRuntime />
    {pathname === '/build/engineering' ? <EngineeringSky reducedMotion={state.preferences.motion === 'reduced'} /> : null}
    <header className="r3-header" data-region="header">
      <div className="r3-header__identity">
        <span className="r3-mark" aria-hidden="true"><svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}><defs><linearGradient id="r3-mark-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--text-1)" /><stop offset="1" stopColor="var(--brand)" /></linearGradient></defs>{MARK_PATHS.map((path) => <path key={path.id} d={path.d} fill="url(#r3-mark-grad)" />)}</svg></span>
        {/* A compact title label, not a heading: every Build destination owns
            its single page h1 inside the content region (the route rendering
            contract counts exactly one h1 per page). The /build/engineering
            workspace carries its own hidden h1 for the same reason. */}
        <span className="r3-header__titles"><p className="r3-header__title">{title}</p><small>{subtitle}</small></span>
      </div>

      {/* The ONE source of Build surface tabs in the visible DOM (0.2 #1).
          They describe the /build surfaces only; every other destination is
          its own page and must not inherit a second tab row. The slot stays in
          the grid so the header geometry is identical on every route. */}
      <div className="r3-surface-slot">
        {hub ? <nav className="r3-views" aria-label={copy('Build surfaces', 'سطوح البناء')}>
          {(['build', 'preview', 'code', 'registry'] as const).map((item) => <button key={item} type="button" aria-pressed={view === item} className={`r3-views__tab ${view === item ? 'is-active' : ''}`} onClick={() => setView(item)}>{copy(VIEW_LABELS[item][0], VIEW_LABELS[item][1])}</button>)}
        </nav> : null}
      </div>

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
        <button type="button" className="r3-icon" aria-label={copy('Search', 'بحث')} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}><span aria-hidden="true">⌕</span></button>
        <button type="button" className="r3-icon" aria-label={notifications ? copy(`Notifications ${notifications}`, `الإشعارات ${notifications}`) : copy('Notifications', 'الإشعارات')} aria-expanded={noticeOpen} onClick={() => setNoticeOpen((v) => !v)}><span aria-hidden="true">♢</span>{notifications > 0 ? <b className="r3-badge" aria-hidden="true">{notifications}</b> : null}</button>
        <span className="r3-avatar" aria-label={copy('Account', 'الحساب')}>K</span>
        {/* OWNER DIRECTIVE (R9): persistent small system indicator. */}
        <LivingSigil context="indicator" className="r3-indicator" />
        <button ref={menuRef} type="button" className="r3-menu" aria-expanded={navOpen} aria-controls="r3-sidebar" aria-label={menuAriaLabel} onClick={() => setNavOpen((v) => !v)}>{menuLabel}</button>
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

      {noticeOpen ? <div className="r3-pop r3-pop--notice" role="status"><strong>{copy('Activity', 'النشاط')}</strong><span>{notifications ? copy(`${notifications} recorded events`, `تم تسجيل ${notifications} حدثًا`) : copy('No activity recorded in this session', 'لم يُسجَّل نشاط في هذه الجلسة')}</span></div> : null}
    </header>

    <div className="r3-body">
      {navOpen ? <button type="button" className="r3-backdrop" aria-label={copy('Close navigation', 'إغلاق التنقل')} onClick={() => setNavOpen(false)} /> : null}
      <aside ref={sidebarRef} id="r3-sidebar" role={navOpen ? 'dialog' : undefined} aria-modal={navOpen ? true : undefined} className={`r3-sidebar ${navOpen ? 'is-open' : ''}`} data-region="sidebar" aria-label={copy('Workspace navigation', 'تنقل مساحة العمل')}>
        <div className="r3-sidebar__brand"><SentinelCompanion /><strong>KNOuX</strong><small>BUILD</small>{state.status === 'loading' ? <span className="r3-sidebar__loading" role="status">{copy('Measuring…', 'جارٍ القياس…')}</span> : null}</div>
        <button type="button" className="r3-sidebar__new" onClick={openLauncher}>{copy('New build', 'بناء جديد')} <span aria-hidden="true">↗</span></button>
        <nav className="r3-sidebar__nav" aria-label={copy('Destinations', 'الوجهات')}>
          {/* Four collapsible groups: the rail stays calm, the PROJECTS corner
              is never overlapped, and the active destination auto-expands its
              own group so it is never hidden inside a folded one. */}
          {DEV_NAV_GROUPS.map((group, groupIndex) => {
            const activeInside = group.items.some((item) => isDestinationActive(pathname, item.href));
            return (
              <details key={group.label} className="r3-nav-group" open={activeInside || groupIndex === 0}>
                <summary>
                  <span aria-hidden="true">{group.items[0].icon}</span>
                  {copy(group.label, group.ar)}
                  <small>{group.items.length}</small>
                </summary>
                <div>
                  {group.items.map((item) => <Link key={item.href} href={item.href} className={`r3-nav-link ${isDestinationActive(pathname, item.href) ? 'is-active' : ''}`} aria-current={isDestinationActive(pathname, item.href) ? 'page' : undefined} onClick={() => { setNavOpen(false); if (item.href === '/build') cueAtmosphere('wake'); }}><span className="r3-nav-link__code">{item.code}</span><span aria-hidden="true">{item.icon}</span>{copy(item.label, item.ar)}</Link>)}
                </div>
              </details>
            );
          })}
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
        {/* data-scroll='page' marks the legacy destinations: their content was
            authored for the scrolling `.dev-shell__content` of the old shell.
            The hub keeps the fixed one-viewport stage (VISUAL_R3 C1); every
            other route scrolls inside the content region instead of being
            silently clipped by the fixed frame. */}
        <div className="r3-warp" dir={contentDirection(pathname)} data-warp="enter" data-scroll={hub ? 'stage' : 'page'} key={`${pathname}:${view}`}>
          <span className="r3-warp__beam" aria-hidden="true" />
          {displayed}
        </div>
        {/* The old full-region skeleton overlay sat above the real workspace for
            the whole fact fetch and made `/build#workspace` look empty. A small
            Living Sigil reports the same real loading state without covering
            the workspace, which renders its own honest per-field states too
            (header pills UNREAD, sidebar «Measuring…»). */}
        {state.status === 'loading' ? <div className="r3-main-loading" role="status"><LivingSigil context="compact" label={copy('Measuring workspace facts', 'جارٍ قياس حقائق مساحة العمل')} /><span>{copy('Measuring workspace facts…', 'جارٍ قياس حقائق مساحة العمل…')}</span></div> : null}
      </main>
    </div>

    <footer className="r3-footer" data-region="footer" aria-label={copy('Workspace status', 'حالة مساحة العمل')}>
      <span className="r3-footer__status"><i aria-hidden="true" />{facts.runtime} · {facts.verification}</span>
      <span className="r3-footer__facts">{facts.environment} · {facts.adapter} · {facts.deployment}{state.access === 'refused' ? ` · ${copy('Access refused: sign in to inspect', 'الوصول مرفوض: سجّل الدخول للفحص')}` : ''}</span>
      <div className="r3-footer__actions">
        {/* The old «Sound» button dispatched 'knoux:r3-sound', which had no
            listener anywhere in src — a dead control (owner R4 audit). The real
            BuildSound component (aria-label "Build sound", Web Audio, persisted
            mute) replaces it 1:1 in the same footer slot. */}
        <BuildSound />
        <button type="button" onClick={() => setUtility('activity')}>{copy('Activity', 'النشاط')} · {notifications}</button>
        <button type="button" onClick={() => setUtility('palette')}>{copy('Commands', 'الأوامر')}</button>
        {/* Legacy footer action preserved: replays the KNOUX arrival once. */}
        <button type="button" onClick={() => setBootNonce((value) => value + 1)} aria-label={copy('Replay the KNOUX ARRIVAL', 'إعادة تشغيل الوصول')}>{copy('Arrival', 'الوصول')} <span aria-hidden="true">↺</span></button>
      </div>
    </footer>
    {utility === 'palette' ? <WorkspacePalette onClose={() => setUtility(null)} onLaunch={openLauncher} /> : null}
    {utility === 'activity' ? <WorkspaceActivity onClose={() => setUtility(null)} /> : null}
    {launcherOpen ? <ProjectLauncher onClose={() => setLauncherOpen(false)} /> : null}
  </div>;
}
