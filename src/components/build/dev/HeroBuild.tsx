"use client";

/**
 * HeroBuild - the /build landing composition.
 *
 * Opens with the KNOuX mark at centre stage: 3D glass, rim-lit,
 * pulsing like a heartbeat, sitting on the curve of a luminous
 * Earth limb. Above it, the four build surfaces (Build, Providers,
 * Models, Deployments) rest on raised-glass destination cards over
 * a wide orbital arc. Below, the landing foot carries the measured
 * workspace facts.
 *
 * Creative layer (kept inside the approved reference identity):
 *   • A drawn starfield with slow twinkle and pointer parallax.
 *   • Orbital particle nodes that drift around the mark and lean
 *     toward the pointer, giving the scene depth without noise.
 *   • Ambient dust motes and many soft vapor wisps drifting around
 *     the limb, the core and the screen edges — slow, subtle,
 *     paused under reduced motion.
 *   • Staggered entrance: mark pulses first, surfaces fade in one
 *     by one, rings begin their travel after the paint settles.
 *   • Surface hover glow trail and a soft press ripple on the mark.
 *
 * No invented counts, no speculative status. The KNOuX mark is
 * filled from MARK_PATHS (never a raster); everything else is
 * glass, blur and light.
 */
import Link from 'next/link';
import { useEffect, useId, useRef, type CSSProperties, type MouseEvent } from 'react';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { useAfterFirstPaint } from '@/lib/motion/use-after-first-paint';
import { BuildStatusBar } from './BuildCommandRails';
import { BuildStarfield } from './BuildStarfield';
import s from './build-hero.module.css';

type SurfaceId = 'build' | 'providers' | 'models' | 'terminal' | 'deployments';

/* The five destinations of reference 82231, in their orbital reading. */
const SURFACE_LABELS: Record<SurfaceId, string> = {
  build: 'Build',
  providers: 'Providers',
  models: 'Models',
  terminal: 'Terminal',
  deployments: 'Deployments',
};

const SURFACE_HREF: Record<SurfaceId, string> = {
  build: '#workspace',
  providers: '/build/providers',
  models: '/build/ai/models',
  terminal: '/build/terminal',
  deployments: '/build/deployments',
};

const SURFACE_ICONS: Record<SurfaceId, string> = {
  build: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  providers: 'M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0ZM12 16v5',
  models: 'm12 3 8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9',
  terminal: 'M4 6l5 6-5 6M12 18h8',
  deployments: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5',
};

/* A deterministic sky. No randomness, so the server and the client
   paint the same stars and hydration never disagrees. */
const STARS = Array.from({ length: 46 }, (_, index) => ({
  left: ((index * 37 + 11) % 100),
  top: ((index * 53 + 7) % 100),
  size: index % 11 === 0 ? 3 : index % 5 === 0 ? 2 : 1,
  delay: -((index * 0.73) % 7.4),
  duration: 4.6 + (index % 6) * 1.1,
  bright: index % 4 === 0,
}));

/* Vapor bank positions: a ring of small wisps around the limb crest,
   a tighter cluster around the core, and a few along the screen edges.
   Deterministic so SSR and hydration agree. */
const WISPS = [
  { left: '3%', top: '66%', size: 96, delay: -2, duration: 24 },
  { left: '11%', top: '78%', size: 150, delay: -9, duration: 31 },
  { left: '22%', top: '71%', size: 88, delay: -14, duration: 26 },
  { left: '31%', top: '86%', size: 180, delay: -4, duration: 36 },
  { left: '43%', top: '75%', size: 120, delay: -19, duration: 29 },
  { left: '52%', top: '88%', size: 200, delay: -7, duration: 38 },
  { left: '61%', top: '74%', size: 104, delay: -23, duration: 27 },
  { left: '70%', top: '85%', size: 168, delay: -11, duration: 34 },
  { left: '81%', top: '72%', size: 92, delay: -17, duration: 25 },
  { left: '90%', top: '80%', size: 140, delay: -3, duration: 32 },
  { left: '97%', top: '64%', size: 86, delay: -21, duration: 28 },
  { left: '47%', top: '52%', size: 72, delay: -13, duration: 22 },
  { left: '55%', top: '61%', size: 64, delay: -8, duration: 20 },
  { left: '1%', top: '34%', size: 84, delay: -6, duration: 30 },
  { left: '99%', top: '28%', size: 78, delay: -15, duration: 27 },
  { left: '6%', top: '12%', size: 62, delay: -22, duration: 33 },
  { left: '94%', top: '9%', size: 58, delay: -10, duration: 24 },
  { left: '38%', top: '42%', size: 54, delay: -18, duration: 21 },
] as const;

function Mark({ uid }: Readonly<{ uid: string }>) {
  const bodyId = `kb-body-${uid}`;
  const dotId = `kb-dot-${uid}`;
  const rimId = `kb-rim-${uid}`;
  const sheenId = `kb-sheen-${uid}`;
  const coreId = `kb-core-${uid}`;
  const grainId = `kb-grain-${uid}`;
  const clipId = `kb-clip-${uid}`;
  const glowId = `kb-glow-${uid}`;
  return (
    <svg className={s.mark} viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} role="img" aria-label="KNOuX particle mark">
      <defs>
        <linearGradient id={bodyId} x1="0.08" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#f7efff" />
          <stop offset="0.08" stopColor="#d8b4fe" />
          <stop offset="0.22" stopColor="#a855f7" />
          <stop offset="0.4" stopColor="#7c3aed" />
          <stop offset="0.6" stopColor="#5b21b6" />
          <stop offset="0.8" stopColor="#3b0764" />
          <stop offset="1" stopColor="#1e0b3a" />
        </linearGradient>
        <radialGradient id={dotId} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#f3e8ff" />
          <stop offset="0.58" stopColor="#c084fc" />
          <stop offset="0.82" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#4c1d95" />
        </radialGradient>
        <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.38" stopColor="#f1e2ff" />
          <stop offset="0.7" stopColor="#c99bff" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="0.14" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="0.34" stopColor="#7c3aed" stopOpacity="0" />
          <stop offset="0.56" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="0.72" stopColor="#ffffff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id={coreId}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.18" stopColor="#fbf5ff" stopOpacity="0.98" />
          <stop offset="0.44" stopColor="#e9d5ff" stopOpacity="0.72" />
          <stop offset="0.72" stopColor="#c084fc" stopOpacity="0.28" />
          <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
        </radialGradient>
        <pattern id={grainId} width="23" height="29" patternUnits="userSpaceOnUse" patternTransform="rotate(7)">
          <circle cx="2.5" cy="4" r="2.2" fill="#ffffff" opacity="0.95" />
          <circle cx="11" cy="9" r="1.5" fill="#f5e8ff" opacity="0.8" />
          <circle cx="19" cy="3" r="1.1" fill="#ffffff" opacity="0.65" />
          <circle cx="6" cy="16" r="1.8" fill="#ffffff" opacity="0.85" />
          <circle cx="16" cy="20" r="1.2" fill="#e9d5ff" opacity="0.7" />
          <circle cx="21" cy="13" r="0.8" fill="#ffffff" opacity="0.55" />
          <circle cx="3" cy="25" r="1.3" fill="#ffffff" opacity="0.7" />
          <circle cx="12" cy="27" r="0.9" fill="#f5e8ff" opacity="0.6" />
          <circle cx="19" cy="26" r="1.6" fill="#ffffff" opacity="0.8" />
        </pattern>
        <clipPath id={clipId}>
          {MARK_PATHS.map(({ id, d }) => <path key={id} d={d} />)}
        </clipPath>
        <filter id={glowId} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
      </defs>
      <circle cx="256" cy="264" r="78" fill={`url(#${coreId})`} opacity="0.5" />
      <g filter={`url(#${glowId})`} opacity="0.52">
        {MARK_PATHS.map(({ id, d }) => <path key={id} d={d} fill="#a855f7" />)}
      </g>
      <g>
        {MARK_PATHS.map(({ id, d }) => (
          <path
            key={id}
            d={d}
            fill={`url(#${id === 'dot' ? dotId : bodyId})`}
            stroke="#3b0764"
            strokeOpacity="0.72"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ))}
      </g>
      <g clipPath={`url(#${clipId})`}>
        <rect width={MARK_VIEW_BOX.width} height={MARK_VIEW_BOX.height} fill={`url(#${grainId})`} opacity="0.96" />
        <rect width={MARK_VIEW_BOX.width} height={MARK_VIEW_BOX.height} fill={`url(#${sheenId})`} opacity="0.5" />
        <ellipse cx="118" cy="190" rx="150" ry="88" fill="#ffffff" opacity="0.06" transform="rotate(-34 118 190)" />
      </g>
      <g fill="none" strokeLinejoin="round">
        {MARK_PATHS.map(({ id, d }) => (
          <path key={id} d={d} stroke={`url(#${rimId})`} strokeWidth="2.1" strokeOpacity="0.9" />
        ))}
        {MARK_PATHS.map(({ id, d }) => (
          <path key={`${id}-hair`} d={d} stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.55" />
        ))}
      </g>
      <g className={s.star}>
        <circle cx="212" cy="300" r="46" fill={`url(#${coreId})`} />
        <path d="M212 194v212M106 300h212" stroke="#e9d5ff" strokeWidth="0.9" strokeOpacity="0.5" />
        <path d="M212 240v120M152 300h120" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.92" />
        <circle cx="212" cy="300" r="4.4" fill="#ffffff" />
        <circle cx="212" cy="300" r="1.8" fill="#ffffff" />
      </g>
    </svg>
  );
}

const ORBITAL_NODES: Array<{ angle: number; radius: number; size: number; delay: number }> = [
  { angle: 0, radius: 170, size: 4, delay: 0 },
  { angle: 72, radius: 210, size: 3, delay: 400 },
  { angle: 144, radius: 150, size: 3.5, delay: 800 },
  { angle: 216, radius: 190, size: 2.5, delay: 1200 },
  { angle: 288, radius: 230, size: 3, delay: 1600 },
];

function OrbitalNode({ angle, radius, size, delay }: Readonly<{ angle: number; radius: number; size: number; delay: number }>) {
  const rad = (angle * Math.PI) / 180;
  const cx = 600 + Math.cos(rad) * radius;
  const cy = 368 + Math.sin(rad) * (radius * 0.62);
  const nodeStyle = {
    '--orbit-angle': `${angle}deg`,
    '--orbit-radius': `${radius}px`,
    animationDelay: `${delay}ms`,
  } as CSSProperties;
  return (
    <circle
      key={`orbit-${angle}`}
      cx={cx}
      cy={cy}
      r={size}
      fill="#fbf5ff"
      opacity={0.85}
      className={s.orbitNode}
      style={nodeStyle}
    />
  );
}

function Surface({ id, onEnter }: Readonly<{ id: SurfaceId; onEnter?: () => void }>) {
  const label = SURFACE_LABELS[id];
  const href = SURFACE_HREF[id];
  const iconPath = SURFACE_ICONS[id];

  return (
    <Link
      href={href}
      className={`${s.surface} ${s[id]}`}
      data-surface={id}
      onClick={(event) => {
        if (id !== 'build' || !onEnter || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onEnter();
      }}
    >
      <span className={s.surfacePad} aria-hidden="true" />
      <span className={s.surfaceIcon} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="clamp(20px, 1.7vw, 26px)" height="clamp(20px, 1.7vw, 26px)" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d={iconPath} />
        </svg>
      </span>
      <span className={s.surfaceLabel}>{label}</span>
      <span className={s.surfaceGlow} aria-hidden="true" />
    </Link>
  );
}

export function HeroBuild({ onEnter, registryCount }: Readonly<{ onEnter?: () => void; registryCount?: number }> = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const scene = useRef<HTMLDivElement>(null);
  const ringId = `kb-ring-${uid}`;
  const ringBId = `kb-ring-b-${uid}`;
  const skyId = `kb-sky-${uid}`;
  const atmosphere = useAfterFirstPaint();

  useEffect(() => {
    const element = scene.current;
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const x = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2));
        const y = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2));
        element.style.setProperty('--px', x.toFixed(3));
        element.style.setProperty('--py', y.toFixed(3));
        // The lens is positioned inside the scene, so viewport coordinates
        // are rebased onto the scene origin. This is read per frame on
        // purpose: the shell sets its rail width after mount and moves the
        // scene by that amount, so a cached origin would be stale.
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--lx', `${event.clientX - rect.left}px`);
        element.style.setProperty('--ly', `${event.clientY - rect.top}px`);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function enter(event: MouseEvent<HTMLAnchorElement>) {
    if (!onEnter || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onEnter();
  }

  const surfaces: SurfaceId[] = ['build', 'providers', 'models', 'terminal', 'deployments'];

  return (
    <div className={s.page}>
      <section ref={scene} className={s.scene} aria-label="Welcome to KNOUX STORE" data-scene="build-hero">
        <div className={`${s.atmosphere} ${atmosphere ? s.atmosphereIn : ''}`} aria-hidden="true">
          <div className={s.nebula} />
          <div className={s.nebulaBank} />
          <div className={s.limb} data-limb="">
            <span className={s.limbCrest} />
            <span className={s.limbRim} />
            <span className={s.limbSurface} />
            <span className={s.limbCities} />
          </div>
        </div>

        {/* Two deep star clusters seated in the nebula banks. Deterministic
            focal points only: they add photographic grain to the sky and
            never carry meaning. */}
        <div className={s.starCluster} aria-hidden="true" />

        {/* A soft lens that follows the pointer across the scene. Pure light,
            painted under every control and never a pointer target. */}
        <div className={s.pointerLight} aria-hidden="true" />

        {/* Drawn starfield: two parallax layers plus a twinkle set. */}
        <BuildStarfield stars={STARS} className={s.stars} starClassName={s.starPoint} brightClassName={s.starBright} />

        <div className={s.dust} aria-hidden="true" />

        {/* Ambient dust motes — slow drift, respects reduced motion. */}
        <div className={s.dustField} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className={s.dustMote} style={{ animationDelay: `${i * 700}ms` }} />
          ))}
        </div>

        {/* Steam / vapor wisps around the limb, the core and the screen edges. */}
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

        {/* Wide orbital arc behind the destination row and the core. */}
        <div className={s.orbitSky} data-hero-orbits="" aria-hidden="true">
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none">
            <defs>
              <linearGradient id={skyId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e2c4ff" stopOpacity="0" />
                <stop offset="0.2" stopColor="#e2c4ff" stopOpacity="0.55" />
                <stop offset="0.5" stopColor="#fbf5ff" stopOpacity="0.7" />
                <stop offset="0.8" stopColor="#c9a2ff" stopOpacity="0.45" />
                <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g fill="none">
              <ellipse cx="720" cy="408" rx="662" ry="196" transform="rotate(-5 720 408)" stroke={`url(#${skyId})`} strokeWidth="1.1" />
              <ellipse cx="720" cy="408" rx="526" ry="150" transform="rotate(-5 720 408)" stroke="#c9a2ff" strokeOpacity="0.26" strokeWidth="0.9" />
              <ellipse cx="720" cy="408" rx="372" ry="98" transform="rotate(-5 720 408)" stroke="#b98cf0" strokeOpacity="0.18" strokeWidth="0.8" />
            </g>
            <g fill="#f3e8ff">
              <circle cx="142" cy="412" r="2.4" opacity="0.8" />
              <circle cx="1298" cy="392" r="2.2" opacity="0.75" />
              <circle cx="336" cy="318" r="1.7" opacity="0.6" />
              <circle cx="1108" cy="510" r="1.9" opacity="0.65" />
            </g>
          </svg>
        </div>

        <header className={s.header}>
          <Link href="/" className={s.brand}>
            <i aria-hidden="true" />
            KNOuX{' '}
            <span>STORE</span>
            <span className="visually-hidden">KNOuX home</span>
          </Link>
          <h1 id="build-hero-title" className={s.title}>Welcome to KNOUX STORE</h1>
          <p className={s.lede}>A cinematic engineering platform.</p>
          <nav className={s.platformLinks} aria-label="Build platform">
            <Link href="/build/pipeline" className={s.link}>Verification pipeline</Link>
            <Link href="/build/platform" className={s.link}>One Platform</Link>
          </nav>
        </header>

        <div className={s.orbitStage}>
          {/* Reference 82231: one orbit, five lit nodes. The arcs are drawn, so
              they scale with the composition rather than shipping as artwork. */}
          <svg className={s.orbitLinks} viewBox="0 0 1200 640" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none">
              <ellipse cx="600" cy="320" rx="455" ry="255" stroke="#bd93f0" strokeOpacity=".28" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <ellipse cx="600" cy="320" rx="340" ry="150" stroke="#a855f7" strokeOpacity=".16" strokeWidth="1" vectorEffect="non-scaling-stroke" transform="rotate(-7 600 320)" />
            </g>
            <g fill="#f3e8ff">
              {[[600, 68], [148, 320], [1052, 320], [600, 572], [312, 128], [888, 128], [248, 500], [952, 500]].map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.2" />
              ))}
            </g>
            <g stroke="#c9a2ff" strokeOpacity=".45" strokeWidth="1" fill="none">
              <path d="M600 74v120" strokeDasharray="2 6" />
              <path d="M176 330c92 34 192 54 306 62" />
              <path d="M1024 330c-92 34-192 54-306 62" />
            </g>
          </svg>

          <nav className={s.destinations} aria-label="Build destinations">
            {surfaces.map((id) => (
              <Surface key={id} id={id} onEnter={onEnter} />
            ))}
          </nav>

          <div className={s.field}>
            <div className={s.coreWrap}>
              <svg className={s.rings} viewBox="0 0 1200 736" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                <defs>
                  <linearGradient id={ringId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#a678e8" stopOpacity="0.12" />
                    <stop offset="0.24" stopColor="#e2c4ff" stopOpacity="0.5" />
                    <stop offset="0.5" stopColor="#fbf5ff" stopOpacity="0.62" />
                    <stop offset="0.76" stopColor="#c9a2ff" stopOpacity="0.46" />
                    <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.14" />
                  </linearGradient>
                  <linearGradient id={ringBId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#b98cf0" stopOpacity="0.12" />
                    <stop offset="0.5" stopColor="#f3e8ff" stopOpacity="0.42" />
                    <stop offset="1" stopColor="#9d6be8" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <ellipse cx="600" cy="368" rx="374" ry="282" fill="none" stroke="#a855f7" strokeOpacity="0.12" strokeWidth="6" vectorEffect="non-scaling-stroke" />
                <g fill="none" vectorEffect="non-scaling-stroke">
                  <ellipse cx="600" cy="368" rx="364" ry="272" stroke={`url(#${ringId})`} strokeWidth="1.05" />
                  <ellipse cx="600" cy="368" rx="318" ry="246" transform="rotate(17 600 368)" stroke="#c9a2ff" strokeOpacity="0.16" strokeWidth="0.8" />
                  <ellipse cx="600" cy="332" rx="223" ry="90" transform="rotate(-7 600 332)" stroke={`url(#${ringBId})`} strokeWidth="0.85" />
                  <ellipse cx="600" cy="332" rx="252" ry="108" transform="rotate(-7 600 332)" stroke="#c9a2ff" strokeOpacity="0.1" strokeWidth="0.7" />
                </g>
                <path d="M600 96v110" stroke="#e2c4ff" strokeOpacity="0.2" strokeWidth="0.9" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
                <ellipse className={s.travelA} cx="600" cy="368" rx="364" ry="272" fill="none" stroke="#f8f1ff" strokeWidth="1.35" strokeDasharray="2 998" strokeLinecap="round" pathLength="1000" vectorEffect="non-scaling-stroke" />
                <ellipse className={s.travelB} cx="600" cy="332" rx="223" ry="90" transform="rotate(-7 600 332)" fill="none" stroke="#f3e8ff" strokeWidth="1.1" strokeDasharray="1.4 998.6" strokeLinecap="round" pathLength="1000" vectorEffect="non-scaling-stroke" />
                {ORBITAL_NODES.map((node) => <OrbitalNode key={node.angle} {...node} />)}
              </svg>

              <Link href="#workspace" className={s.core} onClick={enter} data-core="" aria-label="Enter engineering workspace">
                <span className={s.coreHalo} aria-hidden="true" />
                <span className={s.coreRipple} aria-hidden="true" />
                <Mark uid={uid} />
              </Link>
            </div>
          </div>

        </div>

        <BuildStatusBar registryCount={registryCount} />
      </section>
    </div>
  );
}
