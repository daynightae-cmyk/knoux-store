import { test, expect } from '@playwright/test';

test.describe('Apps orbital hub reference fidelity', () => {
  test('renders the orbital application hub with core and stations', async ({ page }) => {
    await page.goto('/build/apps');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Application Hub');

    // Orbital stage with core + stations
    await expect(page.getByRole('navigation', { name: 'Workspace tools' })).toBeVisible();
    await expect(page.locator('.core')).toBeVisible();
    await expect(page.getByText('KNOUX APPS')).toBeVisible();

    // Eight build-tool stations
    await expect(page.getByRole('link', { name: 'AI Command Center' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Model Discovery' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Model Routing' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Providers' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Docs & Knowledge' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Engineering' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Build' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible();

    // Orbit rotates
    await expect(page.locator('.connectors')).toHaveCSS('animation-name', 'hubOrbitRotate');

    // Vapor wisps present
    await expect(page.locator('.wisp').first()).toBeVisible();
  });

  test('station selection opens the product inspector', async ({ page }) => {
    await page.goto('/build/apps');
    await page.getByRole('link', { name: 'Build' }).click();
    await expect(page.getByRole('heading', { level: 2 })).toBeVisible();
  });

  test('orbit pauses under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/build/apps');
    await expect(page.locator('.connectors')).toHaveCSS('animation-name', 'none');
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
    await expect(page.locator('#main-content').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  });
});
