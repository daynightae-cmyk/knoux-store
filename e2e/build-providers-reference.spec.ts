import { test, expect } from '@playwright/test';

test.describe('Provider Constellation reference fidelity', () => {
  test('renders the orbital provider field with dossier and honest measured state', async ({ page }) => {
    await page.goto('/build/providers');
    const hero = page.locator('[data-hero]');
    await expect(hero).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Provider Constellation');

    // 10 provider nodes on left/right arcs
    const nodes = page.getByRole('button', { name: /^Select / });
    await expect(nodes).toHaveCount(10);

    // Central KNOuX PROVIDERS core
    await expect(page.locator('[data-core]')).toBeVisible();
    await expect(page.locator('[data-core]')).toHaveText(/KNOuX/);

    // Four stat chips with real counts
    await expect(page.getByText('Verified Sources')).toBeVisible();
    await expect(page.getByText('Free-Tier Offers')).toBeVisible();
    await expect(page.getByText('Model Catalog').first()).toBeVisible();
    await expect(page.getByText('Updates Feed')).toBeVisible();

    // Orbit rotates (animation present under normal motion)
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('[data-orbit-field]')).toHaveCSS('animation-name', /providerOrbitRotate/);

    // No canvas inside #main-content (constellation lives outside)
    await expect(page.locator('#main-content canvas')).toHaveCount(0);

    // A provider is selected by default, so its dossier is shown
    await expect(page.getByRole('heading', { level: 3, name: 'Provider details' })).toBeVisible();
  });

  test('pauses orbit rotation on hover of a node or the dossier', async ({ page }) => {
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

  test('tab switching changes the dossier panel', async ({ page }) => {
    await page.goto('/build/providers');
    await page.getByRole('navigation', { name: 'Constellation dossier sections' }).getByRole('button', { name: 'Models' }).click();
    await expect(page.getByRole('heading', { level: 3, name: 'Measured catalog' })).toBeVisible();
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
