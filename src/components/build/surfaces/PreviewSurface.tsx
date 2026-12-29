'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { Blocked, Chips, Pane, Section } from '../workspace/Primitives';
import { domName, domRole, observePreview, type PreviewObservation } from '@/lib/build/preview-instrumentation';
import type { PreviewViewport } from '@/lib/build/types';
import { artifactFromPlan } from '@/lib/build/generated-artifact';
import { currentWorkspaceVerificationChecks } from '../dev/verification-results';
import { readKnouxColor } from '@/lib/knoux-runtime-colors';
import styles from '../generator/preview-workspace.module.css';
const VIEWPORTS: PreviewViewport[] = [
  { id: 'desktop', label: 'DESKTOP', width: 1600, height: 1000 }, { id: 'laptop', label: 'LAPTOP', width: 1440, height: 900 },
  { id: 'laptop-sm', label: '1366', width: 1366, height: 768 }, { id: 'tablet-l', label: '1024', width: 1024, height: 768 },
  { id: 'tablet', label: 'TABLET', width: 768, height: 1024 }, { id: 'phone-lg', label: '430', width: 430, height: 932 },
  { id: 'phone', label: '390', width: 390, height: 844 }, { id: 'phone-sm', label: '375', width: 375, height: 812 },
];
type Inspected = { tag: string; id: string; classes: string; role: string; name: string; box: string; styles: { property: string; value: string }[] };
const MODES = ['LIVE PREVIEW', 'ROUTE ATLAS', 'RESPONSIVE LAB', 'ACCESSIBILITY', 'CONSOLE', 'EVIDENCE'];
export function PreviewSurface({ cinematic = false, workspace = false, compactFit = false }: { cinematic?: boolean; workspace?: boolean; compactFit?: boolean }) {
  const { state, dispatch } = useBuildWorkspace();
  const [showPublicStore, setShowPublicStore] = useState(false);
  const [publicViewport, setPublicViewport] = useState(VIEWPORTS[6]);
  const [publicRefresh, setPublicRefresh] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null); const stage = useRef<HTMLDivElement>(null);
  const sweepFrames = useRef<(HTMLIFrameElement | null)[]>([]);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [availableHeight, setAvailableHeight] = useState(0);
  const [mode, setMode] = useState('LIVE PREVIEW'); const [inspecting, setInspecting] = useState(false);
  const [inspected, setInspected] = useState<Inspected | null>(null);   const [frameLoad, setFrameLoad] = useState(0);
  /**
   * Document load is keyed, not boolean. A boolean `ready` had to be reset in an
   * effect whenever the target/route/refresh key changed — a cascading render —
   * and a stale "loaded" frame could survive one render. Comparing the key the
   * document actually reported against the current key derives the same answer
   * with no reset effect and no stale window.
   */
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const [observations, setObservations] = useState<PreviewObservation[]>([]);
  const [a11y, setA11y] = useState<{ tag: string; role: string; name: string }[] | null>(null);
  const [routeFacts, setRouteFacts] = useState<Record<string, string>>({});
  const [fit, setFit] = useState(true); const [zoom, setZoom] = useState(1);
  /**
   * VISUAL_R3 §4 #7 — Arabic-first RTL Flip. The chosen direction is written
   * onto the real previewed document (documentElement.dir), so the mirroring
   * is observable and reversible instead of being a wrapper pretend-flip.
   */
  const [docDir, setDocDir] = useState<'ltr' | 'rtl'>('ltr');
  const [dimensions, setDimensions] = useState({ width: 1440, height: 900 });
  const [ghost, setGhost] = useState<string | null>(null); const [opacity, setOpacity] = useState(0.5); const [difference, setDifference] = useState(false);
  const [comparison, setComparison] = useState<string | null>(null); const [comparisonInput, setComparisonInput] = useState('');
  const [message, setMessage] = useState<string | null>(null); const [syncScroll, setSyncScroll] = useState(false); const [sweepLoad, setSweepLoad] = useState(0);
  const route = state.workspace.selectedRoute ?? '/';
  const target = state.runtime.url && !state.projectRef ? `${state.runtime.url}${route}` : null;
  const loadKey = `${target ?? 'generated-artifact'}|${route}|${state.preview.refreshKey}`;
  const loaded = loadedKey === loadKey;
  const ready = readyKey === loadKey;
  const viewport = state.preview.viewport;
  // Fit to the canvas, not just to its width: the contained workspace gives the
  // stage a real height, and a document measured only by width would be cropped.
  // Implausible readings (a width under 320 or a height under 120, which only
  // happen during a transient layout collapse) fall back to the viewport's own
  // dimensions, and the height floor keeps the preview legible. Together they
  // make the fit immune to measuring a half-built frame.
  const measuredWidth = availableWidth >= 320 ? availableWidth : viewport.width;
  const measuredHeight = availableHeight >= 120 ? availableHeight : 0;
  const heightBudget = workspace && measuredHeight > 0 ? Math.max(160, measuredHeight - 4) : 620;
  const scale = fit ? Math.min(1, measuredWidth / viewport.width, heightBudget / viewport.height) : zoom;
  /* VISUAL_R3: in the fixed Studio frame the iframe is laid out at its fitted
     size instead of being transform-scaled inside a full-size box. Nothing is
     clipped and no scrollable overflow is left behind. */
  const frameW = compactFit ? Math.max(1, Math.round(viewport.width * scale)) : viewport.width;
  const frameH = compactFit ? Math.max(1, Math.round(viewport.height * scale)) : viewport.height;
  const routes = [...new Set(state.snapshot?.routes.map((r) => r.route) ?? [])].filter((r) => !r.includes('[') && !r.includes('*') && !/^\/build(?:\/|$)/.test(r) && !/^\/(?:login|register|reset-password|forgot-password)/.test(r)).sort((left, right) => left.localeCompare(right));
  useEffect(() => {
    const node = stage.current; if (!node) return;
    const observer = new ResizeObserver(([entry]) => { setAvailableWidth(entry.contentRect.width); setAvailableHeight(entry.contentRect.height); }); observer.observe(node); return () => observer.disconnect();
  }, [target, mode]);
  useEffect(() => {
    if (target) dispatch({ type: 'preview/readiness', readiness: 'loading', url: target, route });
  }, [target, route, state.preview.refreshKey, dispatch]);
  useEffect(() => {
    if (!ready) return;
    let view: Window | null = null; try { view = frame.current?.contentWindow ?? null; if (!view?.document.body) return; } catch { return; }
    dispatch({ type: 'preview/console', consoleState: 'listening' });
    const stop = observePreview(view, (entry) => setObservations((old) => [...old, { ...entry, id: Date.now() + old.length }].slice(-100)));
    return () => { stop(); dispatch({ type: 'preview/console', consoleState: 'idle' }); };
  }, [ready, frameLoad, dispatch]);
  /* The Engineering Quick Actions card arms this inspector through one window
     event — the same toggle as the pane's own INSPECT button, no second state. */
  useEffect(() => {
    const arm = () => setInspecting((value) => !value);
    window.addEventListener('knoux:preview-inspect', arm);
    return () => window.removeEventListener('knoux:preview-inspect', arm);
  }, []);
  useEffect(() => {
    if (!ready) return;
    let root: HTMLElement | null = null;
    try { root = frame.current?.contentDocument?.documentElement ?? null; } catch { root = null; }
    if (!root) return;
    /* VISUAL_R3 §4 #7. Setting the attribute once is not enough: the previewed
       page is itself a React app whose hydration re-writes <html dir> from the
       server-rendered layout. Measured on this deployment — the attribute was
       set on load, then reverted to "rtl" and stayed there for the whole
       session, so the control appeared to do nothing. The observer re-asserts
       the chosen direction and stops the moment the value already matches, so
       it converges instead of oscillating between the two writers. */
    const apply = () => {
      try { if (root && root.getAttribute('dir') !== docDir) root.setAttribute('dir', docDir); } catch { /* the frame navigated away */ }
    };
    apply();
    const observer = new MutationObserver(apply);
    try { observer.observe(root, { attributes: true, attributeFilter: ['dir'] }); } catch { /* the frame navigated away */ }
    return () => observer.disconnect();
  }, [docDir, ready, frameLoad]);
  useEffect(() => {
    if (!inspecting || !ready) return;
    const doc = frame.current?.contentDocument; if (!doc) return;
    let highlighted: HTMLElement | null = null; let originalOutline = '';
    const inspect = (event: MouseEvent) => {
      const element = event.target as HTMLElement; if (!element?.getBoundingClientRect || !doc.defaultView) return;
      event.preventDefault(); event.stopPropagation();
      if (highlighted) highlighted.style.outline = originalOutline;
      highlighted = element; originalOutline = element.style.outline; element.style.outline = `2px solid ${readKnouxColor('--text-2')}`;
      const rect = element.getBoundingClientRect(); const style = doc.defaultView.getComputedStyle(element);
      setInspected({ tag: element.tagName.toLowerCase(), id: element.id || 'NONE', classes: element.className || 'NONE', role: domRole(element), name: domName(element), box: `${Math.round(rect.width)}×${Math.round(rect.height)} at ${Math.round(rect.left)}, ${Math.round(rect.top)}`, styles: ['color', 'background-color', 'font-size', 'display', 'padding', 'margin', 'border-width', 'box-sizing', 'border-radius'].map((property) => ({ property, value: style.getPropertyValue(property) })) });
    };
    doc.addEventListener('click', inspect, true); return () => { doc.removeEventListener('click', inspect, true); if (highlighted) highlighted.style.outline = originalOutline; };
  }, [inspecting, ready, frameLoad]);
  useEffect(() => {
    if (!syncScroll || mode !== 'RESPONSIVE LAB') return;
    const views = sweepFrames.current.flatMap((iframe) => { try { const view = iframe?.contentWindow; return view?.document.body ? [view] : []; } catch { return []; } });
    let lock = false;
    const handlers = views.map((view) => {
      const handler = () => { if (lock) return; lock = true; const max = view.document.documentElement.scrollHeight - view.innerHeight; const fraction = max > 0 ? view.scrollY / max : 0; views.filter((other) => other !== view).forEach((other) => other.scrollTo(0, fraction * (other.document.documentElement.scrollHeight - other.innerHeight))); requestAnimationFrame(() => { lock = false; }); };
      view.addEventListener('scroll', handler, { passive: true }); return () => view.removeEventListener('scroll', handler);
    });
    return () => handlers.forEach((stop) => stop());
  }, [syncScroll, mode, sweepLoad]);
  function chooseViewport(next: PreviewViewport) { dispatch({ type: 'preview/viewport', viewport: next }); dispatch({ type: 'activity/record', message: `Preview viewport: ${next.width}×${next.height}` }); }
  function chooseRoute(next: string) { setReadyKey(null); setLoadedKey(null); dispatch({ type: 'route/select', route: next }); dispatch({ type: 'activity/record', message: `Preview route selected: ${next}` }); }
  function applyDimensions(event: FormEvent) { event.preventDefault(); if (dimensions.width >= 320 && dimensions.width <= 2560 && dimensions.height >= 320 && dimensions.height <= 1800) chooseViewport({ ...dimensions, id: 'custom', label: 'CUSTOM' }); }
  function compare(event: FormEvent) { event.preventDefault(); try { const url = new URL(comparisonInput, window.location.origin); if (url.origin !== window.location.origin || /^\/build/.test(url.pathname)) throw new Error(); setComparison(url.href); setMessage('User-supplied baseline URL. Production status is not independently verified.'); } catch { setMessage('Comparison requires a real same-origin URL outside /build. Cross-origin framing is blocked by the site security policy.'); } }
  function captureFacts() {
    const evidence = { route, viewport, at: new Date().toISOString(), branch: state.git?.branch ?? null, sha: state.git?.headSha ?? null, document: ready ? 'same-origin loaded' : 'unavailable', observations, inspected, accessibility: a11y, screenshot: 'unavailable' };
    const url = URL.createObjectURL(new Blob([JSON.stringify(evidence, null, 2)], { type: 'application/json' })); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `knoux-preview-${Date.now()}.json`; anchor.click(); URL.revokeObjectURL(url); dispatch({ type: 'activity/record', message: 'Preview evidence metadata exported' });
  }
  // A generated artifact is previewable even when no project runtime is
  // connected. It renders in a sandbox without same-origin access, so model
  // output cannot reach the application's storage or DOM.
  const generatedArtifact = artifactFromPlan(state.engineering.plan?.generatedProject);
  if (generatedArtifact) {
    // The sandboxed artifact owns its isolated neutrals, including the white
    // iframe canvas. Do not replace them with the surrounding KNOUX theme.
    return <Pane
      title="Preview Studio"
      meta={<span>{viewport.width}×{viewport.height} · GENERATED ARTIFACT · rev {generatedArtifact.revision}</span>}
      actions={<Chips ariaLabel="Artifact device" options={[{ id: 'desktop', label: 'Desktop' }, { id: 'tablet', label: 'Tablet' }, { id: 'phone', label: 'Mobile' }]} value={viewport.id} onChange={(id) => {
        const selected = VIEWPORTS.find((item) => item.id === id);
        if (selected) dispatch({ type: 'preview/viewport', viewport: selected });
      }} />}
    >
      <div className="bo-preview"><div ref={stage} className="bo-preview__stage"><div className="bo-preview__scaled" data-portrait={viewport.height > viewport.width} style={{ width: viewport.width, height: viewport.height, transform: `scale(${scale})` }}>
        <iframe key={`${generatedArtifact.revision}-${state.preview.refreshKey}`} title="Generated artifact preview" srcDoc={generatedArtifact.html} sandbox="allow-scripts" referrerPolicy="no-referrer" style={{ width: viewport.width, height: viewport.height, border: 0, background: '#fff' }} onLoad={() => { setLoadedKey(loadKey); dispatch({ type: 'preview/readiness', readiness: 'ready', url: 'generated-artifact', route: `revision:${generatedArtifact.revision}` }); }} onError={() => { setLoadedKey(null); dispatch({ type: 'preview/readiness', readiness: 'error', url: 'generated-artifact', route: `revision:${generatedArtifact.revision}` }); }} />
      </div></div></div>
      <p className={styles.publicNote} role="status">Generated artifact · {generatedArtifact.files} file(s) · revision {generatedArtifact.revision} · sandboxed without same-origin access.</p>
    </Pane>;
  }
  if (state.adapter.capabilities['preview.live'] !== 'available' || !target) {
    const blocker = state.adapter.blockers['preview.live'] ?? 'No project runtime is available in this session.';
    if (!workspace) return <Pane title="Preview Studio"><Blocked title="NO ACTIVE RUNTIME" body={blocker} requirement="A real preview runtime is required." /></Pane>;
    const publicScale = Math.min(1, (availableWidth || 260) / publicViewport.width, 492 / publicViewport.height);
    const publicPortrait = publicViewport.height > publicViewport.width;
    return <Pane title="Preview Studio" meta={<span className={styles.runtimeBadge} data-state={showPublicStore ? 'public' : 'required'}>{showPublicStore ? 'PUBLIC STORE · NOT YOUR RUNTIME' : 'RUNTIME REQUIRED'}</span>}>
      {showPublicStore ? <div className={styles.publicToolbar}>
        <Chips ariaLabel="Public preview device" options={[{ id: 'desktop', label: 'Desktop' }, { id: 'tablet', label: 'Tablet' }, { id: 'phone', label: 'Mobile' }]} value={publicViewport.id} onChange={(id) => {
          const selected = VIEWPORTS.find((viewport) => viewport.id === id);
          if (selected) setPublicViewport(selected);
        }} />
        <button type="button" className="bo-chip" onClick={() => setPublicRefresh((n) => n + 1)}>Refresh public preview</button>
      </div> : null}
      <div className={styles.studioStage} ref={stage}>
        <div className={styles.platformGlow} aria-hidden="true" />
        {showPublicStore ? <div className={styles.publicScreen} data-portrait={publicPortrait} style={{ width: publicViewport.width * publicScale, height: publicViewport.height * publicScale }}>
            <iframe key={publicRefresh} src="/products" title="Public Store preview" sandbox="allow-same-origin" referrerPolicy="no-referrer" style={{ width: publicViewport.width, height: publicViewport.height, transform: `scale(${publicScale})` }} />
          </div>
          : <div className={styles.phone}>
              <div className={styles.phoneChrome} aria-hidden="true">
                <span className={styles.phoneDots} />
                <span className={styles.phoneUrl}>NO DOCUMENT LOADED</span>
                <span className={styles.phoneSize}>{viewport.width}×{viewport.height}</span>
              </div>
              <div className={styles.phoneEmpty}>
                <span aria-hidden="true" className={styles.phoneIcon}>
                  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="4.5" y="7.5" width="39" height="27" rx="4" stroke="currentColor" strokeWidth="1.4" opacity=".85" />
                    <path d="M4.5 13.5h39" stroke="currentColor" strokeWidth="1.1" opacity=".5" />
                    <path d="M18 40.5h12M24 34.5v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".75" />
                    <path d="M24 18l2.2 4.8L31 25l-4.8 2.2L24 32l-2.2-4.8L17 25l4.8-2.2z" fill="var(--gold)" opacity=".92" />
                  </svg>
                </span>
                <Blocked title="NO ACTIVE RUNTIME" body={blocker} requirement="Connect a project runtime to preview its output." />
              </div>
            </div>}
      </div>
      <div className={styles.studioFooter}>
        <button type="button" className="bo-chip" aria-pressed={showPublicStore} onClick={() => setShowPublicStore((open) => !open)}>
          {showPublicStore ? 'Close public preview' : 'Preview public Store'}
        </button>
        {state.access === 'refused' ? <Link href="/login?next=%2Fbuild">Sign in to inspect</Link> : null}
      </div>
      {showPublicStore ? <p className={styles.publicNote}>Public Store · {publicViewport.width} × {publicViewport.height} browser viewport</p> : null}
    </Pane>;
  }
  const currentChecks = currentWorkspaceVerificationChecks(state);
  const verifiedBuild = currentChecks.find((check) => check.id === 'build')?.status;
  const studioTools = <div className="dev-preview-modes" role="group" aria-label="Preview studio tools">{MODES.map((item) => <button type="button" key={item} aria-pressed={mode === item} onClick={() => setMode(item)}>{item}</button>)}</div>;
  const canvasControls = <details className="dev-preview-evidence"><summary>Canvas dimensions, zoom & reference</summary><form className="dev-preview-dimensions" onSubmit={applyDimensions}><label>Width<input aria-label="Preview width" type="number" min={320} max={2560} value={dimensions.width} onChange={(e) => setDimensions({ ...dimensions, width: Number(e.target.value) })} /></label><label>Height<input aria-label="Preview height" type="number" min={320} max={1800} value={dimensions.height} onChange={(e) => setDimensions({ ...dimensions, height: Number(e.target.value) })} /></label><button type="submit">APPLY SIZE</button><button type="button" onClick={() => chooseViewport({ ...viewport, width: viewport.height, height: viewport.width, id: 'rotated', label: 'ROTATED' })}>SWAP ORIENTATION</button></form><div className="dev-actions"><button type="button" aria-pressed={fit} onClick={() => setFit(true)}>FIT</button><button type="button" onClick={() => { setFit(false); setZoom(1); }}>100%</button><label>Zoom<input aria-label="Preview zoom" type="range" min={0.25} max={1.5} step={0.05} value={zoom} onChange={(e) => { setFit(false); setZoom(Number(e.target.value)); }} /></label></div><label className="dev-input-label">Approved reference screenshot<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setMessage('Choose a PNG, JPEG or WebP smaller than 5 MB.'); return; } const reader = new FileReader(); reader.onload = () => { setGhost(String(reader.result)); setOpacity(0.5); }; reader.readAsDataURL(file); }} /></label><div className="dev-actions">{[0, 0.25, 0.5, 0.75].map((value) => <button type="button" key={value} disabled={!ghost} title={!ghost ? 'Load a reference screenshot first.' : 'Reference overlay opacity'} aria-pressed={opacity === value} onClick={() => setOpacity(value)}>{value ? `${value * 100}%` : 'REFERENCE OFF'}</button>)}<button type="button" disabled={!ghost} title={!ghost ? 'Load a reference screenshot first.' : 'CSS difference blend of the reference pixels and preview'} aria-pressed={difference} onClick={() => setDifference((v) => !v)}>DIFFERENCE VIEW</button></div><form className="dev-preview-dimensions" onSubmit={compare}><label>Real baseline URL<input value={comparisonInput} onChange={(e) => setComparisonInput(e.target.value)} placeholder="Same-origin URL" /></label><button type="submit" disabled={!comparisonInput.trim()}>COMPARE URL</button><button type="button" disabled={!comparison} title="No baseline selected" onClick={() => setComparison(null)}>CLOSE COMPARISON</button></form></details>;
  const transferEvidence = workspace && <ol className={styles.transfer} aria-label="Code to preview evidence">
      <li><strong>Write</strong><small>{state.adapter.capabilities['project.write'] === 'available' ? 'Available' : 'Read only'}</small></li>
      <li data-state={verifiedBuild}><strong>Build</strong><small>{verifiedBuild ?? 'Unverified'}</small></li>
      <li><strong>Bundle</strong><small>Unreported</small></li>
      <li data-state={loaded ? 'ready' : undefined}><strong>Preview</strong><small>{loaded ? 'Document loaded' : 'Waiting'}</small></li>
    </ol>;
  const haloEvidence = <>
    <div className="dev-preview-halo"><span>VIEWPORT · {viewport.width}×{viewport.height}</span><span>CONSOLE ERRORS OBSERVED · {observations.filter((o) => o.kind === 'error').length}</span><span>RESOURCE FAILURES OBSERVED · {observations.filter((o) => o.kind === 'resource').length}</span><span>A11Y · {a11y ? 'DOM READ · AUDIT NOT RUN' : 'NOT MEASURED'}</span></div>
    <details className="dev-preview-evidence"><summary>Runtime & preview evidence</summary><dl className="bo-kv"><dt>Runtime URL</dt><dd>{target}</dd><dt>Source</dt><dd>This deployment itself, independently of imported project runtime state.</dd><dt>Inspection</dt><dd>{ready ? 'Same-origin document readable' : 'Unavailable until loaded'}</dd><dt>Component source mapping</dt><dd>SOURCE MAPPING UNAVAILABLE</dd><dt>Verification</dt><dd>{currentChecks.map((c) => `${c.id}: ${c.status}`).join(', ') || 'NOT RUN FOR CURRENT CLEAN CHECKOUT'}</dd></dl></details>
  </>;
  return <Pane title="Preview Studio" meta={<span className={styles.runtimeBadge} data-state={loaded ? 'ready' : 'pending'}>{viewport.width}×{viewport.height} · {loaded ? ready ? 'SAME-ORIGIN LOADED' : 'DOCUMENT LOADED' : 'LOAD UNMEASURED'}</span>} actions={<button className="bo-chip" type="button" aria-pressed={inspecting} disabled={!ready} title={!ready ? 'Inspection requires a loaded same-origin document.' : 'Arm DOM inspection'} onClick={() => setInspecting((value) => !value)}>INSPECT</button>}>
    {!workspace && studioTools}
    {/* VISUAL_R3 §4 #7. The direction control lives in its own visible bar, not
        inside the wrapped chip bars: the R3 Studio hides those (`display:none`
        on .bo-splitbar) to protect the fixed frame, which had left the flip
        reachable only in the legacy split view. It is rendered in every layout
        so the control exists wherever a preview exists. */}
    <div className="dev-dir-flip" role="group" aria-label="Preview document direction">
      <span className="dev-dir-flip__label">DOCUMENT DIRECTION</span>
      <button type="button" className="bo-chip" aria-pressed={docDir === 'ltr'} disabled={!ready} title={!ready ? 'A loaded same-origin document is required.' : 'Render the previewed document left-to-right'} onClick={() => { setDocDir('ltr'); dispatch({ type: 'activity/record', message: 'Preview document direction: LTR' }); }}>LTR</button>
      <button type="button" className="bo-chip" aria-pressed={docDir === 'rtl'} disabled={!ready} title={!ready ? 'A loaded same-origin document is required.' : 'Render the previewed document right-to-left'} onClick={() => { setDocDir('rtl'); dispatch({ type: 'activity/record', message: 'Preview document direction: RTL' }); }}>RTL</button>
    </div>
    <div className={workspace ? styles.runtimeToolbar : 'bo-splitbar'}>
      {workspace ? <label>Preview route<select value={route} onChange={(event) => chooseRoute(event.currentTarget.value)}>
        {!routes.includes(route) && <option value={route}>{route}</option>}
        {routes.map((item) => <option key={item} value={item}>{item}</option>)}
      </select></label> : <Chips ariaLabel="Preview route" options={routes.map((item) => ({ id: item, label: item }))} value={route} onChange={chooseRoute} />}
      <button type="button" className="bo-chip" onClick={() => { setReadyKey(null); setLoadedKey(null); dispatch({ type: 'preview/refresh' }); }}>REFRESH</button>
    </div>
    {/* The compact tool strip carries the three primary viewports (desktop,
        tablet, mobile); the full eight-chip constellation is reserved for the
        panoramic cinematic preview where it has room for every size. */}
    <div className="dev-viewport-constellation"><Chips ariaLabel="Preview viewport" options={((cinematic || workspace) ? VIEWPORTS.filter((v) => ['desktop', 'tablet', 'phone'].includes(v.id)) : VIEWPORTS).map((v) => ({ id: v.id, label: v.id === 'phone' && (cinematic || workspace) ? 'MOBILE' : v.label }))} value={viewport.id} onChange={(id) => { const found = VIEWPORTS.find((v) => v.id === id); if (found) chooseViewport(found); }} />{cinematic ? <Chips ariaLabel="Additional preview viewports" options={VIEWPORTS.filter((v) => !['desktop', 'tablet', 'phone'].includes(v.id)).map((v) => ({ id: v.id, label: `${v.width}` }))} value={viewport.id} onChange={(id) => { const found = VIEWPORTS.find((v) => v.id === id); if (found) chooseViewport(found); }} /> : null}</div>
    {!workspace && canvasControls}
    {mode === 'ROUTE ATLAS' ? <section className="dev-route-atlas" aria-label="Route atlas">{routes.map((item) => <button type="button" key={item} onClick={() => chooseRoute(item)} aria-pressed={route === item}><span>◌ {item}</span><small>{routeFacts[item] ?? 'NOT LOADED IN THIS SESSION'}</small></button>)}</section> : null}
    <div className="bo-preview"><div ref={stage} className="bo-preview__stage"><div className="bo-preview__scaled" data-portrait={viewport.height > viewport.width} style={{ width: viewport.width * scale, height: viewport.height * scale }}><div className="bo-preview__frame" style={{ width: frameW, height: frameH, transform: compactFit ? undefined : `scale(${scale})`, position: 'relative' }}><iframe key={`${target}-${state.preview.refreshKey}`} ref={frame} src={target} title={`Live preview of ${route}`} data-device-width={viewport.width} data-device-height={viewport.height} width={compactFit ? frameW : viewport.width} height={compactFit ? frameH : viewport.height} style={{ width: compactFit ? frameW : viewport.width, height: compactFit ? frameH : viewport.height }} sandbox="allow-same-origin allow-scripts allow-popups" referrerPolicy="no-referrer" onLoad={() => { let readable = false; try { const doc = frame.current?.contentDocument; readable = !!doc?.body && doc.location.origin === window.location.origin; } catch { /* browser origin restriction */ } setLoadedKey(loadKey); setReadyKey(readable ? loadKey : null); dispatch({ type: 'preview/readiness', readiness: 'ready', url: target, route }); setFrameLoad((n) => n + 1); setInspected(null); setA11y(null); setObservations([]); setRouteFacts((old) => ({ ...old, [route]: readable ? 'SAME-ORIGIN LOADED · HTTP STATUS UNMEASURED' : 'DOCUMENT LOADED · INSPECTION BLOCKED BY ORIGIN POLICY' })); }} onError={() => { setLoadedKey(null); setReadyKey(null); dispatch({ type: 'preview/readiness', readiness: 'error', url: target, route }); }} />{ghost && opacity > 0 ? <div className="dev-reference-ghost" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity, backgroundImage: `url(${ghost})`, backgroundSize: '100% 100%', mixBlendMode: difference ? 'difference' : 'normal' }} aria-label="Reference ghost overlay" /> : null}</div></div></div>
      {workspace ? <details className={styles.instruments}>
        <summary>Studio states, canvas, zoom &amp; receipts</summary>
        <div className={styles.instrumentBody}>
          {transferEvidence}
          <div className={styles.inspectorControls}>{studioTools}{canvasControls}</div>
          {haloEvidence}
        </div>
      </details> : <>{transferEvidence}{workspace && <div className={styles.inspectorControls}>{studioTools}{canvasControls}</div>}</>}
      {mode === 'RESPONSIVE LAB' ? <Section label="Responsive sweep"><p className="bo-note">Three real same-origin documents. Route is synchronized; scroll synchronization uses relative document position.</p><button type="button" className="bo-chip" aria-pressed={syncScroll} onClick={() => setSyncScroll((v) => !v)}>SYNC SCROLL</button><span className="dev-tag">SYNC ROUTE · {route}</span><div className="dev-responsive-sweep">{[VIEWPORTS[1], VIEWPORTS[4], VIEWPORTS[6]].map((v, i) => <div key={`${v.id}-${state.preview.refreshKey}`}><strong>{v.label} · {v.width}</strong><div style={{ width: 260, height: v.height * (260 / v.width), position: 'relative', overflow: 'hidden' }}><iframe ref={(element) => { sweepFrames.current[i] = element; }} title={`Responsive sweep ${v.label}`} src={target} width={v.width} height={v.height} style={{ width: v.width, height: v.height, transform: `scale(${260 / v.width})`, transformOrigin: 'top left' }} sandbox="allow-same-origin allow-scripts" onLoad={() => setSweepLoad((n) => n + 1)} /></div></div>)}</div></Section> : null}
      {comparison ? <Section label="User-supplied baseline comparison"><p className="bo-note">Current above · baseline below. Baseline production status is unverified.</p><iframe title="User-supplied comparison baseline" src={comparison} width="100%" height={400} sandbox="allow-same-origin allow-scripts" /></Section> : null}
      {inspecting ? <Section label="DOM inspector">{inspected ? <dl className="bo-kv"><dt>Element</dt><dd>{inspected.tag}</dd><dt>Id</dt><dd>{inspected.id}</dd><dt>Classes</dt><dd>{inspected.classes}</dd><dt>Role</dt><dd>{inspected.role}</dd><dt>Accessible name approximation</dt><dd>{inspected.name || 'NONE'}</dd><dt>Box</dt><dd>{inspected.box}</dd>{inspected.styles.map((s) => <div key={s.property} style={{ display: 'contents' }}><dt>{s.property}</dt><dd>{s.value}</dd></div>)}</dl> : <p>Click an element in the loaded same-origin frame.</p>}<p className="bo-note">SOURCE MAPPING UNAVAILABLE · DOM facts only.</p></Section> : null}
      {mode === 'ACCESSIBILITY' ? <Section label="Accessibility lens"><button type="button" className="bo-chip" disabled={!ready} title="Requires same-origin access" onClick={() => { const doc = frame.current?.contentDocument; if (!doc) return; setA11y(Array.from(doc.querySelectorAll('h1,h2,h3,h4,h5,h6,main,nav,header,footer,[role],a[href],button,input,select,textarea,[tabindex]')).slice(0, 150).map((element) => ({ tag: element.tagName.toLowerCase(), role: domRole(element), name: domName(element) }))); }}>READ SEMANTIC DOM</button><p className="bo-note">Heading hierarchy, landmarks and focusable candidates · accessible names are DOM approximations. Automated axe has not run here. No pass/fail is claimed.</p>{a11y?.map((item, i) => <div key={i} className="dev-semantic-row"><code>{item.tag}</code><span>{item.role}</span><span>{item.name || 'NAME UNDECLARED'}</span></div>)}</Section> : null}
      {mode === 'CONSOLE' ? <Section label="Preview console & resource health"><p className="bo-note">{ready ? 'Listening since this document loaded. Earlier bootstrap messages and HTTP response codes are not observed.' : 'Same-origin console unavailable.'}</p><button type="button" className="bo-chip" disabled={!observations.length} title="No captured messages" onClick={() => setObservations([])}>CLEAR CAPTURED MESSAGES</button>{observations.length ? observations.map((entry, i) => <div key={`${entry.id}-${i}`} className="dev-console-line"><time>{entry.at}</time><strong>{entry.kind.toUpperCase()}</strong><span>{entry.message}</span></div>) : <p>No messages captured since instrumentation attached.</p>}</Section> : null}
      {mode === 'EVIDENCE' ? <Section label="Evidence capture"><button type="button" className="bo-chip" disabled={!ready || !state.preferences.evidence} title={!ready ? 'A loaded same-origin document is required.' : !state.preferences.evidence ? 'Enable evidence exports in settings.' : 'Download measured metadata as JSON'} onClick={captureFacts}>EXPORT EVIDENCE METADATA</button><button type="button" className="bo-chip" disabled title="No authenticated bridge screenshot writer is installed. Browser metadata export does not capture pixels.">CAPTURE SCREENSHOT TO PROJECT</button><p className="bo-note">Branch, SHA, route, viewport and observed DOM facts. Screenshots need a trusted capture adapter and dedicated evidence directory.</p></Section> : null}
      {!workspace ? haloEvidence : null}
      {message ? <p role="status" className="bo-note">{message}</p> : null}
    </div>
  </Pane>;
}
