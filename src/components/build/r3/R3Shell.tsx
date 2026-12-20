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
import { BuildSound } from '../dev/BuildSound';
import { cueAtmosphere } from '../dev/living-atmosphere';
import { OPEN_EVENT } from '@/components/CommandPalette';

/* The particle subject mounts client-only with the exact contract the legacy
   shell uses (DevWorkspaceShell:20), so /build keeps the canonical KNOuX mark
   behind its content instead of losing it with the legacy shell. */
const WorkspacePalette = dynamic(() => import('../dev/WorkspaceUtilities').then((mod) => mod.WorkspaceCommandPalette));
const WorkspaceActivity = dynamic(() => import('../dev/WorkspaceUtilities').then((mod) => mod.WorkspaceActivity));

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
       a stale surface a frame later. Do not fire hashchange here — BuildEntry's
       sync handler would override the surface just dispatched. */
    const url = new URL(window.location.href);
    url.hash = next === 'preview' ? 'workspace' : '';
    window.history.pushState(window.history.state, '', url);
    dispatch({ type: 'surface/active', surface: next === 'build' ? 'genesis' : next === 'registry' ? 'data' : next });
  };
  const [navOpen, setNavOpen] = useState(false);
  const [utility, setUtility] = useState<'palette' | 'activity' | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  // VISUAL_R3 mobile drawer: trap focus, close on Escape and return focus to the
  // toggle — the same contract the legacy shell provides, so the R3 sidebar is a
  // real dialog while open instead of an untrapped panel.
  useEffect(() => {
    if (!navOpen) return;
    return armNavFocusTrap(sidebarRef.current, menuRef.current, () => setNavOpen(false));
  }, [navOpen]);
  // Close any open utility (palette/activity) when the route changes so a
  // dialog opened on one surface cannot leak onto another. Deferred via
  // queueMicrotask so the reset runs before the next render but without
  // calling setState directly in the effect body.
  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) setUtility(null); });
    return () => { active = false; };
  }, [pathname]);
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
  const title = view === 'preview' || view === 'code' ? copy('Knoux Build Studio', 'استوديو بناء KNOuX') : copy('KNOuX Build OS', 'نظام KNOuX للبناء');
  const subtitle = state.intent ? copy('Intent compiled', 'تمت ترجمة النية') : copy('Project workspace', 'مساحة عمل المشاريع');
  const devServer = state.runtime.status === 'running';
  const notifications = state.activity.length;

  /** Reserved grid slots replace the old fixed floating buttons. */
  const openDocuments = () => window.dispatchEvent(new CustomEvent('knoux:document-hub', { detail: { open: true } }));
  const openGuide = () => window.dispatchEvent(new CustomEvent('knoux:sentinel-guide', { detail: { open: true } }));
  /* Owner R4 directive: a real activation gesture wakes the cosmic sky, exactly
     like the legacy shell (DevWorkspaceShell:169-173). Every wake cue dispatches
     so a user click always activates the atmosphere; CosmicSky restarts its
     activation timer on each cue and decays after ACTIVATION_DURATION_MS. */
  const openLauncher = () => { cueAtmosphere('wake', true); setNavOpen(false); window.dispatchEvent(new CustomEvent('knoux:r3-launcher', { detail: { open: true } })); };

  /* Every registered destination is a real navigation link in the rail. The
     code and glyph are decorative (aria-hidden), so the link's accessible
     name is its destination label from content — exactly the label a visitor
     reads, in every shell state. No aria-label here on purpose: an explicit
     name would make axe's label-content-name-mismatch compare it against the
     visible code + glyph, and the label is instead carried into the compact
     icon rail as visually hidden text (see visual-r3.css). */
  const renderDestination = (item: (typeof DEV_DESTINATIONS)[number], index: number) => {
    const active = isDestinationActive(pathname, item.href);
    return <Link key={item.href} href={item.href} style={{ '--r3-index': index } as CSSProperties} className={`r3-nav-link ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => { setNavOpen(false); if (item.href === '/build') cueAtmosphere('wake', true); }}>
      <span className="r3-nav-link__code" aria-hidden="true">{item.code}</span>
      <span className="r3-nav-link__icon" aria-hidden="true">{item.icon}</span>
      <span className="r3-nav-link__label">{copy(item.label, item.ar)}</span>
    </Link>;
  };

  return <div className="r3-shell" data-r3-view={view}>
    {/* OWNER DIRECTIVE (R4): the cosmic backdrop stays visible on /build.
        BuildAtmosphere and LivingMark are mounted at the DevWorkspaceShell
        level (above the R3Shell/legacy-shell branch) so they persist across
        surface navigation instead of unmounting with each shell. EdgeSmoke
        stays here because it is part of the R3 shell's visual composition. */}
    <EdgeSmoke />
    <header className="r3-header" data-region="header">
      <div className="r3-header__identity">
        <span className="r3-mark" aria-hidden="true"><svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}><defs><linearGradient id="r3-mark-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--text-1)" /><stop offset="1" stopColor="var(--brand)" /></linearGradient></defs>{MARK_PATHS.map((path) => <path key={path.id} d={path.d} fill="url(#r3-mark-grad)" />)}</svg></span>
        <span className="r3-header__titles"><strong>{title}</strong><small>{subtitle}</small></span>
      </div>

      {/* The ONE source of Build surface tabs in the visible DOM (0.2 #1). */}
      <nav className="r3-views" aria-label={copy('Build surfaces', 'سطوح البناء')}>
        {(['build', 'preview', 'code', 'registry'] as const).map((item) => <button key={item} type="button" aria-pressed={view === item} className={`r3-views__tab ${view === item ? 'is-active' : ''}`} onClick={() => setView(item)}>{copy(VIEW_LABELS[item][0], VIEW_LABELS[item][1])}</button>)}
      </nav>

      <div className="r3-header__pills">
        <Pill label={copy('Project', 'المشروع')} value={state.project?.name ?? copy('UNREAD', 'غير مقروء')} tone={state.project ? 'ok' : 'dim'} />
        <Pill label={copy('Environment', 'البيئة')} value={state.adapter.environment.toUpperCase()} tone="ok" />
        <Pill label={copy('Branch', 'الفرع')} value={state.git?.branch ?? (state.git?.available === false ? 'NO .git' : copy('UNREAD', 'غير مقروء'))} tone={state.git?.branch ? 'ok' : 'dim'} />
      </div>

      <span className={`r3-devserver ${devServer ? 'is-on' : ''}`} role="status"><i aria-hidden="true" />{copy('Dev Server', 'خادم التطوير')} · {state.runtime.status.toUpperCase()}</span>

      <div className="r3-header__actions">
        {/* The glyph is decorative (aria-hidden). The count is aria-hidden too,
            and the accessible name carries it OUTSIDE parentheses: axe's
            label-content-name-mismatch strips "(11)" from the name and then
            finds the visible "11" missing from it — the exact serious violation
            the audit reported. "11 new notifications" contains the visible
            count as a token, so the name matches what a visitor reads. */}
        <button type="button" className="r3-icon" aria-label={copy('Search', 'بحث')} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}><span aria-hidden="true">⌕</span></button>
        <button type="button" className="r3-icon" aria-label={notifications ? copy(`${notifications} new notifications`, `${notifications} إشعارات جديدة`) : copy('Notifications', 'الإشعارات')} aria-expanded={noticeOpen} onClick={() => setNoticeOpen((v) => !v)}><span aria-hidden="true">♢</span>{notifications > 0 ? <b className="r3-badge" aria-hidden="true">{notifications}</b> : null}</button>
        <span className="r3-avatar" aria-label={copy('Account', 'الحساب')}>K</span>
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

      {noticeOpen ? <div className="r3-pop r3-pop--notice" role="status"><strong>{copy('Activity', 'النشاط')}</strong><span>{notifications ? copy(`${notifications} recorded events`, `تم تسجيل ${notifications} حدثًا`) : copy('No activity recorded in this session', 'لم يُسجَّل نشاط في هذه الجلسة')}</span></div> : null}
    </header>

    <div className="r3-body">
      {navOpen ? <button type="button" className="r3-backdrop" aria-label={copy('Close navigation', 'إغلاق التنقل')} onClick={() => setNavOpen(false)} /> : null}
      <aside ref={sidebarRef} id="r3-sidebar" role={navOpen ? 'dialog' : undefined} aria-modal={navOpen ? true : undefined} className={`r3-sidebar ${navOpen ? 'is-open' : ''}`} data-region="sidebar" aria-label={copy('Workspace navigation', 'تنقل مساحة العمل')}>
        <div className="r3-sidebar__brand"><span className="r3-sidebar__sigil" aria-hidden="true">◈</span><strong>KNOuX</strong><small>BUILD</small>{state.status === 'loading' ? <span className="r3-sidebar__loading" role="status">{copy('Measuring…', 'جارٍ القياس…')}</span> : null}</div>
        <button type="button" className="r3-sidebar__new" onClick={openLauncher}>{copy('New build', 'بناء جديد')} <span aria-hidden="true">↗</span></button>
        <nav className="r3-sidebar__nav" aria-label={copy('Destinations', 'الوجهات')}>
          {DEV_DESTINATIONS.slice(0, 9).map((item, index) => renderDestination(item, index))}
          {/* The remaining destinations stay visible links in the same rail. The
              caption preserves the approved "More destinations" group label
              without hiding any destination behind a closed disclosure. */}
          <span className="r3-nav-more">{copy('More destinations', 'وجهات أخرى')}</span>
          {DEV_DESTINATIONS.slice(9).map((item, index) => renderDestination(item, index + 9))}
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
          {displayed}
        </div>
        {state.status === 'loading' ? <div className="r3-skeleton" role="status" aria-label={copy('Loading workspace panels', 'جارٍ تحميل لوحات مساحة العمل')} data-region="loading-skeleton"><i /><i /><i /></div> : null}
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
      </div>
    </footer>
    {utility === 'palette' ? <WorkspacePalette onClose={() => setUtility(null)} onLaunch={openLauncher} /> : null}
    {utility === 'activity' ? <WorkspaceActivity onClose={() => setUtility(null)} /> : null}
  </div>;
}
