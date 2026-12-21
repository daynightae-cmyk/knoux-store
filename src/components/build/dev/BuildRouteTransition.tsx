'use client';

/**
 * Build-local pending-navigation feedback.
 *
 * Link/history events provide intent and `usePathname` confirms the committed
 * destination. Fast commits clear the pending timer before any veil exists;
 * only slow navigation reveals the compact Living K. The counter remains a
 * diagnostic of real Build-to-Build commits, not a claim that a loader painted.
 */
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { KnouxLivingSignature } from './KnouxLivingSignature';

const REVEAL_AFTER_MS = 220;
const RECOVERY_MS = 8000;
const ARRIVE_MS = 260;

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

export function BuildRouteTransition({ label, code: _code }: Readonly<{ label?: string; code?: string }>) {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const count = useRef(0);
  const finishIntent = useRef<() => void>(() => {});

  useEffect(() => {
    const element = overlay.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let revealTimer = 0;
    let recoveryTimer = 0;

    const clear = () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(recoveryTimer);
      revealTimer = 0;
      recoveryTimer = 0;
      element.classList.remove('is-active');
    };
    finishIntent.current = clear;

    const begin = (destination: URL) => {
      if (motion.matches || !buildPath(destination.pathname)) return;
      clear();
      element.dataset.destination = destination.pathname;
      revealTimer = window.setTimeout(() => {
        if (!motion.matches) element.classList.add('is-active');
      }, REVEAL_AFTER_MS);
      // Failure recovery returns to the still-usable workspace automatically;
      // there is no decorative retry button and no input is ever blocked.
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
    const element = overlay.current;
    if (!element) return;
    if (first.current) {
      first.current = false;
      element.dataset.routeCount = '0';
      finishIntent.current();
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishIntent.current();
      return;
    }

    count.current += 1;
    element.dataset.routeCount = String(count.current);
    const wasPending = element.classList.contains('is-active');
    finishIntent.current();
    const content = document.getElementById('main-content');
    if (!wasPending || !content) return;

    content.classList.remove('dev-content--arriving');
    void content.offsetWidth;
    content.classList.add('dev-content--arriving');
    const settle = window.setTimeout(() => content.classList.remove('dev-content--arriving'), ARRIVE_MS);
    return () => {
      window.clearTimeout(settle);
      content.classList.remove('dev-content--arriving');
    };
  }, [pathname]);

  return (
    <div className="dev-route-transition" ref={overlay} data-route-transition aria-hidden="true">
      <div className="dev-route-transition__veil" />
      <div className="dev-route-transition__core">
        <span className="dev-route-transition__mark">
          <KnouxLivingSignature variant="inline" state="forming" />
        </span>
        {/* VISUAL_R3 C5: the "SECTION N / KNOuX" box is removed permanently.
            The signature mark and progress bar remain the only transition. */}
        <span className="dev-route-transition__bar"><i /></span>
        <span className="dev-route-transition__label">{label ? `BUILD · ${label}` : 'BUILD ENGINE'}</span>
      </div>
    </div>
  );
}
