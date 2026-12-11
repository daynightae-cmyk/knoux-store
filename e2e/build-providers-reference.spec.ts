import { test, expect } from '@playwright/test';

test.describe('Provider Constellation reference fidelity', () => {
  test('renders the orbital provider field with the router card and honest measured state', async ({ page }) => {
    await page.goto('/build/providers');
    const hero = page.locator('[data-hero]');
    await expect(hero).toBeVisible();
    await expect(hero).toHaveAttribute('aria-label', 'Provider Constellation');
    await expect(hero.locator('h1')).toHaveText('KNOUX Providers');

    // 10 provider nodes on the two rails: five per column.
    await expect(page.locator('div[data-side="left"] button')).toHaveCount(5);
    await expect(page.locator('div[data-side="right"] button')).toHaveCount(5);
    await expect(page.locator('div[data-side] button')).toHaveCount(10);

    // Five measured status facts instead of the reference's marketing chips.
    const summary = page.locator('ul[aria-label="Provider status summary"] li');
    await expect(summary).toHaveCount(5);
    await expect(summary.nth(0)).toContainText('Providers');
    await expect(summary.nth(1)).toContainText('Connected');
    await expect(summary.nth(2)).toContainText('Needs key');
    await expect(summary.nth(3)).toContainText('Verification');
    await expect(summary.nth(4)).toContainText('Unavailable');

    // Orbit rotates (animation present under normal motion)
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('[data-orbit-field]')).toHaveCSS('animation-name', /providerOrbitRotate/);

    // No canvas inside #main-content (constellation lives outside)
    await expect(page.locator('#main-content canvas')).toHaveCount(0);

    // A provider is selected by default, so its router card is shown and
    // reports the canonical connection label rather than a claim.
    await expect(page.getByRole('article', { name: 'KNOUX model router' })).toBeVisible();
    await expect(page.locator('[data-provider-connection]')).toHaveText('NOT_CONFIGURED');
    await expect(page.getByRole('button', { name: 'Add Provider', exact: true }).first()).toBeVisible();
  });

  test('pauses orbit rotation on hover of the stage', async ({ page }) => {
    await page.goto('/build/providers');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('[data-orbit-field]')).toHaveCSS('animation-play-state', 'running');
    await page.locator('[data-hero]').hover();
    await expect(page.locator('[data-orbit-field]')).toHaveCSS('animation-play-state', 'paused');
  });

  test('stops orbit under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/build/providers');
    await expect(page.locator('[data-orbit-field]')).toHaveCSS('animation-name', 'none');
  });

  test('tab switching changes the router panel', async ({ page }) => {
    await page.goto('/build/providers');
    await page.locator('nav[aria-label$="router sections"]').getByRole('button', { name: 'Models', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Models', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'Discovered catalog' })).toBeVisible();
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build/providers');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const contentOverflow = await page.locator('#main-content').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(contentOverflow).toBeLessThanOrEqual(1);
  });
});
