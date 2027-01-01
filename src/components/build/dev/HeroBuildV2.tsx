'use client';

/**
 * HeroBuildV2 — the fast Build entry.
 *
 * Lightweight by construction: CSS-only decoration, static star positions and
 * colour through canonical KNOUX tokens (build-v2.module.css). No raw colours.
 */

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAfterFirstPaint } from '@/lib/motion/use-after-first-paint';
import { BuildStatusBar } from './BuildCommandRails';
import { KnouxLivingSignature } from './KnouxLivingSignature';
import s from './build-v2.module.css';

// Surface definitions — top-level destinations of the Build workspace.
const SURFACES = [
  { id: 'build', label: 'Build', icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5', href: '#workspace' },
  { id: 'providers', label: 'Providers', icon: 'M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0ZM12 16v5', href: '/build/providers' },
  { id: 'models', label: 'Models', icon: 'm12 3 8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9', href: '/build/ai/models' },
  { id: 'terminal', label: 'Terminal', icon: 'M4 6l5 6-5 6M12 18h8', href: '/build/terminal' },
  { id: 'deployments', label: 'Deployments', icon: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5', href: '/build/deployments' },
] as const;

// Deterministic starfield — no runtime randomness, no re-render cost.
const STARS = Array.from({ length: 46 }, (_, index) => ({
  left: ((index * 37 + 11) % 100),
  top: ((index * 53 + 7) % 100),
  size: index % 11 === 0 ? 3 : index % 5 === 0 ? 2 : 1,
  duration: 4.6 + (index % 6) * 1.1,
  delay: -((index * 0.73) % 7.4),
  bright: index % 4 === 0,
}));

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

function surfaceFromHash(hash: string): string | null {
  const surface = SURFACES.find((entry) => entry.href === hash);
  return surface ? surface.id : null;
}

export function HeroBuildV2() {
  const [activeSurface, setActiveSurface] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return surfaceFromHash(window.location.hash);
  });
  const [tourOpen, setTourOpen] = useState(false);
  const hasPainted = useAfterFirstPaint();

  useEffect(() => {
    const applyHash = () => {
      const next = surfaceFromHash(window.location.hash);
      if (next) setActiveSurface((current) => (current === next ? current : next));
    };
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  useEffect(() => {
    if (!tourOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTourOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [tourOpen]);

  const stars = useMemo(() => {
    if (!hasPainted) return null;
    return STARS.map((star, index) => (
      <span
        key={index}
        className={`${s.star} ${star.bright ? '' : s.starDim}`}
        style={{
          left: `${star.left}%`,
          top: `${star.top}%`,
          width: `${star.size}px`,
          height: `${star.size}px`,
          animationDuration: `${star.duration}s`,
          animationDelay: `${star.delay}s`,
        }}
      />
    ));
  }, [hasPainted]);

  const orbs = useMemo(() => {
    if (!hasPainted) return null;
    return ORBS.map((orb, index) => (
      <span
        key={index}
        className={s.orb}
        style={{
          left: orb.left,
          top: orb.top,
          width: `${orb.size}px`,
          height: `${orb.size}px`,
          filter: orb.blur ? `blur(${orb.blur}px)` : undefined,
          opacity: orb.alpha,
          animationDuration: `${orb.duration}s`,
          animationDelay: `${orb.delay}s`,
        }}
      />
    ));
  }, [hasPainted]);

  return (
    <div className={s.hero}>
      <div className={s.starfield} aria-hidden="true">
        {stars}
        {orbs}
      </div>

      <header className={s.heroHeader}>
        <div className={s.brandRow}>
          <div className={s.brandMark}>
            <KnouxLivingSignature />
          </div>
          <div>
            <h1 className={s.brandTitle}>KNOuX BUILD</h1>
            <p className={s.brandSub}>The development workspace</p>
          </div>
        </div>

        <div className={s.headerTools}>
          <BuildStatusBar />
          <nav className={s.surfaceRow} aria-label="Build surfaces">
            {SURFACES.map((surface) => {
              const active = activeSurface === surface.id;
              return (
                <button
                  key={surface.id}
                  type="button"
                  className={`${s.surfaceBtn} ${active ? s.surfaceBtnActive : ''}`}
                  aria-pressed={active}
                  onClick={() => {
                    setActiveSurface(surface.id);
                    if (surface.href === '#workspace') {
                      window.location.hash = '#workspace';
                    } else {
                      window.location.href = surface.href;
                    }
                  }}
                >
                  <svg className={s.surfaceGlyph} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={surface.icon} />
                  </svg>
                  {surface.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className={s.heroMain}>
        <section className={s.signatureCard} aria-labelledby="hero-title">
          <div className={s.signatureMark}>
            <KnouxLivingSignature />
          </div>
          <h2 id="hero-title" className={s.heroTitle}>Welcome to KNOuX Build</h2>
          <p className={s.heroLede}>
            Create, develop, and deploy your applications with the KNOuX build engine — providers, models,
            terminal and deployments behind one shell.
          </p>
          <div className={s.heroActions}>
            <Link href="/build/v2" className={s.primaryLink}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Start Building
            </Link>
            <button type="button" className={s.ghostBtn} onClick={() => setTourOpen(true)}>
              Quick Tour
            </button>
          </div>
        </section>
      </main>

      <footer className={s.heroFooter}>© 2027 KNOuX Build — the development workspace</footer>

      {tourOpen && (
        <div className={s.tourDialog} role="dialog" aria-modal="true" aria-labelledby="tour-title" onClick={(event) => { if (event.target === event.currentTarget) setTourOpen(false); }}>
          <div className={s.tourCard}>
            <h3 id="tour-title">Quick Tour</h3>
            <p>Pick a surface above to move between Build, Providers, Models, Terminal and Deployments. Press Escape to close.</p>
            <button type="button" className={s.primaryLink} onClick={() => setTourOpen(false)}>Got it</button>
          </div>
        </div>
      )}
    </div>
  );
}
