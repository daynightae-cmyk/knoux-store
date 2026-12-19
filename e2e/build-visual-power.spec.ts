import { test, expect } from '@playwright/test';

/**
 * Build visual-power contracts.
 *
 * Two things are measured here, both of them properties a build cannot prove:
 *
 *   1. the numbered workspace destinations are real, full-size targets at every
 *      supported width — not small text;
 *   2. a client-side move between Build surfaces runs the KNOUX platform
 *      transition exactly once, never on a hard load, and never under reduced
 *      motion.
 *
 * The transition is presentational, so the assertions are about the attribute
 * contract (`data-route-count`) and computed styles rather than pixels.
 */

const viewports = [[1440, 900], [1366, 768], [1024, 768], [820, 1180], [390, 844], [360, 800]] as const;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Visual power verification'));
});

for (const [width, height] of viewports) {
  test(`numbered destinations are full-size blocks at ${width}x${height}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Explicit viewports are supplied here.');
    await page.setViewportSize({ width, height });
    await page.goto('/build');
    // The landing paints the One Platform constellation until the stored intent
    // compiles; the rail is deliberately hidden while that constellation owns
    // the stage, so measure the workspace rail after it returns.
    await expect(page.locator('html')).not.toHaveAttribute('data-build-constellation', '');
    if (width <= 1024) await page.getByRole('button', { name: 'Open workspace navigation' }).click();
    await expect(page.locator('.r3-sidebar')).toBeVisible();

    // R3 renders the first nine numbered destinations in the rail and the
    // remaining eight in its «More destinations» disclosure; all 17 exist.
    const links = page.locator('.r3-nav-link[href]');
    await expect(links).toHaveCount(9);
    await expect(page.locator('.r3-sidebar__nav a[href]')).toHaveCount(17);
    const heights = await links.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
    for (const value of heights) expect(value).toBeGreaterThanOrEqual(44);

    // The code badge and the label share the block; the active item still owns
    // the aria-current contract the rest of the suite navigates by.
    await expect(page.locator('.r3-nav-link[href="/build"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.r3-nav-link[href="/build/apps"]')).toContainText('Apps');
    expect(await page.locator('.r3-nav-link[href="/build/apps"] .r3-nav-link__code').innerText()).toBe('04');

    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    expect(await page.locator('.r3-sidebar__nav').evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  });
}

test('providers keeps the same block geometry at 1366x768', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Explicit viewport is supplied here.');
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/build/providers');
  await expect(page.locator('.dev-sidebar')).toBeVisible();

  // The provider surface carries its own density overrides; the numbered
  // destinations must still be full-size blocks there, not shrunk chrome.
  const links = page.locator('.dev-nav-link[href]');
  await expect(links).toHaveCount(17);
  const heights = await links.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
  for (const value of heights) expect(value).toBeGreaterThanOrEqual(44);
  expect(await page.locator('.dev-sidebar nav').evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
});

test('client navigation runs the KNOUX platform transition once', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'One deterministic navigation probe is enough.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/build');

  const overlay = page.locator('[data-route-transition]');
  await expect(overlay).toHaveAttribute('data-route-count', '0');
  await expect(overlay).toHaveAttribute('aria-hidden', 'true');
  await expect(overlay).toHaveCSS('pointer-events', 'none');
  await expect(overlay).not.toHaveClass(/is-active/);

  await page.locator('.r3-nav-link[href="/build/apps"]').click();
  await expect(page).toHaveURL(/\/build\/apps$/);
  await expect(overlay).toHaveAttribute('data-route-count', '1');
  await expect(overlay).not.toHaveClass(/is-active/, { timeout: 5000 });
  await expect(page.locator('.dev-nav-link[href="/build/apps"]')).toHaveAttribute('aria-current', 'page');

  // The overlay never becomes a tab stop or a screen-reader surface.
  await expect(overlay.locator('a, button, input, [tabindex]')).toHaveCount(0);
});

test('reduced motion never mounts the platform transition', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Mirrors the desktop probe.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/build');

  const overlay = page.locator('[data-route-transition]');
  await page.locator('.r3-nav-link[href="/build/services"]').click();
  await expect(page).toHaveURL(/\/build\/services$/);
  await expect(overlay).toHaveAttribute('data-route-count', '0');
  await expect(overlay).not.toHaveClass(/is-active/);
  await expect(overlay).toBeHidden();
});
