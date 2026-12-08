import { test, expect } from '@playwright/test';

test.describe('Apps orbital hub reference fidelity', () => {
  test('renders the orbital application hub with core and stations', async ({ page }) => {
    await page.goto('/build/apps');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Application Hub');

    // Orbital stage with core + stations
    await expect(page.getByRole('navigation', { name: 'Workspace tools' })).toBeVisible();
    await expect(page.locator('[data-core]')).toBeVisible();
    await expect(page.getByText('KNOUX APPS')).toBeVisible();

    // Eight build-tool stations
    await expect(page.getByRole('link', { name: 'AI Command Center' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Model Discovery' })).toBeVisible();
    await expect(page.locator('[data-station="model routing"]')).toBeVisible();
    await expect(page.locator('[data-station="providers"]')).toBeVisible();
    await expect(page.locator('[data-station="docs & knowledge"]')).toBeVisible();
    await expect(page.locator('[data-station="engineering"]')).toBeVisible();
    await expect(page.locator('[data-station="build"]')).toBeVisible();
    await expect(page.locator('[data-station="settings"]')).toBeVisible();

    // Orbit rotates under normal motion
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('[data-connectors]')).toHaveCSS('animation-name', /hubOrbitRotate/);

    // Vapor wisps present
    await expect(page.locator('[data-wisp]').first()).toBeVisible();
  });

  test('Build station navigates to orchestration and product selection updates the inspector', async ({ page }) => {
    await page.goto('/build/apps');
    await expect(page.getByRole('navigation', { name: 'Workspace tools' }).locator('[data-station="build"]').first()).toHaveAttribute('href', '/build/pipeline');
    await page.getByRole('button', { name: /KNOuX Forge/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'KNOuX Forge' })).toBeVisible();
  });

  test('orbit pauses under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/build/apps');
    await expect(page.locator('[data-connectors]').first()).toHaveCSS('animation-name', 'none');
  });

  test('honest empty state when no products match', async ({ page }) => {
    await page.goto('/build/apps');
    await page.getByLabel('Search apps, capabilities, or keywords').fill('zzz-no-match');
    await expect(page.getByText('NO MATCHING PRODUCTS')).toBeVisible();
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build/apps');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const contentOverflow = await page.locator('#main-content').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(contentOverflow).toBeLessThanOrEqual(1);
  });
});
