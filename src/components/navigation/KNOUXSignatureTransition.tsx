'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  GlobalTransitionController,
  destinationPath,
  normalizePathname,
  shouldUseSignatureTransition,
} from '@/lib/navigation/signature-transition';
import { KNOUXParticleWordmark } from './KNOUXParticleWordmark';
import styles from './KNOUXSignatureTransition.module.css';

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  return reduced;
}

function eligibleAnchor(event: Event): HTMLAnchorElement | null {
  if (!(event.target instanceof Element)) return null;
  const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!anchor || anchor.hasAttribute('download') || anchor.dataset.noSignatureTransition !== undefined) return null;
  if (anchor.target && anchor.target !== '_self') return null;
  if (anchor.rel.split(/\s+/).includes('external') || anchor.getAttribute('role') === 'tab') return null;
  const href = anchor.getAttribute('href')?.trim();
  if (!href || href.startsWith('#') || /^(mailto|tel|javascript|data|blob):/i.test(href)) return null;
  return anchor;
}

function pageDestination(anchor: HTMLAnchorElement): URL | null {
  const current = new URL(window.location.href);
  const destination = new URL(anchor.href, current);
  return shouldUseSignatureTransition(current, destination) ? destination : null;
}

/**
 * Joins real App Router commits to link/history intent. Next.js still owns all
 * fetching, caching, scroll restoration and rendering; nothing here prevents a
 * click, keys a page, remounts the shell or manufactures progress.
 */
function NavigationLifecycleAdapter({ controller }: { controller: GlobalTransitionController }) {
  const pathname = usePathname();
  const router = useRouter();
  const previous = useRef<URL | null>(null);
  const prefetched = useRef(new Set<string>());
  const intentTimers = useRef(new Map<HTMLAnchorElement, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const next = new URL(window.location.href);
    const prior = previous.current;
    previous.current = next;
    if (!prior || normalizePathname(prior.pathname) === normalizePathname(next.pathname)) return;

    const id = controller.arrive(prior, next);
    let second = 0;
    const first = requestAnimationFrame(() => {
      // Two frames prove the committed destination reached the compositor;
      // readiness is never inferred from a timer or a network request count.
      second = requestAnimationFrame(() => controller.commit(next.pathname, id));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [controller, pathname]);

  useEffect(() => {
    const timers = intentTimers.current;
    const clearIntent = (anchor: HTMLAnchorElement) => {
      const timer = timers.get(anchor);
      if (timer) clearTimeout(timer);
      timers.delete(anchor);
    };

    const schedulePrefetch = (event: Event) => {
      const anchor = eligibleAnchor(event);
      if (!anchor || timers.has(anchor)) return;
      if (event instanceof PointerEvent && event.pointerType === 'touch') return;
      const destination = pageDestination(anchor);
      if (!destination) return;
      const connection = (navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }).connection;
      if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '')) return;

      const timer = setTimeout(() => {
        timers.delete(anchor);
        const href = `${destination.pathname}${destination.search}`;
        if (prefetched.current.has(href)) return;
        prefetched.current.add(href);
        try {
          router.prefetch(href);
          anchor.dataset.knouxIntentPrefetched = 'true';
        } catch {
          // Prefetch is an optimization only. A refused prefetch must never
          // affect the actual click or leave a transition running.
          prefetched.current.delete(href);
        }
      }, 120);
      timers.set(anchor, timer);
    };

    const releasePrefetch = (event: Event) => {
      const anchor = eligibleAnchor(event);
      if (anchor) clearIntent(anchor);
    };

    const onClick = (event: MouseEvent) => {
      // Next Link deliberately prevents the native default in its own React
      // handler. Capture the intent before that handler; defaultPrevented here
      // would incorrectly suppress every client-side KNOUX navigation.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = eligibleAnchor(event);
      if (!anchor) return;
      clearIntent(anchor);
      const destination = pageDestination(anchor);
      if (!destination) return;
      controller.begin(new URL(window.location.href), destination);
    };

    const onHistory = () => {
      const destination = new URL(window.location.href);
      const current = previous.current ?? destination;
      controller.begin(current, destination);
    };
    const cancel = () => controller.cancel();

    document.addEventListener('pointerover', schedulePrefetch, { passive: true });
    document.addEventListener('focusin', schedulePrefetch);
    document.addEventListener('pointerout', releasePrefetch, { passive: true });
    document.addEventListener('focusout', releasePrefetch);
    document.addEventListener('click', onClick, { capture: true, passive: true });
    window.addEventListener('popstate', onHistory);
    window.addEventListener('pagehide', cancel);
    window.addEventListener('pageshow', cancel);
    return () => {
      document.removeEventListener('pointerover', schedulePrefetch);
      document.removeEventListener('focusin', schedulePrefetch);
      document.removeEventListener('pointerout', releasePrefetch);
      document.removeEventListener('focusout', releasePrefetch);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onHistory);
      window.removeEventListener('pagehide', cancel);
      window.removeEventListener('pageshow', cancel);
      for (const anchor of timers.keys()) clearIntent(anchor);
    };
  }, [controller, router]);

  return null;
}

export function KNOUXSignatureTransition() {
  const [controller] = useState(() => new GlobalTransitionController());
  const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getServerSnapshot);
  const reduced = useReducedMotion();

  useEffect(() => () => controller.dispose(), [controller]);

  return (
    <>
      <NavigationLifecycleAdapter controller={controller} />
      {snapshot.visibleAt !== null ? (
        <div
          className={`${styles.signature} ${snapshot.phase === 'revealing' ? styles.revealing : ''}`}
          data-knoux-signature
          data-phase={snapshot.phase}
          data-transition-id={snapshot.id}
          data-transition-count={snapshot.transitionCount}
          data-reduced={reduced}
          data-destination={destinationPath(new URL(snapshot.toPath, 'https://knoux.store'))}
          aria-hidden="true"
        >
          <div className={styles.ambient} />
          <div className={styles.vignette} />
          <div className={styles.arc} />
          <KNOUXParticleWordmark visibleAt={snapshot.visibleAt} revealAt={snapshot.revealAt} />
          <div className={styles.horizon} />
          <div className={styles.floor} />
          <div className={styles.meta}>
            <span><i /> KNOUX / SIGNATURE</span>
            <span>{snapshot.toPath}</span>
          </div>
        </div>
      ) : null}
    </>
  );
}
