'use client';

/**
 * HeroBuild — the /build arrival.
 *
 * A cinematic brand frame: the official geometric signature hangs in deep
 * space above a glossy violet floor, the nebula banks breathe behind it, five
 * real destinations occupy the orbit around it, and a lit planetary limb
 * closes the foot of the frame.
 *
 * The signature itself is real software (KnouxLivingSignature): the canonical
 * mark geometry sampled into particles that assemble, hold and breathe.
 * Nothing here is a raster screenshot.
 *
 * Honest surface: the status strip reads the same workspace reducer as the
 * workspace shell, so no count or state is invented for the landing.
 */
import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { useAfterFirstPaint } from '@/lib/motion/use-after-first-paint';
import { BuildStatusBar } from './BuildCommandRails';
import { BuildStarfield } from './BuildStarfield';
import { KnouxLivingSignature } from './KnouxLivingSignature';
import s from './build-hero.module.css';

type SurfaceId = 'build' | 'providers' | 'models' | 'terminal' | 'deployments';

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

/* A deterministic sky. No randomness, so the server and the client paint
   the same stars and hydration never disagrees. */
const STARS = Array.from({ length: 46 }, (_, index) => ({
  left: ((index * 37 + 11) % 100),
  top: ((index * 53 + 7) % 100),
  size: index % 11 === 0 ? 3 : index % 5 === 0 ? 2 : 1,
  delay: -((index * 0.73) % 7.4),
  duration: 4.6 + (index % 6) * 1.1,
  bright: index % 4 === 0,
}));

/* Vapor bank positions: a ring of small wisps around the floor and the
   screen edges. Deterministic so SSR and hydration agree. */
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

/* Floating glass orbs: a few crisp, a few deep bokeh, all drifting on their
   own slow current. They add the photographic depth of the reference
   without ever crossing the word's reading line. */
const ORBS = [
  { left: '5%', top: '27%', size: 58, blur: 10, alpha: 0.4, delay: -4, duration: 27 },
  { left: '11%', top: '63%', size: 24, blur: 2, alpha: 0.55, delay: -12, duration: 23 },
  { left: '19%', top: '16%', size: 9, blur: 0, alpha: 0.8, delay: -2, duration: 19 },
  { left: '30%', top: '38%', size: 6, blur: 0, alpha: 0.65, delay: -8, duration: 22 },
  { left: '71%', top: '14%', size: 13, blur: 0, alpha: 0.75, delay: -5, duration: 21 },
  { left: '83%', top: '33%', size: 34, blur: 3, alpha: 0.45, delay: -15, duration: 25 },
  { left: '91%', top: '57%', size: 76, blur: 13, alpha: 0.34, delay: -7, duration: 31 },
  { left: '69%', top: '71%', size: 8, blur: 0, alpha: 0.7, delay: -11, duration: 20 },
  { left: '33%', top: '83%', size: 17, blur: 1, alpha: 0.55, delay: -3, duration: 24 },
  { left: '48%', top: '8%', size: 5, blur: 0, alpha: 0.6, delay: -18, duration: 18 },
] as const;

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
      <span className={s.surfaceIcon} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d={iconPath} />
        </svg>
      </span>
      <span className={s.surfaceText}>
        <span className={s.surfaceLabel}>{label}</span>
        {id === 'build' ? <span className={s.surfaceHint} aria-hidden="true">Enter workspace</span> : null}
      </span>
      <span className={s.surfaceGlow} aria-hidden="true" />
    </Link>
  );
}

export function HeroBuild({ onEnter, registryCount }: Readonly<{ onEnter?: () => void; registryCount?: number }> = {}) {
  const scene = useRef<HTMLDivElement>(null);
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
        // The lens lives inside the scene, so viewport coordinates are
        // rebased onto the scene origin; the shell's rail width settles
        // after mount, so this is read per frame instead of cached.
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

  function enterWorkspace() {
    onEnter?.();
  }

  const surfaces: SurfaceId[] = ['build', 'providers', 'models', 'terminal', 'deployments'];

  return (
    <div className={s.page}>
      <section ref={scene} className={s.scene} aria-label="Welcome to KNOUX STORE" data-scene="build-hero">
        <div className={`${s.atmosphere} ${atmosphere ? s.atmosphereIn : ''}`} aria-hidden="true">
          <div className={s.nebula} />
          <div className={s.nebulaBank} />
        </div>

        <div className={s.starCluster} aria-hidden="true">
          <span className={`${s.starField} ${s.starFieldD}`} />
          <span className={`${s.starField} ${s.starFieldC}`} />
          <span className={`${s.starField} ${s.starFieldB}`} />
          <span className={`${s.starField} ${s.starFieldA}`} />
          <span className={`${s.starField} ${s.starNebula}`} />
        </div>
        <div className={s.pointerLight} aria-hidden="true" />

        {/* Drawn starfield: two parallax layers plus a twinkle set. */}
        <BuildStarfield stars={STARS} className={s.stars} starClassName={s.starPoint} brightClassName={s.starBright} />

        <div className={s.dust} aria-hidden="true" />
        <div className={s.dustField} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className={s.dustMote} style={{ animationDelay: `${i * 700}ms` }} />
          ))}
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

        {/* A far, dark planet curve still lives under the floor: depth, not a stage. */}
        <div className={s.limb} data-limb="" aria-hidden="true" />

        <header className={s.header}>
          <div className={s.topline}>
            <Link href="/" className={s.brand}>
              <i aria-hidden="true" />
              KNOuX <span>STORE</span>
              <span className="visually-hidden">KNOuX home</span>
            </Link>
            <nav className={s.platformLinks} aria-label="Build platform">
              <Link href="/build/pipeline">Verification pipeline</Link>
              <Link href="/build/platform">One Platform</Link>
            </nav>
          </div>
        </header>

        <div className={s.titleBand}>
          <span className={s.kicker}>Welcome to</span>
          <h1 className={s.heading}>KNOUX <span>STORE</span></h1>
          <p className={s.tagline}>A cinematic engineering platform.</p>
        </div>

        <div className={s.orbitStage}>
          <div className={s.floor} aria-hidden="true" />
          <div className={s.orbs} aria-hidden="true">
            {ORBS.map((orb, index) => (
              <span
                key={`orb-${index}`}
                className={s.orb}
                style={{
                  left: orb.left,
                  top: orb.top,
                  width: `${orb.size}px`,
                  height: `${orb.size}px`,
                  opacity: orb.alpha,
                  filter: orb.blur ? `blur(${orb.blur}px)` : undefined,
                  animationDelay: `${orb.delay}s`,
                  animationDuration: `${orb.duration}s`,
                } as CSSProperties}
              />
            ))}
          </div>
          <svg className={s.orbitRings} viewBox="0 0 1200 540" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="1.3">
              <ellipse cx="600" cy="270" rx="520" ry="178" opacity=".5" />
              <ellipse cx="600" cy="270" rx="380" ry="122" opacity=".32" transform="rotate(-7 600 270)" />
              <path d="M142 193 420 110 600 270 790 112 1058 193M238 412 430 430 600 270 820 428 962 412" opacity=".26" />
            </g>
            <g fill="#f3e8ff">
              <circle cx="170" cy="178" r="3" /><circle cx="1030" cy="190" r="3" />
              <circle cx="190" cy="390" r="2.5" /><circle cx="1010" cy="382" r="2.5" />
            </g>
          </svg>
          <div className={s.signature}>
            <KnouxLivingSignature variant="hero" state="living" reflect />
          </div>
          <nav className={s.rack} aria-label="Build destinations">
            {surfaces.map((id) => (
              <Surface key={id} id={id} onEnter={enterWorkspace} />
            ))}
          </nav>
        </div>

        <BuildStatusBar registryCount={registryCount} />
      </section>
    </div>
  );
}
