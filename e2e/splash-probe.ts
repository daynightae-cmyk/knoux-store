import type { Page } from '@playwright/test';

/**
 * Test-only observer for the opening splash. Installed with
 * `page.addInitScript(SPLASH_PROBE_SCRIPT)` before `page.goto`, it records
 * every scene/rig transition from the first DOM mutation until the overlay is
 * removed, without touching the application code or timers.
 */
export type ProbeSnapshot = {
  scene: string | null;
  mode: string | null;
  loco: string | null;
  eyes: string | null;
  open: string | null;
  rigs: number;
  ready: string | null;
  leaving: boolean;
  t: number;
  key?: string;
};

export type SplashProbe = {
  snapshots: ProbeSnapshot[];
  scenes: (string | null)[];
  maxRigs: number;
  leavingAt: number | null;
  leavingDuration: string | null;
  removedAt: number | null;
  releasedAt: number | null;
  lastScene?: string | null;
};

export const SPLASH_PROBE_SCRIPT = `(() => {
  const log = {
    snapshots: [], scenes: [], maxRigs: 0, leavingAt: null, leavingDuration: null,
    removedAt: null, releasedAt: null, lastScene: null,
  };
  window.__splashProbe = log;
  let had = false;
  const snap = () => {
    const html = document.documentElement;
    if (log.releasedAt === null && had && !html.hasAttribute('data-site-splash')) {
      log.releasedAt = performance.now();
    }
    const splash = document.querySelector('[data-splash]');
    if (!splash) {
      if (had && log.removedAt === null) log.removedAt = performance.now();
      return;
    }
    had = true;
    const rig = splash.querySelector('[data-kx-mascot] svg');
    const entry = {
      scene: splash.getAttribute('data-scene'),
      mode: splash.getAttribute('data-mode'),
      loco: rig ? rig.getAttribute('data-loco') : null,
      eyes: rig ? rig.getAttribute('data-eyes') : null,
      open: rig ? rig.getAttribute('data-open') : null,
      rigs: splash.querySelectorAll('[data-kx-mascot] svg').length,
      ready: splash.getAttribute('data-app-ready'),
      // CSS Modules suffix the state class (hash_splash hash_leaving),
      // so match the token, not the whitespace-bounded word.
      leaving: splash.className.split(/\\s+/).some((token) => token === 'leaving' || token.endsWith('_leaving')),
      t: performance.now(),
    };
    if (entry.rigs > log.maxRigs) log.maxRigs = entry.rigs;
    const key = [entry.scene, entry.mode, entry.loco, entry.eyes, entry.open, entry.rigs, entry.ready, entry.leaving].join('|');
    const prev = log.snapshots[log.snapshots.length - 1];
    if (!prev || prev.key !== key) {
      entry.key = key;
      log.snapshots.push(entry);
    }
    if (entry.scene && log.lastScene !== entry.scene) {
      log.lastScene = entry.scene;
      log.scenes.push(entry.scene);
    }
    if (entry.leaving && log.leavingAt === null) {
      log.leavingAt = entry.t;
      log.leavingDuration = getComputedStyle(splash).animationDuration;
    }
  };
  const boot = () => {
    new MutationObserver(snap).observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-scene', 'data-mode', 'data-loco', 'data-eyes', 'data-open', 'data-app-ready', 'data-site-splash', 'class'],
    });
    snap();
    const tick = () => {
      snap();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();`;

export async function readProbe(page: Page): Promise<SplashProbe> {
  const probe = await page.evaluate(() => (window as unknown as { __splashProbe?: SplashProbe }).__splashProbe ?? null);
  if (!probe) throw new Error('splash probe was not installed');
  return probe;
}
