'use client';

/**
 * HeroBuild - the /build landing composition.
 *
 * Opens with the KNOuX mark at centre stage: 3D glass, rim-lit,
 * pulsing like a heartbeat. Below it sits a single, unambiguous
 * call to action — "Enter the Build workspace". The four build
 * surfaces (Build, Providers, Models, Deployments) orbit around
 * the mark as raised glass pills, labelled plainly so an ordinary
 * visitor never has to guess what each one does.
 *
 * No invented counts, no speculative status, no fictional
 * animation. The KNOuX mark is filled from MARK_PATHS (never a
 * raster); everything else is glass, blur and light.
 */
import Link from 'next/link';
import { useEffect, useId, useRef, type CSSProperties, type MouseEvent } from 'react';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { useAfterFirstPaint } from '@/lib/motion/use-after-first-paint';
import s from './build-hero.module.css';

type SurfaceId = 'build' | 'providers' | 'models' | 'deployments';

const SURFACE_LABELS: Record<SurfaceId, { label: string; hint: string }> = {
  build:      { label: 'Build', hint: 'Engineering workspace' },
  providers:  { label: 'Providers', hint: 'AI & model providers' },
  models:     { label: 'Models', hint: 'Model catalogue' },
  deployments: { label: 'Deployments', hint: 'Release pipeline' },
};

const SURFACE_ROUTES: Record<SurfaceId, string> = {
  build: '/build/pipeline',
  providers: '/build/providers',
  models: '/build/ai/models',
  deployments: '/build/deployments',
};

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
        <circle cx="212" cy="300" r="58" fill={`url(#${coreId})`} />
        <path d="M212 172v256M84 300h256" stroke="#e9d5ff" strokeWidth="0.9" strokeOpacity="0.5" />
        <path d="M212 232v136M144 300h136" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.92" />
        <circle cx="212" cy="300" r="5" fill="#ffffff" />
        <circle cx="212" cy="300" r="2" fill="#ffffff" />
      </g>
    </svg>
  );
}

function Surface({ id, onEnter }: Readonly<{ id: SurfaceId; onEnter: () => void }>) {
  const { label, hint } = SURFACE_LABELS[id];
  const href = SURFACE_ROUTES[id];
  return (
    <a href={href} className={`${s.surface} ${s[id]}`} onClick={(e) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        onEnter();
      }
    }}>
      <span className={s.surfaceIcon} aria-hidden="true" />
      <span className={s.surfaceText}>
        <span className={s.surfaceLabel}>{label}</span>
        <span className={s.surfaceHint}>{hint}</span>
      </span>
      <span className={s.surfacePin} aria-hidden="true" />
    </a>
  );
}

export function HeroBuild({ onEnter }: Readonly<{ onEnter?: () => void }> = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const scene = useRef<HTMLDivElement>(null);
  const ringId = `kb-ring-${uid}`;
  const ringBId = `kb-ring-b-${uid}`;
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

  const surfaces: SurfaceId[] = ['build', 'providers', 'models', 'deployments'];
  const go = onEnter ?? (() => {});

  return (
    <div className={s.page}>
      <section ref={scene} className={s.scene} aria-labelledby="build-hero-title" data-scene="build-hero">
        <div className={`${s.atmosphere} ${atmosphere ? s.atmosphereIn : ''}`} aria-hidden="true">
          <div className={s.nebula} />
          <span className={s.planetA} />
          <span className={s.planetB} />
          <div className={s.limb} />
        </div>
        <div className={s.dust} aria-hidden="true" />

        <header className={s.header}>
          <Link href="/" className={s.brand} aria-label="KNOuX Store home">
            <i aria-hidden="true" />KNOuX <span>STORE</span>
          </Link>
          <h1 id="build-hero-title" className={s.title}>Welcome to KNOUX STORE</h1>
          <nav className={s.platformLinks} aria-label="Build platform">
            <Link href="/build/platform">One Platform</Link>
            <Link href="/build/pipeline">Verification pipeline</Link>
          </nav>
        </header>

        <div className={s.field}>
          <svg className={s.rings} viewBox="0 0 1200 640" preserveAspectRatio="none" aria-hidden="true">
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
              <ellipse cx="600" cy="332" rx="223" ry="90" transform="rotate(-7 600 332)" stroke={`url(#${ringBId})`} strokeWidth="0.85" />
              <ellipse cx="600" cy="332" rx="252" ry="108" transform="rotate(-7 600 332)" stroke="#c9a2ff" strokeOpacity="0.1" strokeWidth="0.7" />
            </g>
            <path d="M600 96v110" stroke="#e2c4ff" strokeOpacity="0.2" strokeWidth="0.9" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
            <ellipse className={s.travelA} cx="600" cy="368" rx="364" ry="272" fill="none" stroke="#f8f1ff" strokeWidth="1.35" strokeDasharray="2 998" strokeLinecap="round" pathLength="1000" vectorEffect="non-scaling-stroke" />
            <ellipse className={s.travelB} cx="600" cy="332" rx="223" ry="90" transform="rotate(-7 600 332)" fill="none" stroke="#f3e8ff" strokeWidth="1.1" strokeDasharray="1.4 998.6" strokeLinecap="round" pathLength="1000" vectorEffect="non-scaling-stroke" />
          </svg>

          <div className={s.nodeField} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={s.orbitNode} style={{ left: `${35.9 + i * 14}%`, top: `${19.5 + i * 10}%`, animationDelay: `${(i * -0.73).toFixed(2)}s` } as CSSProperties} />
            ))}
          </div>

          <a href="#workspace" className={s.core} onClick={enter} aria-label="KNOuX STORE — enter the engineering workspace">
            <span className={s.coreHalo} aria-hidden="true" />
            <Mark uid={uid} />
          </a>

          <nav className={s.nodes} aria-label="Build destinations">
            {surfaces.map((id) => <Surface key={id} id={id} onEnter={go} />)}
          </nav>
        </div>
      </section>
    </div>
  );
}
