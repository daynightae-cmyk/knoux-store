'use client';

/**
 * Application Hub — Build screen 01 (reference 08).
 *
 * One composed operating surface, never a scrolling page: the Application
 * Orbit owns the left field, the Product Registry and its inspector own the
 * right pane, and a single bottom rail carries the registry's own facts plus
 * the one workspace action. Every station is a route from the canonical Build
 * registry and every product value is read from `@/data/software`; nothing here
 * invents a count, a status, a version or a runtime reading.
 */
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { softwareProducts, type SoftwareProduct } from '@/data/software';
import type { EntityStatus } from '@/lib/entities';
import { ParticleMark } from '@/components/brand/ParticleMark';
import { DevEmpty, DevPanel } from './DevUI';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { BUILD_ROUTES } from '@/lib/build/routes';
import styles from './application-hub.module.css';
import { BuildStage } from './BuildStage';
import operational from './operational-v3.module.css';

type HubTool = { label: string; description: string; href: string; icon: string; action: string; x: number; y: number; station?: string };

/**
 * The eight stations of reference 08, each bound to a route that exists.
 *
 * The reference mockup named a few stations after screens this product does
 * not have (`Model Builder`, `Analytics`). The destinations stay real: a
 * station is only listed when a working route can carry it, and its wording
 * describes what that route actually does.
 */
const HUB_TOOLS: readonly HubTool[] = [
  { label: 'AI Command Center', description: 'Route, monitor, and optimize AI models.', href: BUILD_ROUTES.aiControl, action: 'Open', x: 50, y: 11, icon: 'M8 6l-5 6 5 6M16 6l5 6-5 6M13 4l-2 16' },
  { label: 'Model Discovery', description: 'Find and explore AI models.', href: BUILD_ROUTES.models, action: 'Open', x: 23, y: 27, icon: 'm12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5' },
  { label: 'Model Routing', description: 'Score-based routing with policies and fallbacks.', href: BUILD_ROUTES.modelRouting, action: 'Open', x: 77, y: 27, icon: 'M6 4v6a4 4 0 0 0 4 4h4m0 0-3-3m3 3-3 3M6 20v-2m12-14v4m0 0a3 3 0 1 0 0 .01' },
  { label: 'Providers', description: 'Configure and manage model providers.', href: BUILD_ROUTES.providers, action: 'Open', x: 15, y: 53, icon: 'M9 3v5m6-5v5M7 8h10v4a5 5 0 0 1-10 0Zm5 9v4' },
  { label: 'Docs & Knowledge', description: 'Access documentation and guides.', href: BUILD_ROUTES.docs, action: 'Open', x: 85, y: 53, icon: 'M6 3h9l4 4v14H6Zm9 0v4h4M9 12h7M9 16h7' },
  { label: 'Engineering', description: 'Advanced tools and utilities.', href: BUILD_ROUTES.engineering, action: 'Open', x: 23, y: 79, icon: 'M4 5h16v14H4Zm3 4 3 3-3 3m5 0h5' },
  { label: 'Pipeline', description: 'Build, test, and verify a project.', href: BUILD_ROUTES.pipeline, action: 'Launch', station: 'build', x: 77, y: 79, icon: 'm12 3 4 2.3v4.6L12 12l-4-2.1V5.3Zm-6 8 4 2.3v4.6L6 20l-4-2.1v-4.6Zm12 0 4 2.3v4.6L18 20l-4-2.1v-4.6Z' },
  { label: 'Settings', description: 'Configure your environment.', href: BUILD_ROUTES.settings, action: 'Open', x: 50, y: 91, icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8.5 4-2.1-.6a6.6 6.6 0 0 0-.6-1.5l1.1-1.9-1.9-1.9-1.9 1.1a6.6 6.6 0 0 0-1.5-.6L13 4.5h-2l-.6 2.1a6.6 6.6 0 0 0-1.5.6L7 6.1 5.1 8l1.1 1.9a6.6 6.6 0 0 0-.6 1.5l-2.1.6v2l2.1.6c.15.53.35 1.03.6 1.5L5.1 18 7 19.9l1.9-1.1c.47.25.97.45 1.5.6l.6 2.1h2l.6-2.1a6.6 6.6 0 0 0 1.5-.6l1.9 1.1 1.9-1.9-1.1-1.9c.25-.47.45-.97.6-1.5l2.1-.6Z' },
];

const FAMILY_ICONS: Record<string, string> = {
  'Windows Intelligence': '✦',
  'Engineering Tooling': '⬡',
  'System Maintenance': '⚙',
  'File Management': '▤',
  'Capture & Media': '◉',
  'Developer Productivity': '⌁',
};

/**
 * Publication states come from `EntityStatus`, so the tone map covers every
 * value the registry can actually hold. A state is never restyled into a
 * stronger claim than the data makes.
 */
const STATUS_TONE: Record<EntityStatus, 'ready' | 'candidate' | 'working' | 'research'> = {
  canonical: 'ready',
  active: 'ready',
  service: 'ready',
  'release-candidate': 'candidate',
  'in-development': 'working',
  planned: 'working',
  research: 'research',
};

function statusLabel(status: EntityStatus) {
  return status.replaceAll('-', ' ');
}

function ProductPreview({ product }: { product: SoftwareProduct }) {
  const stage = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(1, (width || 900) / 900, 420 / 600);
  return <div className="dev-app-preview"><div ref={stage} className="dev-app-preview__stage"><div style={{ width: 900 * scale, height: 600 * scale }}><iframe src={`/products/${product.slug}`} title={`Product page preview for ${product.name}`} loading="lazy" sandbox="allow-same-origin allow-scripts allow-popups" style={{ width: 900, height: 600, border: 0, transform: `scale(${scale})`, transformOrigin: 'top left' }} /></div></div><p className="dev-note">Live preview of this deployment&apos;s product dossier. This does not establish that a separate product runtime is online.</p><Link href={`/products/${product.slug}`}>OPEN PRODUCT PAGE ↗</Link></div>;
}

export function AppsPage() {
  const { state, dispatch } = useBuildWorkspace();
  const params = useSearchParams();
  const requested = params.get('product');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState('all');
  const [layout, setLayout] = useState<'grid' | 'list'>('list');
  const [tab, setTab] = useState<'overview' | 'preview'>('overview');
  /* Narrow viewports cannot carry a legible orbit and a legible registry at the
     same time, so the operator switches between them inside the same shell
     instead of the page becoming one long scroll. Wide screens render both
     zones and never show the switch. */
  const [zone, setZone] = useState<'orbit' | 'registry'>('orbit');
  /* The inspector is a real panel, not a permanent tax on the list: folding it
     away hands the whole card back to the registry without losing the
     selection. */
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const toolsDrawer = useRef<HTMLDetailsElement>(null);
  const registryScroll = useRef<HTMLDivElement>(null);
  /*
   * The workspace tools orbit is part of this page, not a hidden extra. On a
   * wide screen it starts open so the management workspace reads as one
   * composition; on a phone it stays a disclosure so the registry is not
   * pushed below a stage the operator has to open first. The visitor keeps
   * control either way: this only decides the initial state, never forces it
   * back open.
   */
  useEffect(() => {
    const drawer = toolsDrawer.current;
    if (!drawer) return;
    const wide = matchMedia('(min-width: 1280px)');
    const apply = () => { if (wide.matches && !drawer.open) drawer.open = true; };
    apply();
    wide.addEventListener('change', apply);
    return () => wide.removeEventListener('change', apply);
  }, []);
  const reduced = state.preferences.motion === 'reduced';
  const selected = softwareProducts.find((product) => product.id === selectedId) ?? softwareProducts.find((product) => product.slug === requested) ?? softwareProducts[0];
  const families = useMemo(() => [...new Set(softwareProducts.map((product) => product.family))], []);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return softwareProducts.filter((product) => {
      if (family !== 'all' && product.family !== family) return false;
      if (!needle) return true;
      return [product.name, product.tagline, product.family, product.code, ...product.searchTerms].join(' ').toLowerCase().includes(needle);
    });
  }, [query, family]);

  /* Facts for the bottom rail, derived from the registry itself. The reference
     shows a marketing count and unmeasured capability claims; this screen only
     states what the data actually carries. */
  const facts = useMemo(() => ({
    total: softwareProducts.length,
    families: families.length,
    evidenced: softwareProducts.filter((product) => product.evidence.length > 0).length,
    versioned: softwareProducts.filter((product) => Boolean(product.version)).length,
    declaredPreviews: softwareProducts.filter((product) => Boolean(product.liveUrl)).length,
  }), [families.length]);

  function select(product: SoftwareProduct) {
    setSelectedId(product.id);
    setTab('overview');
  }

  /* Selecting from the grid must not leave the chosen row out of sight: the
     registry keeps its own scroll, so bring the selection back into it. */
  useEffect(() => {
    const container = registryScroll.current;
    if (!container || !selected) return;
    const row = container.querySelector<HTMLElement>(`[data-product-id="${selected.id}"]`);
    row?.scrollIntoView({ block: 'nearest' });
  }, [selected, layout, family, query]);

  const inspector = (
    <DevPanel title="Product inspector" className={styles.inspector}>
      <div className="dev-app-tabs">
        <button type="button" aria-pressed={tab === 'overview'} onClick={() => setTab('overview')}>OVERVIEW</button>
        <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>PREVIEW</button>
      </div>
      {tab === 'preview' ? <ProductPreview product={selected} /> : (
        <div className="dev-app-detail">
          <span className="dev-mini-label">{selected.code} / {selected.family.toUpperCase()}</span>
          <h2>{selected.name}</h2>
          <p>{selected.statement}</p>
          <dl className="dev-kv"><dt>Status</dt><dd>{statusLabel(selected.status)}</dd><dt>Platform</dt><dd>{selected.platform}</dd><dt>Version</dt><dd>{selected.version ?? 'NOT DECLARED'}</dd><dt>Evidence</dt><dd>{selected.evidence.map((item) => item.source).join(', ')}</dd></dl>
          <h3>Stated limitations</h3>
          <ul>{selected.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
          <div className="dev-actions"><Link href={`/products/${selected.slug}`}>VIEW PRODUCT ↗</Link><a href={selected.repository} target="_blank" rel="noreferrer">OPEN REPOSITORY ↗</a>{selected.liveUrl ? <a href={selected.liveUrl} target="_blank" rel="noreferrer">DECLARED PREVIEW ↗</a> : null}</div>
        </div>
      )}
    </DevPanel>
  );

  const rows = visible.length ? visible.map((product) => (
    <button
      type="button"
      key={product.id}
      data-product-id={product.id}
      className={styles.productRow}
      data-tone={STATUS_TONE[product.status]}
      aria-pressed={selected.id === product.id}
      onClick={() => select(product)}
    >
      <span className={styles.rowGlyph} aria-hidden="true">{FAMILY_ICONS[product.family] ?? '◇'}</span>
      <span className={styles.rowBody}>
        <strong>{product.name}</strong>
        <small>{product.tagline}</small>
        <span className={styles.rowMeta}>
          <span>{product.version ? `v${product.version}` : 'VERSION NOT DECLARED'}</span>
          <i aria-hidden="true">•</i>
          <span>{product.family.toUpperCase()}</span>
        </span>
      </span>
      <span className={styles.rowState}>
        <span className={styles.statusDot} aria-hidden="true" />
        {statusLabel(product.status)}
      </span>
      <span className={styles.rowAction} aria-hidden="true">Inspect →</span>
    </button>
  )) : <DevEmpty title="NO MATCHING PRODUCTS" body="Try another name, capability or family from the verified registry." />;

  return (
    <div className={`dev-route ${operational.page} ${styles.page}`} data-reduced={reduced ? '' : undefined}>
      <BuildStage
        variant="apps"
        kicker="APPS / APPLICATION HUB"
        title="Application Hub"
        lede="Discover, launch, and manage KNOuX applications. Build, analyse, and operate across your engineering environment."
      >
        <div className={styles.hub} data-zone={zone}>
          <div className={styles.hubMain}>
            <div className={styles.zoneSwitch} role="group" aria-label="Application Hub zone">
              <button type="button" aria-pressed={zone === 'orbit'} onClick={() => setZone('orbit')}>
                <span aria-hidden="true">◉</span>Orbit
              </button>
              <button type="button" aria-pressed={zone === 'registry'} onClick={() => setZone('registry')}>
                <span aria-hidden="true">▤</span>Registry
              </button>
            </div>
            {/* Reference 08 presents the orbital hub as the primary Application
                Hub view, not a collapsed drawer. It opens by default; the orbit
                carries the eight real build-tool stations around the particle
                core. The drawer is also wired to the responsive effect above, so
                a wide screen can bring it forward without a second control. */}
            <details ref={toolsDrawer} className={styles.toolsDrawer} open>
              <summary>Application hub</summary>
              <nav className={styles.orbitStage} aria-label="Workspace tools">
                <svg className={styles.connectors} data-connectors="" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="none" aria-hidden="true">
                  <ellipse cx="500" cy="300" rx="330" ry="240" stroke="var(--gold)" strokeOpacity=".42" strokeWidth="1.4" strokeDasharray="3 7" transform="rotate(-16 500 300)" />
                  <ellipse cx="500" cy="300" rx="386" ry="196" stroke="var(--brand)" strokeOpacity=".26" strokeWidth="1" strokeDasharray="2 8" transform="rotate(12 500 300)" />
                  <ellipse cx="500" cy="300" rx="250" ry="182" stroke="var(--text-1)" strokeOpacity=".14" strokeWidth="1" strokeDasharray="1 9" />
                  {HUB_TOOLS.map((tool) => {
                    const tx = tool.x * 10;
                    const ty = tool.y * 6;
                    const mx = (500 + tx) / 2;
                    return (
                      <g key={tool.href}>
                        <path d={`M500 300 Q ${mx} ${ty} ${tx} ${ty}`} stroke="var(--brand)" strokeOpacity=".34" strokeWidth="1" strokeDasharray="4 6" />
                        <circle data-node cx={mx} cy={(300 + ty) / 2 + (ty - 300) / 8} r="3.4" fill="var(--gold)" opacity=".85" />
                        <circle cx={mx} cy={(300 + ty) / 2 + (ty - 300) / 8} r="1.5" fill="var(--text-1)" />
                      </g>
                    );
                  })}
                </svg>
                <div className={styles.core} data-core="">
                  <ParticleMark patternId="application-hub-mark" className={styles.coreMark} dense />
                  <strong>KNOUX APPS</strong>
                  <small>BUILD · RUN · DEPLOY</small>
                </div>
                {HUB_TOOLS.map((tool, index) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className={styles.station}
                    data-station={tool.station ?? tool.label.toLowerCase()}
                    style={{ '--orbit-x': `${tool.x}%`, '--orbit-y': `${tool.y}%`, '--orbit-index': index } as CSSProperties}
                  >
                    <span className={styles.stationIcon} aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={tool.icon} /></svg>
                    </span>
                    <span className={styles.stationText}><strong>{tool.label}</strong><small>{tool.description}</small></span>
                    <span className={styles.stationOpen}>{tool.action} <span aria-hidden="true">{tool.action === 'Launch' ? '▸' : '↗'}</span></span>
                  </Link>
                ))}
                <div className={styles.vapor} aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
                    <span key={i} className={styles.wisp} data-wisp="" style={{ left: `${12 + (i * 13) % 78}%`, top: `${26 + (i * 17) % 60}%`, animationDelay: `${i * 900}ms`, animationDuration: `${13 + (i % 5) * 2.5}s`, width: `${26 + (i % 4) * 16}px`, height: `${26 + (i % 4) * 16}px` }} />
                  ))}
                </div>
              </nav>
            </details>

            <div className={styles.registryPane}>
              <div className={styles.toolbar}>
                <div className={styles.tabs} role="group" aria-label="Product families">
                  <button type="button" aria-pressed={family === 'all'} onClick={() => setFamily('all')}>
                    <span aria-hidden="true">▦</span>All apps
                  </button>
                  {families.map((item) => (
                    <button key={item} type="button" aria-pressed={family === item} onClick={() => setFamily(item)}>
                      <span aria-hidden="true">{FAMILY_ICONS[item] ?? '◇'}</span>{item}
                    </button>
                  ))}
                </div>
                <div className={styles.toolbarRight}>
                  <div className={styles.search}>
                    <span aria-hidden="true">⌕</span>
                    <label className="dev-visually-hidden" htmlFor="dev-app-search">Search apps, capabilities, or keywords</label>
                    <input id="dev-app-search" className={styles.searchInput} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search apps, capabilities, or keywords…" />
                  </div>
                  <div className={styles.viewToggle} role="group" aria-label="Registry layout">
                    <button type="button" aria-pressed={layout === 'grid'} aria-label="Grid view" onClick={() => setLayout('grid')}>
                      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="6" height="6" rx="1" /><rect x="9" y="1" width="6" height="6" rx="1" /><rect x="1" y="9" width="6" height="6" rx="1" /><rect x="9" y="9" width="6" height="6" rx="1" /></svg>
                    </button>
                    <button type="button" aria-pressed={layout === 'list'} aria-label="List view" onClick={() => setLayout('list')}>
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.registryCard} data-inspector={inspectorOpen ? 'open' : 'closed'}>
                <div className={styles.registryHead}>
                  <span className={styles.registryStar} aria-hidden="true">✦</span>
                  <span className={styles.registryHeading}>
                    <h2>Product registry</h2>
                    <p>The verified KNOuX application registry, read from source.</p>
                  </span>
                  <span className={styles.registryCount} dir="ltr">{visible.length} OF {facts.total} · RUNTIME STATE NOT MEASURED</span>
                  <button
                    type="button"
                    className={styles.inspectorToggle}
                    aria-expanded={inspectorOpen}
                    onClick={() => setInspectorOpen((open) => !open)}
                  >
                    {inspectorOpen ? 'Hide inspector' : 'Show inspector'}
                  </button>
                </div>

                <div ref={registryScroll} className={styles.registryScroll} data-layout={layout}>
                  {layout === 'list' ? (
                    <div className={styles.productRows} role="group" aria-label="Published products">{rows}</div>
                  ) : (
                    <div className={styles.productGrid} role="group" aria-label="Published products">
                      {visible.length ? visible.map((product) => (
                        <button type="button" key={product.id} data-product-id={product.id} className={styles.productCard} data-tone={STATUS_TONE[product.status]} aria-pressed={selected.id === product.id} onClick={() => select(product)}>
                          <header><strong>{product.name}</strong><span>{product.code}</span></header>
                          <small>{product.tagline}</small>
                          <em>{product.family.toUpperCase()}</em>
                        </button>
                      )) : <DevEmpty title="NO MATCHING PRODUCTS" body="Try another name, capability or family from the verified registry." />}
                    </div>
                  )}
                </div>

                {inspector}
              </div>

              {/* Local projects are a separate truth from the published registry
                  and are only stated when the paired bridge actually reports
                  them; an empty session renders no panel rather than a promise. */}
              {state.recentProjects.length ? (
                <details className={styles.localProjects} open>
                  <summary>Local workspace projects · {state.recentProjects.length}</summary>
                  <div className={styles.localBody}>
                    <p className="dev-note">Separate from the published KNOuX product registry. Local projects require their paired bridge.</p>
                    <div className="dev-list">
                      {state.recentProjects.map((project) => (
                        <button type="button" key={project.path} onClick={() => dispatch({ type: 'project/activate', path: project.path, name: project.name })}>{project.name} · {project.path}</button>
                      ))}
                    </div>
                    <div className="dev-actions"><Link href={BUILD_ROUTES.pipeline}>Inspect build activity ↗</Link><Link href={BUILD_ROUTES.deployments}>Inspect deployments ↗</Link></div>
                  </div>
                </details>
              ) : null}
            </div>
          </div>

          <section className={styles.rail} aria-label="Registry summary and workspace action">
            <p className={styles.railLead}>
              <span className={styles.railIcon} aria-hidden="true">ⓘ</span>
              <span>
                <strong>{facts.total} registry applications across {facts.families} families</strong>
                <small>Discover, inspect, and launch from the verified KNOuX registry.</small>
              </span>
            </p>
            <ul className={styles.railFacts}>
              <li><span aria-hidden="true">✦</span><strong>{facts.evidenced} evidence-linked</strong><small>Entries cite repository sources</small></li>
              <li><span aria-hidden="true">◈</span><strong>{facts.versioned} declared versions</strong><small>Others state no version</small></li>
              <li><span aria-hidden="true">◉</span><strong>{facts.declaredPreviews} declared previews</strong><small>Published by the repository</small></li>
            </ul>
            <Link className={styles.railCta} href={BUILD_ROUTES.workspacePreview}>
              <span aria-hidden="true">▸</span>Open Build workspace
            </Link>
          </section>
        </div>
      </BuildStage>
    </div>
  );
}
