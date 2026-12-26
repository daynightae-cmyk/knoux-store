import { expect, test } from '@playwright/test';

/**
 * V3 "The Living Identity" intro — Playwright acceptance spec.
 *
 * Replaces the retired KnouxSplash pace suite (which was removed together with
 * `src/components/identity/KnouxSplash.pace.ts`). These tests cover the same
 * contract areas through the new runtime, which is the single IIFE bundle at
 * `public/vendor/knoux-identity/knoux-identity.iife.js` mounted by
 * `src/components/identity/KnouxIntroV3.tsx` into `#knoux-intro`.
 *
 * Mirrors reverify/splash/_acceptance-v3.mjs (the live dev-server harness):
 *   #1 first visit  -> full 31.4 s film, no gate, no skip, Esc inert
 *   #2 returning    -> Home at once, replay twice, Esc ends replay
 *   #4 fallbacks    -> bundle blocked / WebGL unavailable still open the site
 *   #7 reduced      -> still tableau with "دخول"
 *   #9 integration  -> ?splash=off is a silent bypass; canvases hidden in Home
 */

test.use({ reducedMotion: 'no-preference' });

type IntroState = {
  state: string;
  presence: string;
  paused: boolean;
  muted: boolean;
  reducedMotion: boolean;
  quiet: boolean;
  time: number;
  pausedByHidden: boolean;
};

declare global {
  interface Window {
    __knouxIntro?: { getState(): IntroState };
    __knouxIntroComplete?: string;
  }
}

const state = (page: import('@playwright/test').Page) =>
  page.evaluate(() => window.__knouxIntro?.getState() ?? null);

const waitState = (page: import('@playwright/test').Page, s: string, timeout = 180_000) =>
  page.waitForFunction(
    (expected) => window.__knouxIntro?.getState().state === expected,
    s,
    { timeout, polling: 100 },
  );

/** Fresh visitor storage for every test (no knoux_seen). */
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    try {
      localStorage.removeItem('knoux_seen');
      sessionStorage.clear();
    } catch {
      /* storage may be unavailable */
    }
  });
});

test('first visit: the film starts by itself, no gate, no skip control, Esc does not end it', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  // No gate: the film begins on its own.
  await waitState(page, 'film', 30_000);
  const s = (await state(page))!;
  expect(s.state).toBe('film');
  expect(s.reducedMotion).toBe(false);

  // "ابدأ الفيلم" gate is never shown; skip is hidden for the first visit.
  const host = page.locator('#knoux-intro');
  await expect(host).toHaveCount(1);
  await expect(host.locator('.kx-enter')).toBeHidden();
  await expect(host.locator('.kx-skip')).toBeHidden();
  await expect(host.locator('.kx-gate')).toBeHidden();

  // Esc during the first-visit film does not end or skip it.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1_200);
  const mid = (await state(page))!;
  expect(mid.state).toBe('film');

  // The film reaches its end on its own: Home + knoux_seen=1.
  await waitState(page, 'home');
  const end = (await state(page))!;
  expect(end.state).toBe('home');
  await expect
    .poll(() => page.evaluate(() => window.__knouxIntroComplete))
    .toBe('finished');
  expect(await page.evaluate(() => localStorage.getItem('knoux_seen'))).toBe('1');
});

test('returning visitor: lands in Home at once, replay twice, Esc ends a replay', async ({ page }) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('knoux_seen', '1');
    } catch {
      /* ignore */
    }
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  // Home immediately — no film, no gate.
  await waitState(page, 'home', 30_000);
  const s = (await state(page))!;
  expect(s.state).toBe('home');
  expect(s.time).toBe(0);
  expect(await page.evaluate(() => window.__knouxIntroComplete)).toBe('seen');

  // The mascot canvas (open shadow root) is parked above the real hero K:
  // V3's homeSpot() centres it on the target's centre minus 76*s, so its box
  // overlaps the key's top edge by a few px (feet touch the key). Both must be
  // on the same column (x-range) and the canvas must not extend below the key.
  const canvas = page.locator('#knoux-intro .kx-host canvas.kx-canvas');
  await expect(canvas).toBeVisible();
  const cv = await canvas.evaluate((el) => el.getBoundingClientRect().toJSON());
  const key = await page
    .locator('[data-knoux-key="hero"]')
    .evaluate((el) => el.getBoundingClientRect().toJSON());
  expect(cv.bottom).toBeLessThanOrEqual(key.bottom);
  expect(cv.x + cv.width / 2).toBeGreaterThanOrEqual(key.x);
  expect(cv.x + cv.width / 2).toBeLessThanOrEqual(key.x + key.width);

  // The header replay button replays the film twice in a row.
  const replay = page.locator('.header-replay');
  await expect(replay).toBeVisible();
  const box = await replay.evaluate((el) => el.getBoundingClientRect());
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await replay.click();
  await waitState(page, 'film');
  await page.waitForTimeout(900);
  expect(((await state(page))! as IntroState).time).toBeGreaterThan(0);

  // Esc during a returning replay ends it (skip allowed).
  await page.keyboard.press('Escape');
  await expect
    .poll(() => page.evaluate(() => window.__knouxIntroComplete))
    .toBe('skipped');

  // knoux_seen is untouched by the skipped replay.
  expect(await page.evaluate(() => localStorage.getItem('knoux_seen'))).toBe('1');

  await replay.click();
  await waitState(page, 'film');
  await page.keyboard.press('Escape');
  await expect
    .poll(() => page.evaluate(() => window.__knouxIntroComplete))
    .toBe('skipped');
});

test.describe('fallbacks', () => {
  test('bundle blocked: the site opens normally and warns `[KNOuX] intro disabled`', async ({ page }) => {
    test.setTimeout(60_000);
    const warnings: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'warning') warnings.push(m.text());
    });
    await page.route('**/vendor/knoux-identity/knoux-identity.iife.js', (route) => route.abort());

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect
      .poll(() => page.evaluate(() => window.__knouxIntroComplete), { timeout: 60_000 })
      .toBe('fallback');

    // Site content is really there and the intro host was torn down.
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('#knoux-intro')).toHaveCount(0);

    // The honest warning, and nothing else from the intro.
    expect(warnings.some((w) => w.includes('[KNOuX] intro disabled, continuing without it:'))).toBe(true);

    // The site is interactive through a real navigation.
    await page.locator('.site-header a[href="/build"]').first().click();
    await expect(page).toHaveURL(/\/build$/);
  });

  test('WebGL unavailable: the site opens normally through the fallback path', async ({ page }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (typeof type === 'string' && type.toLowerCase().includes('webgl')) return null;
        return orig.call(this, type, ...(rest as []));
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    const warnings: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'warning') warnings.push(m.text());
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect
      .poll(() => page.evaluate(() => window.__knouxIntroComplete), { timeout: 90_000 })
      .toBe('fallback');

    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('#knoux-intro')).toHaveCount(0);
    expect(warnings.some((w) => w.includes('[KNOuX] intro disabled, continuing without it:'))).toBe(true);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('still tableau with a "دخول" button; no film, no skip; Enter reaches Home without writing knoux_seen', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await waitState(page, 'still', 60_000);
    const s = (await state(page))!;
    expect(s.reducedMotion).toBe(true);

    const host = page.locator('#knoux-intro');
    const enter = host.locator('.kx-enter');
    await expect(enter).toBeVisible();
    expect(((await enter.textContent()) ?? '').trim()).toBe('دخول');
    await expect(enter).toBeFocused();
    await expect(host.locator('.kx-skip')).toBeHidden();

    // The official KNOuX mark carries the label for assistive tech.
    const mark = host.locator('.kx-mark');
    await expect(mark).toBeVisible();

    await enter.click();
    await waitState(page, 'home');
    expect(await page.evaluate(() => window.__knouxIntroComplete)).toBe('reduced');
    expect(await page.evaluate(() => localStorage.getItem('knoux_seen'))).toBeNull();
  });
});

test.describe('integration', () => {
  for (const route of ['/', '/build', '/build/providers']) {
    test(`?splash=off is a silent bypass on ${route}`, async ({ page }) => {
      test.setTimeout(30_000);
      const requests: string[] = [];
      page.on('request', (r) => requests.push(r.url()));
      await page.goto(`${route}?splash=off`, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('#knoux-intro')).toHaveCount(0);
      expect(await page.evaluate(() => Boolean((window as { KNOuXIdentity?: unknown }).KNOuXIdentity))).toBe(false);
      expect(await page.evaluate(() => window.__knouxIntroComplete)).toBeUndefined();
      expect(requests.some((u) => u.includes('/vendor/knoux-identity/'))).toBe(false);
      await expect(page.locator('h1').first()).toBeVisible();
    });
  }

  test('world/storm canvases are display:none once the intro reaches Home', async ({ page }) => {
    test.setTimeout(60_000);
    await page.addInitScript(() => {
      try {
        localStorage.setItem('knoux_seen', '1');
      } catch {
        /* ignore */
      }
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitState(page, 'home', 30_000);

    const canvases = page.locator('#knoux-intro > canvas');
    await expect(canvases).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await expect(canvases.nth(i)).toHaveCSS('display', 'none');
    }

    // The mascot canvas (the intro's `.kx-canvas` in its open shadow root) is
    // visible and pointer-transparent above the page.
    const mascot = page.locator('#knoux-intro .kx-host canvas.kx-canvas');
    await expect(mascot).toBeVisible();
    expect(await mascot.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
  });
});
