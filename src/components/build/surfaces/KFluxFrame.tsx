'use client';

import { ReactNode, useRef, useSyncExternalStore } from 'react';
import styles from './kflux-frame.module.css';

interface KFluxFrameProps {
  children: ReactNode;
  state?: 'idle' | 'validating' | 'routing' | 'generating' | 'review' | 'success' | 'error' | 'connected';
  className?: string;
}

export function KFluxFrame({ children, state = 'idle', className = '' }: KFluxFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  // External media state is read through useSyncExternalStore: no setState in an
  // effect, no hydration mismatch and live reaction to the OS preference.
  const prefersReducedMotion = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );

  return (
    <div 
      ref={frameRef}
      className={`${styles['kflux-frame']} ${styles[`kflux-frame--${state}`]} ${className}`}
      data-state={state}
      data-reduced-motion={prefersReducedMotion}
    >
      {/* Architectural inner border */}
      <div className={styles['kflux-inner-border']} />
      
      {/* Deep violet atmospheric outer halo */}
      <div className={styles['kflux-outer-halo']} />
      
      {/* Gold/yellow signal path following perimeter */}
      <svg className={styles['kflux-signal-path']} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="kflux-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--signal-amber)" stopOpacity="0.8" />
            <stop offset="50%" stopColor="var(--signal-amber)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--signal-amber)" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        <rect 
          x="2" y="2" width="96" height="96" 
          fill="none" 
          stroke="url(#kflux-gradient)" 
          strokeWidth="0.5"
          className={styles['kflux-signal-rect']}
        />
      </svg>
      
      {/* Four corner anchor nodes */}
      <div className={`${styles['kflux-anchor']} ${styles['kflux-anchor--tl']}`} />
      <div className={`${styles['kflux-anchor']} ${styles['kflux-anchor--tr']}`} />
      <div className={`${styles['kflux-anchor']} ${styles['kflux-anchor--bl']}`} />
      <div className={`${styles['kflux-anchor']} ${styles['kflux-anchor--br']}`} />
      
      {/* Neural connection points */}
      <div className={styles['kflux-neural-points']}>
        <span className={styles['kflux-neural-point']} style={{ top: '20%', left: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ top: '50%', left: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ top: '80%', left: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ top: '20%', right: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ top: '50%', right: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ top: '80%', right: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ left: '20%', top: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ left: '50%', top: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ left: '80%', top: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ left: '20%', bottom: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ left: '50%', bottom: '2%' }} />
        <span className={styles['kflux-neural-point']} style={{ left: '80%', bottom: '2%' }} />
      </div>
      
      {/* Kinetic Signal Pulse */}
      {!prefersReducedMotion && (
        <div className={styles['kflux-pulse-container']}>
          <div className={styles['kflux-pulse']} />
          {(state === 'generating' || state === 'routing') && (
            <>
              <div className={styles['kflux-pulse']} style={{ animationDelay: '0.5s' }} />
              <div className={styles['kflux-pulse']} style={{ animationDelay: '1s' }} />
            </>
          )}
        </div>
      )}
      
      {/* Inner reflection */}
      <div className={styles['kflux-inner-reflection']} />
      
      {/* Actual content */}
      <div className={styles['kflux-content']}>
        {children}
      </div>
    </div>
  );
}
