'use client';

/**
 * The KNOUX route transition.
 *
 * The shell lives in the Build layout, so it stays mounted while the visitor
 * moves between Build surfaces. This overlay is the moment in between: the
 * canonical KNOUX mark inside two counter-turning orbit rings, the wordmark and
 * a sweeping boot line, shown for a beat on a client-side route change and then
 * dissolved.
 *
 * It is deliberately careful:
 *   - it never appears on the initial document load (Playwright and a direct
 *     deep link both land on the page itself, not on a splash);
 *   - it is presentational only -- aria-hidden and pointer-events:none, so it
 *     never intercepts a click or a screen reader;
 *   - it is skipped entirely under prefers-reduced-motion, and the stylesheet
 *     hides it there too;
 *   - it lives inside the shell stage (position:absolute; inset:0), so it can
 *     never add a document scrollbar.
 *
 * The beat is applied imperatively because it is an external, timed visual
 * state rather than React data: there is no cascading render, and the
 * `data-route-count` probe records each activation for the browser suite even
 * when the assertion samples after the 720ms window.
 */

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';

const TRANSITION_MS = 720;

export function BuildRouteTransition({ label, code }: Readonly<{ label?: string; code?: string }>) {
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const count = useRef(0);

  useEffect(() => {
    const element = overlay.current;
    if (!element) return;
    if (first.current) {
      // A hard load or deep link: the page is already the destination.
      first.current = false;
      element.dataset.routeCount = '0';
      return;
    }
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    count.current += 1;
    element.dataset.routeCount = String(count.current);
    element.classList.add('is-active');
    // The destination surface takes one breath as the gate dissolves. The class
    // is re-armed from a forced reflow because the same element is reused on
    // every route; remounting <main> would throw away the visitor's state.
    const content = document.getElementById('main-content');
    content?.classList.remove('dev-content--arriving');
    if (content) void content.offsetWidth;
    content?.classList.add('dev-content--arriving');
    const timer = window.setTimeout(() => element.classList.remove('is-active'), TRANSITION_MS);
    const settle = window.setTimeout(() => content?.classList.remove('dev-content--arriving'), TRANSITION_MS + 120);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(settle);
      element.classList.remove('is-active');
      content?.classList.remove('dev-content--arriving');
    };
  }, [pathname]);

  return (
    <div className="dev-route-transition" ref={overlay} data-route-transition aria-hidden="true">
      <div className="dev-route-transition__veil" />
      <div className="dev-route-transition__core">
        <span className="dev-route-transition__mark">
          <svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} focusable="false">
            <defs>
              <linearGradient id="knoux-route-mark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f4ecff" />
                <stop offset="0.55" stopColor="#c6a8ff" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            {MARK_PATHS.map((path) => (
              <path key={path.id} d={path.d} fill="url(#knoux-route-mark)" />
            ))}
          </svg>
        </span>
        {code ? <span className="dev-route-transition__code">{`SECTION ${code}`}</span> : null}
        <span className="dev-route-transition__word">KNOuX</span>
        <span className="dev-route-transition__bar"><i /></span>
        <span className="dev-route-transition__label">{label ? `BUILD · ${label}` : 'BUILD ENGINE'}</span>
      </div>
    </div>
  );
}
