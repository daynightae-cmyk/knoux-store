import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const evidence = process.env.KNOUX_SIGNATURE_EVIDENCE || join(process.cwd(), 'qa/signature-transition');
const overlay = (page: Page) => page.locator('[data-knoux-signature]');
const particles = (page: Page) => page.locator('[data-knoux-particle-wordmark]');

/**
 * Holds the destination's RSC request open until the test releases it. This
 * makes the dark reveal, partial assembly and breathing hold deterministic
 * evidence frames instead of screenshots racing a timer.
 */
async function stallRsc(page: Page, pathname: string): Promise<() => void> {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const isDestination = url.pathname === pathname && (url.searchParams.has('_rsc') || request.headers().rsc === '1');
    if (isDestination) await gate;
    await route.fallback();
  });
  return release;
}

async function clickWithoutIntent(page: Page, href: string) {
  await page.locator(`.desktop-nav a[href="${href}"]`).evaluate((element: HTMLAnchorElement) => element.click());
}

/**
 * Screenshots are slow enough (GPU readback) that they can overlay the next
 * animation beat. The observer records every phase the browser actually
 * painted, so the phase contract is asserted independently of capture timing.
 */
async function recordPhases(page: Page) {
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as Window & { __knouxSignaturePhases?: string[] }).__knouxSignaturePhases = seen;
    const take = () => {
      const node = document.querySelector('[data-knoux-particle-wordmark]');
      const phase = node?.getAttribute('data-motion-phase');
      if (phase && seen[seen.length - 1] !== phase) seen.push(phase);
    };
    new MutationObserver(take).observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-motion-phase'],
    });
    take();
  });
}

test.beforeEach(() => mkdirSync(evidence, { recursive: true }));

test('cinematic sequence follows destination readiness and leaves visual evidence', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'capture the desktop sequence once');
  // Two full-viewport screenshots on a loaded host can take several seconds
  // each; the default 60s budget covers the choreography, not the readback.
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  // Install the RSC gate before the page loads: Next prefetches in-viewport
  // links after hydration, and a prefetch that finished before the gate was
  // installed would let the click commit immediately — racing the hold beat.
  const release = await stallRsc(page, '/products');
  await page.goto('/about');
  await recordPhases(page);
  await clickWithoutIntent(page, '/products');

  await expect(overlay(page)).toBeVisible();

  // The wordmark paints reveal → assembly → hold one beat per animation
  // frame, so a heavily loaded host needs headroom for three painted frames.
  await expect(particles(page)).toHaveAttribute('data-motion-phase', 'hold', { timeout: 20_000 });
  expect(Number(await particles(page).getAttribute('data-particle-count'))).toBeGreaterThan(500);
  // One still of the assembled identity. The reveal/assembly/dissolution beats
  // are asserted through the frame observer and evidenced by the compositor
  // screencast: screenshot readback on this host can take several seconds, and
  // a slow capture must not be confused with a slow transition.
  await page.screenshot({ path: join(evidence, '03-complete-wordmark-desktop.png') });
  release();
  // The dissolve beat is recorded by the frame observer below. Waiting on the
  // live locator for `dissolution` races the dissolve timer: if the main thread
  // is busy committing the destination for longer than the 420ms dissolve, the
  // overlay unmounts before a poll can read the attribute. Wait for the
  // overlay to leave, then assert the beats the browser recorded — including
  // that dissolution was the final beat.
  await expect(overlay(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator('main#main-content h1')).toBeVisible();
  await page.screenshot({ path: join(evidence, '05-destination-desktop.png') });
  const phases = await page.evaluate(() => (window as Window & { __knouxSignaturePhases?: string[] }).__knouxSignaturePhases ?? []);
  expect(phases).toEqual(expect.arrayContaining(['reveal', 'assembly', 'hold', 'dissolution']));
  expect(phases[phases.length - 1]).toBe('dissolution');
  expect(errors).toEqual([]);
});

test('mobile preserves the horizontal wordmark and reveals the destination without overflow', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'capture the mobile sequence once');
  // Two high-DPI full-viewport screenshots plus the gated transition exceed
  // the default budget on a loaded host.
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Install the gate before navigation so a Next prefetch cannot complete the
  // destination before the hold beat is captured.
  const release = await stallRsc(page, '/products');
  await page.goto('/about');
  await clickWithoutIntent(page, '/products');
  await expect(particles(page)).toHaveAttribute('data-motion-phase', 'hold', { timeout: 20_000 });
  expect(Number(await particles(page).getAttribute('data-particle-count'))).toBeLessThanOrEqual(720);
  await page.screenshot({ path: join(evidence, '06-complete-wordmark-mobile.png') });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  release();
  await expect(overlay(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator('main#main-content h1')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: join(evidence, '07-destination-mobile.png') });
});

test('reduced motion is a static identity with no particle animation loop', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'capture reduced motion once');
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  const release = await stallRsc(page, '/products');
  await clickWithoutIntent(page, '/products');
  await expect(overlay(page)).toHaveAttribute('data-reduced', 'true');
  await expect(particles(page)).toHaveAttribute('data-reduced', 'true');
  await expect(particles(page)).toHaveAttribute('data-frame-count', '0');
  await page.waitForTimeout(120);
  await expect(particles(page)).toHaveAttribute('data-frame-count', '0');
  await page.screenshot({ path: join(evidence, '08-reduced-motion.png') });
  release();
  await expect(overlay(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(page).toHaveURL(/\/products$/, { timeout: 30_000 });
});

test('Back and Forward complete without destroying the shared shell or stranding a veil', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'navigation lifecycle evidence once');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/about');
  await page.locator('.site-header').evaluate((element) => { (element as HTMLElement & { __persistent?: string }).__persistent = 'kept'; });
  await clickWithoutIntent(page, '/products');
  await expect(page).toHaveURL(/\/products$/);
  await expect(overlay(page)).toHaveCount(0, { timeout: 8_000 });
  await page.goBack();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator('main#main-content h1')).toBeVisible();
  await expect(overlay(page)).toHaveCount(0, { timeout: 8_000 });
  await page.goForward();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator('main#main-content h1')).toBeVisible();
  await expect(overlay(page)).toHaveCount(0, { timeout: 8_000 });
  expect(await page.locator('.site-header').evaluate((element) => (element as HTMLElement & { __persistent?: string }).__persistent)).toBe('kept');
});

test('rapid successive navigation lets the latest destination win', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'cancellation evidence once');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/about');
  const releaseProducts = await stallRsc(page, '/products');
  const releaseWordpress = await stallRsc(page, '/wordpress');
  await clickWithoutIntent(page, '/products');
  await expect(overlay(page)).toBeVisible();
  await clickWithoutIntent(page, '/wordpress');
  releaseWordpress();
  releaseProducts();
  await expect(page).toHaveURL(/\/wordpress$/, { timeout: 30_000 });
  await expect(page.locator('main#main-content')).toBeVisible();
  await expect(overlay(page)).toHaveCount(0, { timeout: 20_000 });
});

test('query-only and hash-only updates never start a page transition', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'URL filtering evidence once');
  await page.goto('/products');
  // Selecting an ingot rewrites only the query (`?system=…`), naming the
  // ledger adds only a hash. Neither is a page navigation, so neither may
  // raise the signature overlay.
  await page.getByRole('button', { name: 'KNOuX Clipboard AI' }).click();
  await expect(page).toHaveURL(/\/products\?system=knoux-clipboard-ai$/);
  await page.evaluate(() => { window.location.hash = 'foundry-ledger'; });
  await expect(page).toHaveURL(/\/products\?system=knoux-clipboard-ai#foundry-ledger$/);
  await page.waitForTimeout(180);
  await expect(overlay(page)).toHaveCount(0);
});

test('a failed navigation recovers without a stuck overlay', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'failure recovery evidence once');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/about');
  let aborted = false;
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (!aborted && url.pathname === '/products' && (url.searchParams.has('_rsc') || request.headers().rsc === '1')) {
      aborted = true;
      await route.abort('failed');
      return;
    }
    await route.continue();
  });
  await clickWithoutIntent(page, '/products');
  // The abort is observed by the route handler, not by a UI timer. Wait for
  // the real failed request before judging recovery, otherwise a fast check
  // can run before the controller has even revealed the veil.
  await expect.poll(() => aborted, { timeout: 10_000 }).toBe(true);
  await expect(page).toHaveURL(/\/products$/, { timeout: 15_000 });
  await expect(overlay(page)).toHaveCount(0);
  await expect(page.locator('main#main-content h1')).toBeVisible();
});

test('converted internal links keep the application shell instead of full-page reloading', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'internal Link evidence once');
  await page.goto('/products/knoux-one');
  await page.locator('.site-header').evaluate((element) => { (element as HTMLElement & { __persistent?: string }).__persistent = 'kept'; });
  const link = page.getByRole('link', { name: 'Request access' }).first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(overlay(page)).toHaveCount(0, { timeout: 8_000 });
  expect(await page.locator('.site-header').evaluate((element) => (element as HTMLElement & { __persistent?: string }).__persistent)).toBe('kept');
});

test('Arabic RTL keeps the wordmark horizontal and the composition intact', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'capture the RTL sequence once');
  // Hydration, the gated RSC request and a full-viewport screenshot on a
  // loaded host can take longer than the default 60s budget together.
  test.setTimeout(120_000);
  await page.addInitScript(() => window.localStorage.setItem('knoux.sentinel.language', 'ar'));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/about');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const release = await stallRsc(page, '/products');
  await clickWithoutIntent(page, '/products');
  await expect(particles(page)).toHaveAttribute('data-motion-phase', 'hold', { timeout: 20_000 });
  expect(await particles(page).evaluate((element) => getComputedStyle(element).direction)).toBe('ltr');
  await page.screenshot({ path: join(evidence, '09-rtl-arabic-hold.png') });
  release();
  await expect(overlay(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(page).toHaveURL(/\/products$/, { timeout: 30_000 });
});

test('tablet portrait and landscape contain the artwork without sideways scroll', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet', 'capture tablet geometry once');
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  for (const [width, height, shot] of [[820, 1180, '10-tablet-portrait'], [1180, 820, '11-tablet-landscape']] as const) {
    await page.setViewportSize({ width, height });
    const release = await stallRsc(page, '/products');
    await page.goto('/about');
    await clickWithoutIntent(page, '/products');
    await expect(particles(page)).toHaveAttribute('data-motion-phase', 'hold', { timeout: 20_000 });
    await page.screenshot({ path: join(evidence, `${shot}-hold.png`) });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    release();
    await expect(overlay(page)).toHaveCount(0, { timeout: 20_000 });
    await expect(page).toHaveURL(/\/products$/, { timeout: 30_000 });
  }
});

test('landscape phone keeps the horizontal wordmark above the fold', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'capture landscape phone once');
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 915, height: 412 });
  const release = await stallRsc(page, '/products');
  await page.goto('/about');
  await clickWithoutIntent(page, '/products');
  await expect(particles(page)).toHaveAttribute('data-motion-phase', 'hold', { timeout: 20_000 });
  await page.screenshot({ path: join(evidence, '12-mobile-landscape-hold.png') });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  release();
  await expect(overlay(page)).toHaveCount(0, { timeout: 20_000 });
});

test('WordPress Studio loads on first entry and remains functional', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'lazy Studio evidence once');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/wordpress');
  await page.locator('[data-enter-studio]').first().click();
  await expect(page.locator('dialog#studio')).toBeVisible();
  await expect(page.locator('#wordpress-studio-title')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-studio-aside]')).toBeVisible();
  expect(errors).toEqual([]);
});
