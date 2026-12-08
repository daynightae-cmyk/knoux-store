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
import { platformRuntime } from '@/lib/build/platform-runtime';
import { ParticleMark } from '@/components/brand/ParticleMark';
import { DevStatus } from './DevUI';
import { BuildStatusBar } from './BuildCommandRails';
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
  const services = platformRuntime(state);
  const serviceMap = new Map(services.map((svc) => [svc.door, svc]));
  const core = (
    <>
      <ParticleMark patternId="one-platform-mark" className={s.mark} dense />
      <span className={s.coreLabel}>KNOuX <small>STORE</small></span>
    </>
  );
  return (
    <div className={s.page}>
      <div className={s.scene} data-scene="one-platform">
        <div className={s.nebula} aria-hidden="true" />
        <div className={s.stars} data-starfield="" aria-hidden="true">
          {STARS.map((star, index) => (
            <span
              key={`star-${index}`}
              className={star.bright ? `${s.starPoint} ${s.starBright}` : s.starPoint}
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: `${star.delay}s`,
                animationDuration: `${star.duration}s`,
              }}
            />
          ))}
        </div>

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
        <div className={s.measurements}>
          <aside className={`${s.sidePanel} ${s.platformStatus}`} aria-label="Platform status">
            <strong>Platform Status</strong>
            {services.slice(0, 4).map((service) => <span key={service.door}><i aria-hidden="true" />{service.door}<b>{service.value ?? 'NOT MEASURED'}</b></span>)}
          </aside>
          <aside className={`${s.sidePanel} ${s.runtimeStatus}`} aria-label="Runtime monitor">
            <strong>Runtime Monitor</strong>
            <span>CPU<b>NOT MEASURED</b></span><span>RAM<b>NOT MEASURED</b></span>
            <span>Build<b>{state.verification?.checks.length ? 'MEASURED' : 'NOT RUN'}</b></span>
            <span>Deploy<b>UNVERIFIED</b></span>
          </aside>
        </div>
        <div className={s.field}>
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
          <ul className={s.cards} aria-label="One Platform destinations">
            {CARDS.map((card) => {
              const svc = serviceMap.get(card.id);
              const value = svc?.value;
              const detail = svc?.detail ?? 'The workspace reading has not arrived in this session yet.';
              return (
                <li key={card.id} className={s[card.id]} data-card="">
                  <Link href={card.href} className={s.card}>
                    <span className={s.tile} aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill={'solid' in card ? 'currentColor' : 'none'} fillRule="evenodd" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={card.icon} /></svg>
                    </span>
                    <span className={s.cardText}>
                      <strong>{card.title}</strong>
                      <small>{card.body}</small>
                      {value && <DevStatus label={value} tone={svc?.reading === 'measured' ? 'ok' : svc?.reading === 'unmeasured' ? 'none' : 'warn'} />}
                    </span>
                    <span className={s.cardDetail} data-card-detail="" title={detail}>{detail.length > 160 ? `${detail.slice(0, 160)}…` : detail}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/build#workspace" className={s.createCta}>Create New Application <span aria-hidden="true">→</span></Link>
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
