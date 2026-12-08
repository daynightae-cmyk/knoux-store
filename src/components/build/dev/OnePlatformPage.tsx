'use client';

/**
 * One Platform — NSIS reference 82227, preserved at /build/platform.
 *
 * The whole page is the reference composition, rendered as code: nebula
 * gradients, seeded starfield (the shell's dev-cosmic-field canvas), SVG
 * orbital rings with light nodes, raised glass destinations and the Earth
 * horizon. Every glass card is a link to the live workspace surface it names,
 * carrying the door's measured capability reading from the canonical workspace
 * state — no counts, statuses or release values are invented; an unmeasured
 * surface says so.
 */
import Link from 'next/link';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { currentWorkspaceVerificationChecks, currentBuildReceipt } from './verification-results';
import { platformRuntime, REFUSED_NOTICE } from '@/lib/build/platform-runtime';
import { ParticleMark } from '@/components/brand/ParticleMark';
import { BuildStatusBar } from './BuildCommandRails';
import { buildCommandCards } from './build-command-facts';
import { BuildStarfield } from './BuildStarfield';
import s from './one-platform.module.css';

const CARDS = [
  { id: 'apps', title: 'Apps', body: 'Build and operate applications.', href: '/build/apps', icon: 'M8 6l-5 6 5 6M16 6l5 6-5 6M13 4l-2 16' },
  { id: 'discovery', title: 'Model Discovery', body: 'Find and evaluate models.', href: '/build/ai/models', icon: 'm12 3 9 5-9 5-9-5Z M3 13l9 5 9-5 M3 17l9 5 9-5' },
  // The reference draws the routing card as a two-branch node graph.
  { id: 'routing', title: 'Model Routing', body: 'Route with policies and fallbacks.', href: '/build/ai/router', icon: 'M5 12h5m0 0V7h5m-5 5v5h5M17 5.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8ZM17 15.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8ZM5 10.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z' },
  { id: 'providers', title: 'Providers', body: 'Connect and manage model providers.', href: '/build/providers', icon: 'M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0Z M12 16v5' },
  { id: 'docs', title: 'Docs & Knowledge', body: 'Project documentation and runbooks.', href: '/build/docs', icon: 'M6 3h9l4 4v14H6Z M15 3v4h4 M9 11h7M9 15h7' },
  { id: 'services', title: 'Services', body: 'Composable platform services.', href: '/build/services', icon: 'M4 6l5 6-5 6M12 18h8' },
  { id: 'deployments', title: 'Deployments', body: 'Build, test, and release across environments.', href: '/build/deployments', icon: 'M12 2l4 2.2v4.4L12 10.8 8 8.6V4.2Z M8 4.2l4 2.2 4-2.2M12 6.4v4.4 M7.5 11l4 2.2v4.4l-4 2.2-4-2.2v-4.4Z M3.5 13.2l4 2.2 4-2.2M7.5 15.4v4.4 M16.5 11l4 2.2v4.4l-4 2.2-4-2.2v-4.4Z M12.5 13.2l4 2.2 4-2.2M16.5 15.4v4.4' },
  // The reference draws Control as a solid cog silhouette.
  { id: 'control', title: 'Control', body: 'Configure, monitor, and manage your environment.', href: '/build/settings', solid: true, icon: 'M10.6 2.5h2.8l.5 2.3 1.7.7 2-1.3 2 2-1.3 2 .7 1.7 2.3.5v2.8l-2.3.5-.7 1.7 1.3 2-2 2-2-1.3-1.7.7-.5 2.3h-2.8l-.5-2.3-1.7-.7-2 1.3-2-2 1.3-2-.7-1.7-2.3-.5v-2.8l2.3-.5.7-1.7-1.3-2 2-2 2 1.3 1.7-.7Z M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z' },
] as const;

/** Light nodes on the reference orbits (viewBox 1400×620, core at 700×310). */
const NODES: ReadonlyArray<readonly [number, number]> = [
  [236, 208], [480, 128], [920, 128], [1164, 208],
  [150, 330], [1250, 330], [268, 452], [1132, 452],
  [452, 528], [948, 528], [700, 66], [700, 556],
  [340, 330], [1060, 330],
];

/* One short word per door, so the card carries the measured state without a
   paragraph. These are the platform readings, not new claims. */
const STATE_LABELS = {
  measured: 'MEASURED',
  refused: 'SIGN-IN',
  blocked: 'BLOCKED',
  unconfigured: 'SETUP',
  'not-run': 'NOT RUN',
  unmeasured: 'UNMEASURED',
} as const;

/* A deterministic sky, so server and client paint the same stars. */
const STARS = Array.from({ length: 58 }, (_, index) => ({
  left: ((index * 41 + 13) % 100),
  top: ((index * 29 + 17) % 100),
  size: index % 13 === 0 ? 3 : index % 6 === 0 ? 2 : 1,
  delay: -((index * 0.67) % 7.2),
  duration: 4.8 + (index % 6) * 1.05,
  bright: index % 5 === 0,
}));

/* Vapor bank positions: around the limb crest, the core and the edges. */
const WISPS = [
  { left: '4%', top: '76%', size: 120, delay: -4, duration: 28 },
  { left: '14%', top: '86%', size: 170, delay: -12, duration: 34 },
  { left: '26%', top: '80%', size: 96, delay: -19, duration: 26 },
  { left: '37%', top: '90%', size: 190, delay: -6, duration: 37 },
  { left: '50%', top: '82%', size: 140, delay: -22, duration: 31 },
  { left: '63%', top: '91%', size: 180, delay: -9, duration: 35 },
  { left: '74%', top: '80%', size: 100, delay: -16, duration: 27 },
  { left: '86%', top: '87%', size: 150, delay: -2, duration: 33 },
  { left: '96%', top: '75%', size: 88, delay: -24, duration: 25 },
  { left: '48%', top: '56%', size: 76, delay: -14, duration: 23 },
  { left: '54%', top: '64%', size: 68, delay: -7, duration: 21 },
  { left: '1%', top: '42%', size: 92, delay: -11, duration: 30 },
  { left: '99%', top: '36%', size: 84, delay: -20, duration: 29 },
  { left: '7%', top: '14%', size: 70, delay: -5, duration: 32 },
  { left: '93%', top: '11%', size: 64, delay: -17, duration: 24 },
] as const;

export function OnePlatformPage({ onEnter, registryCount }: Readonly<{ onEnter?: () => void; registryCount?: number }> = {}) {
  const { state } = useBuildWorkspace();
  const refused = state.access === 'refused';
  const services = platformRuntime(state);
  const buildReceipt = currentBuildReceipt(currentWorkspaceVerificationChecks(state), state.verification?.capturedAt);
  const serviceMap = new Map(services.map((svc) => [svc.door, svc]));
  /* The reference's side panels are the workspace's own facts: the project
     card and the pipeline card are the same rows the Build landing rails
     read, so the hub can never disagree with the surface it opens. */
  const commandMap = new Map(buildCommandCards(state, { registryCount }).map((card) => [card.id, card]));
  const projectRows = (commandMap.get('project')?.rows ?? []).filter((row) =>
    ['Name', 'Branch', 'HEAD', 'Working tree'].includes(row.label),
  );
  const pipelineRows = (commandMap.get('pipeline')?.rows ?? []).filter((row) =>
    ['Stage', 'Plan', 'Route', 'Verification'].includes(row.label),
  );
  const core = (
    <>
      <span className={s.coreAura} aria-hidden="true" />
      <span className={s.coreIris} aria-hidden="true" />
      <ParticleMark patternId="one-platform-mark" className={s.mark} dense />
      <span className={s.coreSheen} aria-hidden="true" />
      <span className={s.coreLabel}>KNOuX <small>STORE</small></span>
    </>
  );
  return (
    <div className={s.page}>
      <div className={s.scene} data-scene="one-platform">
        <div className={s.nebula} aria-hidden="true" />
        <BuildStarfield stars={STARS} className={s.stars} starClassName={s.starPoint} brightClassName={s.starBright} />

        {/* The constellation hides the workspace shell chrome, so this page
            carries its own visible navigation landmark: a keyboard user can
            always leave the scene. */}
        <nav className={s.topNav} aria-label="Build platform navigation">
          <Link href="/">Home</Link>
          <Link href="/build">Workspace</Link>
          <Link href="/build/providers">Providers</Link>
          <Link href="/build/ai/models">Models</Link>
          <Link href="/build/settings">Settings</Link>
        </nav>
        <p className={s.brand}><i aria-hidden="true" /> KNOuX <span>BUILD</span></p>
        <h1 className={s.title}>One Platform</h1>
        <p className={s.lede}>Services <b aria-hidden="true">•</b> Apps <b aria-hidden="true">•</b> Intelligence <b aria-hidden="true">•</b> Control</p>
        {refused ? (
          <span className={s.sessionPill} role="note" aria-label={REFUSED_NOTICE}>
            <i aria-hidden="true" /> Signed out · live readings withheld
          </span>
        ) : (
          <span className={s.flourish} aria-hidden="true"><i /></span>
        )}
        <div className={s.field}>
          {/* The reference floats four glass panels over the scene: platform
              status and the active project on the left, the runtime monitor
              and the pipeline on the right. */}
          <div className={s.measurements}>
            <div className={s.panelStack}>
              <aside className={s.sidePanel} aria-label="Platform status">
                <strong>Platform Status <span className={s.panelArrow} aria-hidden="true">↗</span></strong>
                {services.slice(0, 4).map((service) => (
                  <span key={service.door} data-reading={service.reading}>
                    <i aria-hidden="true" />{service.door}<b>{service.value ?? 'NOT MEASURED'}</b>
                  </span>
                ))}
              </aside>
              <aside className={s.sidePanel} aria-label="Active project">
                <strong>Active Project <span className={s.panelArrow} aria-hidden="true">↗</span></strong>
                {projectRows.map((row) => (
                  <span key={row.label} className={s.plainRow}>
                    {row.label}<b>{row.value}</b>
                  </span>
                ))}
              </aside>
            </div>
            <div className={s.panelStack}>
              <aside className={s.sidePanel} aria-label="Runtime monitor">
                <strong>Runtime Monitor <span className={s.panelArrow} aria-hidden="true">↗</span></strong>
                <span data-reading="unmeasured">CPU<b>NOT MEASURED</b></span><span data-reading="unmeasured">RAM<b>NOT MEASURED</b></span>
                <span data-reading={!buildReceipt ? 'not-run' : buildReceipt.status === 'pass' ? 'measured' : 'blocked'}>Build<b>{!buildReceipt ? 'NOT RUN' : buildReceipt.status === 'pass' ? 'MEASURED' : 'MEASURED · FAILURE'}</b></span>
                <span data-reading="unmeasured">Deploy<b>UNVERIFIED</b></span>
              </aside>
              <aside className={s.sidePanel} aria-label="Build pipeline">
                <strong>Build Pipeline <span className={s.panelArrow} aria-hidden="true">↗</span></strong>
                {pipelineRows.map((row) => (
                  <span key={row.label} className={s.plainRow}>
                    {row.label}<b>{row.value}</b>
                  </span>
                ))}
              </aside>
            </div>
          </div>
          <span className={s.beam} aria-hidden="true" />
          <svg className={s.orbits} data-orbits="" viewBox="0 0 1400 620" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="#bb8ef2" strokeWidth="1">
              <ellipse data-ring="outer" cx="700" cy="310" rx="760" ry="292" opacity=".12" transform="rotate(2 700 310)" />
              <ellipse data-ring="wide" cx="700" cy="310" rx="640" ry="238" opacity=".24" />
              <ellipse data-ring="major" cx="700" cy="310" rx="500" ry="176" opacity=".34" transform="rotate(-4 700 310)" />
              <ellipse data-ring="minor" cx="700" cy="310" rx="330" ry="106" opacity=".3" transform="rotate(5 700 310)" />
              <ellipse data-ring="inner" cx="700" cy="310" rx="224" ry="72" opacity=".22" transform="rotate(-9 700 310)" />
            </g>
            <g fill="none" stroke="#e2c4ff" strokeWidth="1.4" opacity=".44">
              <ellipse data-travel="a" cx="700" cy="310" rx="500" ry="176" transform="rotate(-4 700 310)" />
              <ellipse data-travel="b" cx="700" cy="310" rx="640" ry="238" />
              <ellipse data-travel="c" cx="700" cy="310" rx="760" ry="292" transform="rotate(2 700 310)" opacity=".3" />
            </g>
            <g stroke="#c9a2ff" strokeWidth="1.1" opacity=".5" fill="none">
              <path d="M700 92v92M700 436v92M236 310h132M1032 310h132" />
            </g>
            {NODES.map(([x, y], i) => (
              <g key={`${x}-${y}`} data-node="">
                {/* The reference's brightest junctions carry a four-point flare. */}
                {i % 3 === 0 && (
                  <path d={`M${x - 13} ${y}h26M${x} ${y - 13}v26`} stroke="#e9d5ff" strokeWidth=".9" opacity=".55" />
                )}
                <circle cx={x} cy={y} r="5.5" fill="#c07cff" opacity=".85" />
                <circle cx={x} cy={y} r="2.4" fill="#fff" />
              </g>
            ))}
          </svg>
          {onEnter ? (
            <button type="button" className={`${s.core} ${s.coreBtn}`} data-core="" onClick={onEnter} aria-label="KNOuX STORE — enter the engineering workspace">
              {core}
            </button>
          ) : (
            <Link href="/build" className={s.core} data-core="" aria-label="KNOuX STORE - open the Build welcome page">
              {core}
            </Link>
          )}
          {/* The reference's rings pass in FRONT of the planet on the lower
              arc. Drawn separately so the core stays a real control. */}
          <svg className={s.orbitFront} data-orbit-front="" viewBox="0 0 1400 620" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="one-front-a" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#8b5cf6" stopOpacity="0" />
                <stop offset=".22" stopColor="#c9a2ff" stopOpacity=".85" />
                <stop offset=".5" stopColor="#f5ecff" stopOpacity=".95" />
                <stop offset=".78" stopColor="#c9a2ff" stopOpacity=".85" />
                <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="one-front-b" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#a855f7" stopOpacity="0" />
                <stop offset=".3" stopColor="#e9d5ff" stopOpacity=".55" />
                <stop offset=".5" stopColor="#ffffff" stopOpacity=".8" />
                <stop offset=".7" stopColor="#e9d5ff" stopOpacity=".55" />
                <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M96 318 Q700 622 1304 318" fill="none" stroke="url(#one-front-a)" strokeWidth="1.4" />
            <path d="M214 300 Q700 506 1186 300" fill="none" stroke="url(#one-front-b)" strokeWidth="1" opacity=".6" />
          </svg>
          <ul className={s.cards} aria-label="One Platform destinations">
            {CARDS.map((card) => {
              const svc = serviceMap.get(card.id);
              const value = svc?.value;
              const reading = svc?.reading ?? 'unmeasured';
              const detail = svc?.detail ?? 'The workspace reading has not arrived in this session yet.';
              return (
                <li key={card.id} className={s[card.id]} data-card="">
                  <Link href={card.href} className={s.card} data-reading={reading}>
                    {/* The reference draws every destination as a lit glass
                        sphere over a name plate. */}
                    <span className={s.tile} aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill={'solid' in card ? 'currentColor' : 'none'} fillRule="evenodd" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={card.icon} /></svg>
                    </span>
                    <span className={s.cardPill}>
                      <strong>{card.title}</strong>
                      <span className={s.cardState} data-reading={reading}>{STATE_LABELS[reading]}</span>
                    </span>
                    <span className={s.cardCaption}>
                      <small>{card.body}</small>
                      <span className={s.cardDetail} data-card-detail="" title={detail}>
                        {value && <b className={s.cardCount}>{value}</b>}
                        {detail.length > 120 ? `${detail.slice(0, 120)}…` : detail}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {/* The reference stands the entry action on a lit dais under the
              planet, with the horizon behind it. */}
          <div className={s.dais} aria-hidden="true">
            <span className={s.daisRim} />
            <span className={s.daisGlow} />
          </div>
          <Link href="/build#workspace" className={s.createCta}>
            <span className={s.ctaIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2Z M4 7.2l8 4.3 8-4.3M12 11.5V21" /></svg>
            </span>
            Create New Application <span className={s.ctaArrow} aria-hidden="true">→</span>
          </Link>
          <p className={s.fieldNote} aria-hidden="true">Select a destination to enter</p>
        </div>
        <div className={s.limb} data-limb="" aria-hidden="true">
          <span className={s.limbRim} />
          <span className={s.limbSurface} />
          <span className={s.limbCities} />
        </div>
        <div className={s.vapor} data-vapor="" aria-hidden="true">
          {WISPS.map((wisp, i) => (
            <span
              key={`wisp-${i}`}
              className={s.wisp}
              data-wisp=""
              style={{
                left: wisp.left,
                top: wisp.top,
                width: `${wisp.size}px`,
                height: `${wisp.size}px`,
                animationDelay: `${wisp.delay}s`,
                animationDuration: `${wisp.duration}s`,
              }}
            />
          ))}
        </div>
        <BuildStatusBar registryCount={registryCount} />
      </div>
    </div>
  );
}
