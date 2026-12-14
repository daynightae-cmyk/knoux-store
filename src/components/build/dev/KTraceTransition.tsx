'use client';

/**
 * K-TRACE — The Neural Handoff
 *
 * A signature transition that emits a fine gold signal from the navigation
 * destination, traveling through a precise violet/gold path along the Build
 * shell. The main workspace remains visible throughout.
 */
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import styles from './ktrace-transition.module.css';

const REVEAL_AFTER_MS = 220;
const RECOVERY_MS = 8000;

function buildPath(pathname: string) {
  return pathname === '/build' || pathname.startsWith('/build/');
}

function intendedAnchor(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (!(event.target instanceof Element)) return null;
  const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return null;
  const destination = new URL(anchor.href, window.location.href);
  const current = new URL(window.location.href);
  if (destination.origin !== current.origin || !buildPath(destination.pathname) || destination.pathname === current.pathname) return null;
  return destination;
}

export function KTraceTransition() {
  const pathname = usePathname();
  const traceRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const finishIntent = useRef<() => void>(() => {});

  useEffect(() => {
    const element = traceRef.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let revealTimer = 0;
    let recoveryTimer = 0;

    const clear = () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(recoveryTimer);
      revealTimer = 0;
      recoveryTimer = 0;
      element.classList.remove(styles['is-active']);
      element.classList.remove(styles['is-arriving']);
    };
    finishIntent.current = clear;

    const begin = (destination: URL) => {
      if (motion.matches || !buildPath(destination.pathname)) return;
      clear();
      element.dataset.destination = destination.pathname;
      revealTimer = window.setTimeout(() => {
        if (!motion.matches) element.classList.add(styles['is-active']);
      }, REVEAL_AFTER_MS);
      recoveryTimer = window.setTimeout(clear, RECOVERY_MS);
    };

    const click = (event: MouseEvent) => {
      const destination = intendedAnchor(event);
      if (destination) begin(destination);
    };
    const history = () => begin(new URL(window.location.href));
    const pageHide = () => clear();

    document.addEventListener('click', click, { capture: true, passive: true });
    window.addEventListener('popstate', history);
    window.addEventListener('pagehide', pageHide);
    window.addEventListener('pageshow', pageHide);
    motion.addEventListener('change', clear);
    return () => {
      clear();
      finishIntent.current = () => {};
      document.removeEventListener('click', click, true);
      window.removeEventListener('popstate', history);
      window.removeEventListener('pagehide', pageHide);
      window.removeEventListener('pageshow', pageHide);
      motion.removeEventListener('change', clear);
    };
  }, []);

  useEffect(() => {
    const element = traceRef.current;
    if (!element) return;
    if (first.current) {
      first.current = false;
      finishIntent.current();
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishIntent.current();
      return;
    }

    finishIntent.current();
    element.classList.add(styles['is-arriving']);
    const settle = window.setTimeout(() => {
      element.classList.remove(styles['is-arriving']);
    }, 600);
    return () => {
      window.clearTimeout(settle);
      element.classList.remove(styles['is-arriving']);
    };
  }, [pathname]);

  return (
    <div 
      className={styles['ktrace']} 
      ref={traceRef} 
      data-ktrace 
      aria-hidden="true"
    >
      {/* Signal path SVG */}
      <svg className={styles['ktrace__path']} viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ktrace-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--signal-amber)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--signal-amber)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--signal-amber)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path 
          d="M 0 50 Q 50 50 100 50" 
          fill="none" 
          stroke="url(#ktrace-gradient)" 
          strokeWidth="0.5"
          className={styles['ktrace__signal-path']}
        />
      </svg>
      
      {/* Luminous particle */}
      <div className={styles['ktrace__particle']} />
      
      {/* Edge sweep */}
      <div className={styles['ktrace__sweep']} />
    </div>
  );
}
