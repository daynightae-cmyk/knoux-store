'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Shared-element page transitions for the public editorial routes (v2 brief).
 *
 * Browsers without the View Transitions API, visitors who prefer reduced
 * motion, Build, WordPress, the store and the authenticated workspaces keep
 * the plain Next.js navigation untouched. For a plain same-origin click
 * between two public routes the click is claimed in the capture phase:
 * `preventDefault()` stops <Link> from pushing on its own while the link's
 * own onClick handlers (closing a menu, for example) still run, and the
 * router push happens inside `document.startViewTransition` so the shared
 * elements named in view-transitions.css morph instead of cutting.
 *
 * Navigation resolves when the new pathname commits to the DOM; a 2.5s
 * fallback settles the transition if a navigation is cancelled or fails, so
 * the page can never stay frozen in a transition.
 */

const PUBLIC_ROUTE = /^\/(?:$|products(?:\/|$)|web(?:\/|$)|growth(?:\/|$)|creative(?:\/|$)|solutions(?:\/|$)|work(?:\/|$)|labs(?:\/|$)|contact(?:\/|$)|about(?:\/|$)|engineering(?:\/|$)|signal(?:\/|$)|proof-lab(?:\/|$)|software(?:\/|$)|legal(?:\/|$))/;

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void> | void) => unknown;
};

export function ViewTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const settle = useRef<(() => void) | null>(null);

  useEffect(() => {
    const resolve = settle.current;
    settle.current = null;
    resolve?.();
  }, [pathname]);

  useEffect(() => {
    const doc = document as ViewTransitionDocument;
    if (typeof doc.startViewTransition !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest('a') : null;
      if (!target) return;
      if (target.target && target.target !== '_self') return;
      if (target.hasAttribute('download')) return;
      const href = target.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      let url: URL;
      try {
        url = new URL(target.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      // Same document (hash or query only) stays with the router/browser.
      if (url.pathname === window.location.pathname) return;
      if (!PUBLIC_ROUTE.test(url.pathname) || !PUBLIC_ROUTE.test(window.location.pathname)) return;

      event.preventDefault();
      const destination = url.pathname + url.search + url.hash;
      doc.startViewTransition?.(() => new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          if (settle.current === finish) settle.current = null;
          resolve();
        };
        settle.current = finish;
        router.push(destination);
        window.setTimeout(finish, 2500);
      }));
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  return null;
}
