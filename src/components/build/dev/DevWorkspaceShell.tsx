'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { workspaceFacts } from './workspace-facts';
import { BuildAtmosphere } from './BuildAtmosphere';
import { BuildBootSequence } from './BuildBootSequence';
import { BuildRouteTransition } from './BuildRouteTransition';
import { BuildSound } from './BuildSound';
import { cueAtmosphere, engineeringCue } from './living-atmosphere';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { BUILD_ROUTES } from '@/lib/build/routes';
import { R3Shell } from '../r3/R3Shell';

const LivingMark = dynamic(() => import('./BuildLivingMarkBackdrop').then((mod) => mod.BuildLivingMarkBackdrop), { ssr: false });
const Launcher = dynamic(() => import('./ProjectLauncher').then((mod) => mod.ProjectLauncher));
const Palette = dynamic(() => import('./WorkspaceUtilities').then((mod) => mod.WorkspaceCommandPalette));
const Activity = dynamic(() => import('./WorkspaceUtilities').then((mod) => mod.WorkspaceActivity));
// The engineering sky belongs to the engineering route. It is a full-viewport
// canvas, and loading it with every other route made the browser carry it
// through the landing's opening for no reason.
const EngineeringSky = dynamic(() => import('./EngineeringSky').then((mod) => mod.EngineeringSky), { ssr: false });

export const DEV_DESTINATIONS = [
  { label: 'Getting Started', ar: 'البداية', href: BUILD_ROUTES.entry, code: '01', icon: '▣' },
  { label: 'Engineering', ar: 'الهندسة', href: BUILD_ROUTES.engineering, code: '02', icon: '◈' },
  { label: 'Pipeline', ar: 'البايبلاين', href: BUILD_ROUTES.pipeline, code: '03', icon: '⌁' },
  { label: 'Apps', ar: 'التطبيقات', href: BUILD_ROUTES.apps, code: '04', icon: '⬡' },
  { label: 'Services', ar: 'الخدمات', href: BUILD_ROUTES.services, code: '05', icon: '⌘' },
  { label: 'Deployments', ar: 'النشر', href: BUILD_ROUTES.deployments, code: '06', icon: '◉' },
  { label: 'Docs & Knowledge', ar: 'الوثائق والمعرفة', href: BUILD_ROUTES.docs, code: '07', icon: '▤' },
  { label: 'Terminal', ar: 'الطرفية', href: BUILD_ROUTES.terminal, code: '08', icon: '▸' },
  { label: 'PowerShell', ar: 'باورشل', href: BUILD_ROUTES.powershell, code: '09', icon: '▷' },
  { label: 'Providers', ar: 'المزودون', href: BUILD_ROUTES.providers, code: '10', icon: '✣' },
  { label: 'Free AI Universe', ar: 'كون الذكاء الحر', href: BUILD_ROUTES.freeAiUniverse, code: '11', icon: '◉' },
  { label: 'Models', ar: 'النماذج', href: BUILD_ROUTES.models, code: '12', icon: '◈' },
  { label: 'Model Routing', ar: 'توجيه النماذج', href: BUILD_ROUTES.modelRouting, code: '13', icon: '⧉' },
  { label: 'Proof Lab', ar: 'مختبر الإثبات', href: BUILD_ROUTES.proofLab, code: '14', icon: '⚗' },
  { label: 'Settings', ar: 'الإعدادات', href: BUILD_ROUTES.settings, code: '15', icon: '⚙' },
  { label: 'Market', ar: 'السوق', href: BUILD_ROUTES.market, code: '16', icon: '⚙' },
  { label: 'Agents', ar: 'الوكلاء', href: BUILD_ROUTES.agents, code: '17', icon: '⚙' },
] as const;

/**
 * A destination stays active for its own workspace, not only for its root.
 * Proof Lab has real sub-routes (new, runs, a single run); without this the
 * rail would go dark the moment a visitor opened one of them.
 */
export function isDestinationActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href === '/build/proof-lab') return pathname.startsWith('/build/proof-lab/');
  if (href === '/build/market') return pathname.startsWith('/build/market/');
  if (href === '/build/agents') return pathname.startsWith('/build/agents/');
  return false;
}

type UtilityKind = 'launcher' | 'palette' | 'activity' | null;

/**
 * The one place the workspace decides which utility surface is open. It was a
 * nested ternary in the shell's return; naming it keeps the shell a flat
 * composition and gives the decision a single home.
 */
function UtilitySurface({ utility, onClose, onLaunch }: { utility: UtilityKind; onClose: () => void; onLaunch: () => void }) {
  if (utility === 'launcher') return <Launcher onClose={onClose} />;
  if (utility === 'palette') return <Palette onClose={onClose} onLaunch={onLaunch} />;
  if (utility === 'activity') return <Activity onClose={onClose} />;
  return null;
}

function shellRouteState(pathname: string) {
  return {
    landing: pathname === '/build' || pathname === '/build/platform',
    platform: pathname === '/build/platform',
    crumb: pathname === '/build/ai/router' ? 'KN / DEV' : 'KNOUX / ENGINEERING ENVIRONMENT',
    constellation: pathname === BUILD_ROUTES.providers,
    applicationHub: pathname === BUILD_ROUTES.apps,
  };
}

/**
 * Traps Tab inside the open navigation drawer, closes it on Escape and restores
 * focus to the toggle on teardown. Returns its own cleanup so the effect body
 * stays one call.
 */
export function armNavFocusTrap(rail: HTMLElement | null, toggle: HTMLButtonElement | null, onClose: () => void): () => void {
  const controls = () => Array.from(rail?.querySelectorAll<HTMLElement>('a, button:not(:disabled)') ?? []);
  /* The drawer opens in the same commit that mounts this trap, but the first
     control can still be unfocusable for a frame while its visibility settles
     (measured under reduced motion, where no transition delays the flip).
     Retry on the next frames until focus really enters the rail, then stop. */
  let frame = 0;
  let attempts = 0;
  const focusFirst = () => {
    if (!rail) return;
    controls()[0]?.focus();
    attempts += 1;
    if (!rail.contains(document.activeElement) && attempts < 5) frame = requestAnimationFrame(focusFirst);
  };
  focusFirst();
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') { onClose(); event.preventDefault(); return; }
    if (event.key !== 'Tab') return;
    const items = controls();
    const first = items[0];
    const last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) { last?.focus(); event.preventDefault(); }
    else if (!event.shiftKey && document.activeElement === last) { first?.focus(); event.preventDefault(); }
  };
  const onResize = () => { if (window.innerWidth > 1024) onClose(); };
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); toggle?.focus(); };
}

/**
 * The shell is mounted on every Build route.
 *
 * The project links it lists and the registry count it reports are read on
 * the server and handed down. The software registry is the institution's
 * catalogue -- tens of kilobytes of published records -- and a navigation
 * rail that shows four names has no reason to make every route download it.
 */
export type ShellProjectLink = { id: string; slug: string; name: string };

export function DevWorkspaceShell({
  children,
  projects = [],
  registryCount,
}: {
  children: ReactNode;
  projects?: readonly ShellProjectLink[];
  registryCount?: number;
}) {
  const pathname = usePathname();
  const { state, dispatch } = useBuildWorkspace();
  const facts = workspaceFacts(state, { registryCount });

  const shellSurface = state.workspace.activeSurface;
  const shellView = shellSurface === 'preview' || shellSurface === 'code' ? shellSurface : shellSurface === 'data' ? 'registry' : 'build';
  function setShellView(view: 'build' | 'preview' | 'code' | 'registry') {
    dispatch({ type: 'surface/active', surface: view === 'build' ? 'genesis' : view === 'registry' ? 'data' : view });
  }
  const [navOpen, setNavOpen] = useState(false);
  const [utility, setUtility] = useState<UtilityKind>(null);
  // Close any open utility (palette/activity) when the route changes so a
  // dialog opened on one surface cannot leak onto another. Deferred via
  // queueMicrotask so the reset runs before the next render but without
  // calling setState directly in the effect body.
  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) setUtility(null); });
    return () => { active = false; };
  }, [pathname]);
  /*
   * The arrival is a signature, not a one-off. A visitor can replay it from the
   * rail without reloading the workspace: the nonce remounts the presentational
   * overlay, and the attribute is armed first so its effect runs the sequence.
   * The demo path never depends on a remembered session flag.
   */
  /** The four Build surfaces, mirrored from DevWorkspaceHome so the shell row
   stays in sync with the workspace's active surface without duplicating state. */
const SHELL_VIEW_LABELS: Record<'build' | 'preview' | 'code' | 'registry', readonly [string, string]> = {
  build: ['BUILD', 'بناء'],
  preview: ['PREVIEW', 'معاينة'],
  code: ['CODE', 'شفرة'],
  registry: ['REGISTRY', 'السجل'],
};

const [bootNonce, setBootNonce] = useState(0);
  function replayArrival() {
    setBootNonce((value) => value + 1);
  }
  const lastStage = useRef(state.engineering.stage);
  useEffect(() => {
    const stage = state.engineering.stage;
    if (stage === lastStage.current) return;
    lastStage.current = stage;
    const cue = engineeringCue(stage);
    if (cue) cueAtmosphere(cue);
  }, [state.engineering.stage]);
  useEffect(() => {
    if (state.projectRef) cueAtmosphere('wake');
  }, [state.projectRef]);
  function openLauncher() {
    cueAtmosphere('wake', true);
    setNavOpen(false);
    setUtility('launcher');
  }
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (pathname === '/build') return; if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setNavOpen(false); setUtility((value) => value === 'palette' ? null : 'palette'); } };
    document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key);
  }, [pathname]);
  const sidebar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLElement>(null);
  /*
   * The stage is a fixed-height instrument, so a long surface scrolls inside
   * it. A hairline on the status rail reports how far into the surface the
   * visitor is — the difference between "this page ends here" and "there is
   * more below". One custom property is written per frame; no React state, so
   * following a scroll never re-renders a section.
   */
  useEffect(() => {
    const scroller = content.current;
    const host = stage.current;
    if (!scroller || !host) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const range = scroller.scrollHeight - scroller.clientHeight;
      const ratio = range > 4 ? Math.min(1, Math.max(0, scroller.scrollTop / range)) : 0;
      host.style.setProperty('--kn-read', ratio.toFixed(4));
      host.style.setProperty('--kn-read-on', range > 4 ? '1' : '0');
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    scroller.addEventListener('scroll', queue, { passive: true });
    const observer = new ResizeObserver(queue);
    observer.observe(scroller);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      scroller.removeEventListener('scroll', queue);
      observer.disconnect();
      host.style.removeProperty('--kn-read');
      host.style.removeProperty('--kn-read-on');
    };
  }, [pathname]);
  const destinations = useRef<HTMLElement>(null);
  const current = DEV_DESTINATIONS.find((item) => isDestinationActive(pathname, item.href));
  const proofLab = isDestinationActive(pathname, '/build/proof-lab');
  /*
   * One luminous capsule travels to the active destination instead of each
   * link painting its own unrelated highlight. The measurement is read from
   * the real rendered link, so it stays correct when a label wraps, when the
   * drawer opens on a narrow host, and when the interface language changes
   * the rail's direction. Only CSS custom properties are written here: no
   * React state, so following the capsule never re-renders the workspace.
   */
  useEffect(() => {
    const list = destinations.current;
    if (!list) return;
    const place = () => {
      const active = list.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active) {
        list.style.setProperty('--rail-on', '0');
        return;
      }
      list.style.setProperty('--rail-y', `${active.offsetTop}px`);
      list.style.setProperty('--rail-h', `${active.offsetHeight}px`);
      list.style.setProperty('--rail-on', '1');
    };
    place();
    const frame = requestAnimationFrame(place);
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [pathname]);
  /*
   * The workspace is a mode of `/build`, not a different destination. The
   * label follows the mode, so the shell does not keep announcing "Welcome"
   * while the engineering workspace is on screen.
   */
  const [hash, setHash] = useState('');
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const language = useSiteLanguage();
  const copy = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const workspaceLabel = copy('Workspace', 'مساحة العمل');
  const surfaceLabel = hash === '#workspace' ? workspaceLabel : (current ? copy(current.label, current.ar) : workspaceLabel);

  useEffect(() => {
    if (!navOpen) return;
    return armNavFocusTrap(sidebar.current, menu.current, () => setNavOpen(false));
  }, [navOpen]);

  const { landing, platform, crumb, constellation, applicationHub } = shellRouteState(pathname);
  // Reference breadcrumb: operational surfaces read `KNOUX / ENGINEERING
  // ENVIRONMENT`; the router keeps its own `KN / DEV` crumb. The active page
  // label stays in the top bar's mini-label, so it is not repeated here.
  // The Provider page paints its own cosmic constellation field, so the shell's
  // shared particle mark rests there. Rendering both put a second animated mark
  // behind the constellation. The mark stays mounted (its own loop reports the
  // pause) rather than being removed, so nothing else in the shell changes shape.
  /* VISUAL_R3: /build owns the two measured screens. It gets the fixed 100dvh
     grid shell instead of the legacy scroll-and-clip stage; every other Build
     route keeps its existing shell until its own phase is measured. */
  /* BuildAtmosphere and LivingMark are mounted once at the shell level, above
     the R3Shell/legacy-shell branch, so the cosmic canvas and particle mark
     persist across surface navigation instead of unmounting with each shell. */
  return (
    <>
      <BuildAtmosphere reduced={state.preferences.motion === 'reduced'} />
      <LivingMark constellation={constellation} />
      {pathname === '/build' ? <R3Shell projects={projects} registryCount={registryCount}>{children}</R3Shell> : (
        <div data-cosmic-reduced={state.preferences.motion === 'reduced' ? '' : undefined} className={`dev-shell dev-cinematic ${landing ? 'dev-shell--landing' : 'dev-shell--operational'}${constellation ? ' dev-shell--constellation' : ''}${platform ? ' dev-shell--platform' : ''}${applicationHub ? ' dev-shell--apps' : ''}`}>
    {/* A `header` element, not a styled `div`: this bar carries the site
        identity and the navigation control, and content outside every landmark
        is exactly what landmark navigation cannot reach. The class list is
        unchanged, so the existing layout rules that target `.dev-shell__top`
        and its children still apply to it. */}
    <header className="dev-shell__top"><Link href="/" className="dev-shell__identity">KNOuX <strong>BUILD</strong>{' '}<span className="visually-hidden">{copy('KNOuX Store home', 'الرئيسية في متجر نوكس')}</span></Link>{applicationHub ? <nav className="dev-shell__trail" aria-label={copy('Workspace location', 'موقع مساحة العمل')}><span>KNOUX</span><span aria-hidden="true">/</span><span>ENGINEERING ENVIRONMENT</span><span aria-hidden="true">/</span><span>Apps</span><span aria-hidden="true">/</span><span className="dev-shell__trail-current">Application Hub</span></nav> : <span className="dev-mini-label">{surfaceLabel}</span>}{applicationHub ? <span className="dev-shell__status" role="status"><i aria-hidden="true" />{facts.environment} · {facts.runtime}</span> : null}<button ref={menu} type="button" className="dev-menu-button" aria-expanded={navOpen} aria-controls="dev-sidebar" aria-label={`MENU — ${navOpen ? copy('Close workspace navigation', 'إغلاق تنقل مساحة العمل') : copy('Open workspace navigation', 'فتح تنقل مساحة العمل')}`} onClick={() => setNavOpen((open) => !open)}>☰ MENU{' '}<span className="visually-hidden">{copy('Open workspace navigation', 'فتح تنقل مساحة العمل')}</span></button></header>
    <nav className="dev-shell__views" role="navigation" aria-label={copy('Build surfaces', 'سطوح البناء')}>
      {(['build', 'preview', 'code', 'registry'] as const).map((item) => {
        const isActive = shellView === item;
        return (
          <button
            key={item}
            type="button"
            aria-pressed={isActive}
            className={`dev-shell__view ${isActive ? 'dev-shell__view--active' : ''}`}
            onClick={() => setShellView(item)}
          >
            {copy(SHELL_VIEW_LABELS[item][0], SHELL_VIEW_LABELS[item][1])}
          </button>
        );
      })}
    </nav>
    <div className="dev-shell__grid">
      {navOpen ? <button type="button" className="dev-nav-backdrop" tabIndex={-1} aria-label={copy('Close workspace navigation', 'إغلاق تنقل مساحة العمل')} onClick={() => setNavOpen(false)} /> : null}
      <aside ref={sidebar} id="dev-sidebar" className={`dev-sidebar ${navOpen ? 'dev-sidebar--open' : ''}`} aria-label="KNOuX DEV workspace" role={navOpen ? 'dialog' : undefined} aria-modal={navOpen ? true : undefined}>
        <div className="dev-sidebar__brand"><Link href="/" className="dev-sidebar__brand-link"><span className="dev-sidebar__sigil" aria-hidden="true">◈</span><strong>KNOuX</strong><small>BUILD</small>{' '}<span className="visually-hidden">{copy('KNOuX Store home', 'الرئيسية في متجر نوكس')}</span></Link><button className="dev-sidebar__close" type="button" onClick={() => setNavOpen(false)} aria-label={copy('Close workspace navigation', 'إغلاق تنقل مساحة العمل')}>×</button></div>
        <button type="button" className="dev-sidebar__action" onClick={openLauncher}>{copy('New build', 'بناء جديد')} <span aria-hidden="true">↗</span></button>
        <nav ref={destinations} aria-label={copy('Workspace destinations', 'وجهات مساحة العمل')}>{DEV_DESTINATIONS.map((item, index) => <Link key={item.href} href={item.href} style={{ '--rail-index': index } as CSSProperties} className={`dev-nav-link ${isDestinationActive(pathname, item.href) ? 'dev-nav-link--active' : ''}`} aria-current={isDestinationActive(pathname, item.href) ? 'page' : undefined} onClick={() => { setNavOpen(false); if (item.href === '/build') cueAtmosphere('wake', true); }}><span className="dev-nav-link__code">{item.code}</span><span aria-hidden="true">{item.icon}</span>{copy(item.label, item.ar)}</Link>)}</nav>
        <div className="dev-sidebar__projects"><div className="dev-mini-label">{copy('PROJECTS', 'المشاريع')} <button type="button" onClick={openLauncher} aria-label={copy('Add or open project', 'إضافة أو فتح مشروع')}>+</button></div>{projects.map((product) => <Link key={product.id} href={`/build/apps?product=${product.slug}`} onClick={() => setNavOpen(false)}>{product.name}</Link>)}</div>
        <dl className="dev-sidebar__facts"><dt>ADAPTER STATUS</dt><dd>{facts.adapter}</dd><dt>PROJECT STATUS</dt><dd>{facts.project}</dd><dt>ENVIRONMENT</dt><dd>{facts.environment}</dd></dl>
      </aside>
      <div className="dev-shell__stage" ref={stage} inert={navOpen}>
        <div className="dev-drawn-sky" aria-hidden="true" />
        <div className="dev-drawn-limb" aria-hidden="true" />
        {/* BuildAtmosphere and LivingMark mounted at shell level above */}
        <BuildBootSequence key={bootNonce} replay={bootNonce > 0} />
        {/* BuildRouteTransition stays mounted: it is the platform transition the
            suite measures (data-route-count, aria-hidden, no tab stop). The
            K-Trace layer is preserved in the tree but not mounted until the
            owner reviews it visually; two overlays on one click would double the
            navigation animation. */}
        <BuildRouteTransition label={surfaceLabel} code={current?.code} />
        {pathname === '/build/engineering' && <EngineeringSky reducedMotion={state.preferences.motion === 'reduced'} />}
        <main id="main-content" tabIndex={0} className="dev-shell__content" ref={content}>
          {proofLab ? null : <div className="dev-crumb"><span className="dev-crumb__path" title={`${crumb} / ${surfaceLabel}`}><span>{crumb}</span> / {surfaceLabel}</span><span className="dev-crumb__right">{facts.environment}</span></div>}
          {children}
          <div className="dev-scroll-scrim" aria-hidden="true" />
        </main>
        <footer className="dev-status-rail" aria-label="Workspace status">
          <div className="dev-utility-actions"><button type="button" onClick={() => setUtility('palette')}>COMMANDS · Ctrl K</button><button type="button" onClick={() => setUtility('activity')}>ACTIVITY · {state.activity.length}</button>{/* The aria-label must contain the visible text verbatim in both languages
    (axe label-content-name-mismatch, serious): visible «الوصول» / «ARRIVAL».
    The old labels («إعادة تشغيل وصول كنوكس», «Replay the KNOUX arrival»)
    failed the automated accessibility suite on every workspace route. */}
<button type="button" className="dev-utility-replay" onClick={replayArrival} aria-label={copy('Replay the KNOUX ARRIVAL', 'إعادة تشغيل الوصول')}>{copy('ARRIVAL', 'الوصول')} <span aria-hidden="true">↺</span></button><BuildSound /></div>
          <div className="dev-status-rail__facts">
            <span><i aria-hidden="true" />{facts.runtime}</span>
            <Link href="/build/pipeline">{facts.verification}</Link>
            <Link href="/build/deployments">DEPLOYMENT · {facts.deployment}</Link>
            <Link href="/build/providers">{facts.provider}</Link>
          </div>
        </footer>
      </div>
    </div>
    <UtilitySurface key={pathname} utility={utility} onClose={() => setUtility(null)} onLaunch={openLauncher} />
        </div>
      )}
    </>
  );
}
