import { expect, test, type Page } from '@playwright/test';

/**
 * V3 "The Living Identity" splash cutout contract.
 *
 * The pre-V3 KnouxSplash (`[data-splash]` scenes mystery / welcome / cheer)
 * was retired by the owner-approved V3 order and replaced by the locked
 * KnouxIntroV3 runtime mounted into `#knoux-intro`. This spec asserts what
 * remains true of the real splash: a fresh visitor gets the `#knoux-intro`
 * mount with the living mascot drawn on one canvas inside the runtime's open
 * shadow host (no raster fallback element), the first-visit film exposes no
 * gate / enter / skip control, and the splash never introduces horizontal
 * overflow — including at 390×844. Film timing and fallbacks live in
 * `e2e/splash-pace.spec.ts`.
 */
test.use({ reducedMotion: 'no-preference' });

type IntroWindow = Window & { __knouxIntro?: { getState(): { state: string } } };

async function openFresh(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.removeItem('knoux_seen');
      sessionStorage.clear();
    } catch {
      /* storage may be unavailable */
    }
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(
    () => (window as unknown as IntroWindow).__knouxIntro?.getState().state === 'film',
    undefined,
    { timeout: 30_000, polling: 100 },
  );
}

test('the splash is the locked V3 intro host with one living mascot canvas and no raster fallback', async ({ page }) => {
  await openFresh(page);
  const host = page.locator('#knoux-intro');
  await expect(host).toHaveCount(1);

  // The V3 runtime renders the mascot on its own canvas inside the host's
  // open shadow root; Playwright locators pierce it.
  const canvas = host.locator('.kx-host canvas.kx-canvas');
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(viewport.width - 1);
  expect(box!.height).toBeGreaterThanOrEqual(viewport.height - 1);

  // First-visit film: no gate, no enter prompt, no skip control.
  await expect(host.locator('.kx-enter')).toBeHidden();
  await expect(host.locator('.kx-skip')).toBeHidden();
  await expect(host.locator('.kx-gate')).toBeHidden();

  // The cutout is drawn by the runtime; the host must not smuggle a raster
  // frame, badge or second rig as a picture element.
  expect(await host.locator('canvas.kx-canvas').count()).toBe(1);
  expect(await host.locator('img, picture, video, iframe, object, embed').count()).toBe(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test.describe('mobile 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the V3 splash lockup fits the narrow viewport with no horizontal overflow', async ({ page }) => {
    await openFresh(page);
    const host = page.locator('#knoux-intro');
    await expect(host).toHaveCount(1);
    const canvas = host.locator('.kx-host canvas.kx-canvas');
    await expect(canvas).toBeVisible();

    const box = await canvas.boundingBox();
    const viewport = page.viewportSize()!;
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(-1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(box!.width).toBeGreaterThan(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
