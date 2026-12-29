'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  KNOUX_HIDE_MASCOT_WHEN,
  KNOUX_INTRO_SRC,
  KNOUX_INTRO_STATE_EVENT,
  KNOUX_MASCOT_TARGET,
  type KnouxIntroApi,
  type KnouxIntroState,
} from './knoux-intro';

/**
 * Host for the KNOuX Living Identity (V3) intro.
 *
 * The intro is not a React-managed surface. This component does one thing:
 * load the single prebuilt runtime bundle on the client, give it a plain
 * `#knoux-intro` element that is a direct child of `<body>` (so no ancestor
 * transform/filter/perspective can trap its fixed shadow root), and mount it
 * once. The runtime owns its DOM, its shadow root and its canvases.
 *
 * Owner rules (0.0.8):
 * - first visit (no `knoux_seen`) plays the full film automatically, no gate,
 *   no "start film", no skip, no Escape, no timeouts;
 * - returning visit goes straight Home and the shell offers "Replay film";
 * - `knoux_seen` is written only when the film reaches `finished`;
 * - `?splash=off` bypasses the intro completely (no mount, no mascot);
 * - any failure (blocked bundle, no WebGL, lost context) leaves the site fully
 *   usable and logs `[KNOuX] intro disabled, continuing without it:`.
 */

type IntroWindow = Window & {
  KNOuXIdentity?: { mount: (options: Record<string, unknown>) => Promise<KnouxIntroApi> };
  __knouxBooted?: boolean;
  __knouxIntro?: { getState: () => KnouxIntroState } & KnouxIntroApi | null;
  __knouxIntroComplete?: string;
};

let loader: Promise<void> | null = null;

function loadRuntime(): Promise<void> {
  const w = window as IntroWindow;
  if (w.KNOuXIdentity && typeof w.KNOuXIdentity.mount === 'function') return Promise.resolve();
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = KNOUX_INTRO_SRC;
    script.async = true;
    script.dataset.knouxIntro = 'runtime';
    script.onload = () => {
      if (w.KNOuXIdentity && typeof w.KNOuXIdentity.mount === 'function') {
        resolve();
        return;
      }
      loader = null;
      script.remove();
      reject(new Error('KNOuXIdentity runtime missing after load'));
    };
    script.onerror = () => {
      loader = null;
      script.remove();
      reject(new Error(`failed to load ${KNOUX_INTRO_SRC}`));
    };
    document.head.appendChild(script);
  });
  return loader;
}

function announceState(reason?: string): void {
  window.dispatchEvent(new CustomEvent(KNOUX_INTRO_STATE_EVENT, { detail: reason ? { reason } : undefined }));
}

export function KnouxIntroV3() {
  const pathname = usePathname();

  useEffect(() => {
    const w = window as IntroWindow;
    if (new URLSearchParams(window.location.search).get('splash') === 'off') return;
    if (w.__knouxBooted) return;

    let dead = false;
    let stub = false;
    let container: HTMLDivElement | null = null;
    let api: KnouxIntroApi | null = null;
    w.__knouxBooted = true;

    void (async () => {
      try {
        await loadRuntime();
        if (dead) return;
        const identity = w.KNOuXIdentity;
        if (!identity || typeof identity.mount !== 'function') {
          throw new Error('KNOuXIdentity runtime unavailable');
        }

        const host = document.createElement('div');
        host.id = 'knoux-intro';
        host.setAttribute('aria-hidden', 'true');
        document.body.appendChild(host);
        container = host;

        const mounted = await identity.mount({
          container: host,
          mascotTarget: KNOUX_MASCOT_TARGET,
          firstVisitOnly: true,
          gateTimeout: 0,
          safetyTimeout: 0,
          hideMascotWhen: KNOUX_HIDE_MASCOT_WHEN,
          onReady: (runtime: KnouxIntroApi) => {
            if (dead) return;
            api = runtime;
            /* The runtime's real `getState()` returns a fuller object than
               `KnouxIntroApi`'s nominal signature; the window handle keeps the
               nominal shape (`as never` bridges the structural mismatch). */
            w.__knouxIntro = runtime as never;
            announceState();
          },
          onStateChange: () => announceState(),
          onComplete: (detail: { reason?: string }) => {
            if (detail && detail.reason) w.__knouxIntroComplete = detail.reason;
            if (detail && detail.reason === 'fallback') {
              container?.remove();
              container = null;
            }
            announceState(detail?.reason);
          },
          onError: () => announceState(),
        });

        if (dead) {
          try {
            mounted?.destroy?.();
          } catch {
            /* the runtime already tore itself down */
          }
          host.remove();
          return;
        }
        if (!api) {
          api = mounted;
          w.__knouxIntro = mounted as never;
        }
        if (mounted && mounted.getState && mounted.getState().state === 'failed') {
          host.remove();
          if (container === host) container = null;
        }
        announceState();
      } catch (error) {
        if (dead) return;
        console.warn(
          '[KNOuX] intro disabled, continuing without it:',
          error instanceof Error ? error.message : error,
        );
        container?.remove();
        container = null;
        /* Honest host-level status when the bundle itself never loaded: the
           intro did not mount, so its state is failed. `__knouxIntroComplete`
           mirrors the runtime's `onComplete({reason:'fallback'})` contract. */
        stub = true;
        w.__knouxIntro = { getState: () => ({ state: 'failed' }) } as never;
        w.__knouxIntroComplete = 'fallback';
        announceState('fallback');
      }
    })();

    return () => {
      dead = true;
      try {
        api?.destroy?.();
      } catch {
        /* ignore teardown errors from a runtime that already failed */
      }
      if (w.__knouxIntro === api || (stub && w.__knouxIntro)) w.__knouxIntro = undefined;
      api = null;
      container?.remove();
      container = null;
      if (w.__knouxBooted) delete w.__knouxBooted;
      announceState();
    };
  }, []);

  /* The header (and with it the real K brand link) is unmounted on /build and
     recreated on the way back. Re-point the mascot target after every route
     change so the Home mascot lands above the live hero K again (and falls
     back to V3's corner mascot on routes without that key). On /build the
     Living Sentinel dock (`MascotDock`, `[data-kx-mascot]`) owns the mascot
     corner, so the V3 mascot stays hidden there through the runtime's own
     `setPresence('hidden')` in addition to `hideMascotWhen`. */
  useEffect(() => {
    if (!pathname) return;
    const w = window as IntroWindow;
    const onBuild = pathname === '/build' || pathname.startsWith('/build/');
    const apply = () => {
      const runtime = w.__knouxIntro as KnouxIntroApi | null | undefined;
      if (!runtime) return;
      try {
        runtime.setPresence?.(onBuild ? 'hidden' : 'auto');
        runtime.setMascotTarget?.(KNOUX_MASCOT_TARGET);
      } catch {
        /* runtime torn down */
      }
    };
    apply();
    const raf = requestAnimationFrame(apply);
    const timers = [window.setTimeout(apply, 240), window.setTimeout(apply, 800)];
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [pathname]);

  return null;
}
