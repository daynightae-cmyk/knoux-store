'use client';

/**
 * Build-local pending-navigation feedback — the Living Sigil Warp.
 *
 * One emblem, one state machine. Link/history events provide intent and
 * `usePathname` confirms the committed destination. While a navigation is
 * genuinely pending:
 *   - the compact Sigil charges at the top of the content region;
 *   - a thin violet→amber trail sweeps once across the content in the reading
 *     direction (right-to-left for Arabic, left-to-right for English);
 *   - the outgoing content eases to 98% behind the trail and the incoming
 *     content resolves from 102% → 100% (CSS `.r3-warp[data-warp='enter']`).
 * There is no centred veil, no card, no spinner: the moment the destination
 * is committed the warp ends. If real data is still loading after arrival the
 * inline Living Sigil holds its Processing state instead of looping here.
 * Fast commits clear the pending timer before any warp exists.
 */
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LivingSigil } from './LivingSigil';

const REVEAL_AFTER_MS = 140;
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

function contentRegion() {
  return document.querySelector<HTMLElement>('.r3-warp');
}

export function BuildRouteTransition({ label, code: _code }: Readonly<{ label?: string; code?: string }>) {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const count = useRef(0);
  const finishIntent = useRef<() => void>(() => {});
  const [pending, setPending] = useState(false);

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
      contentRegion()?.classList.remove('is-warping');
      setPending(false);
    };
    finishIntent.current = clear;

    const begin = (destination: URL) => {
      if (!buildPath(destination.pathname)) return;
      clear();
      element.dataset.destination = destination.pathname;
      revealTimer = window.setTimeout(() => {
        element.classList.add('is-active');
        contentRegion()?.classList.add('is-warping');
        setPending(true);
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
    <div className="sigil-warp" ref={overlay} data-route-transition aria-hidden="true">
      <span className="sigil-warp__trail" />
      <span className="sigil-warp__anchor">
        <LivingSigil
          context="section-transition"
          state={pending ? 'awakening' : undefined}
          label={label ? `Section transition: ${label}` : 'Build section transition'}
        />
      </span>
    </div>
  );
}
