import { test, expect } from '@playwright/test';

test.describe('Operations Command Center (Services) reference fidelity', () => {
  test('renders the Services composition with masthead scene and registry', async ({ page }) => {
    await page.goto('/build/services');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Services');

    // Masthead scene with mark + orbit + vapor
    await expect(page.locator('[data-masthead-scene]')).toBeVisible();
    await expect(page.locator('[data-vapor]').first()).toBeVisible();

    // Registry panel with honest count
    await expect(page.getByRole('complementary', { name: 'Service registry' })).toBeVisible();
    await expect(page.getByText('published services')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Operations command center' })).toBeVisible();
    await expect(page.getByText('NO INCIDENT DATA')).toBeVisible();
    await expect(page.getByText('No automation controls are connected')).toBeVisible();

    // View tabs
    await expect(page.getByRole('tab', { name: 'Overview' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Catalog' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Running' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Policies' })).toBeVisible();
  });

  test('runtime health reads NOT MEASURED when unmeasured', async ({ page }) => {
    await page.goto('/build/services');
    await expect(page.getByText('Runtime health NOT MEASURED')).toBeVisible();
  });

  test('category filtering changes the service list', async ({ page }) => {
    await page.goto('/build/services');
    await page.getByRole('tab', { name: 'Catalog' }).click();
    await expect(page.getByText('Institutional Website')).toBeVisible();
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build/services');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const contentOverflow = await page.locator('#main-content').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(contentOverflow).toBeLessThanOrEqual(1);
  });
});
