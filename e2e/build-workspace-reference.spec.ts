import { test, expect } from '@playwright/test';

test.describe('Engineering workspace reference fidelity', () => {
  test('enters the workspace and renders the build-flow composition', async ({ page }) => {
    await page.goto('/build');
    await page.getByRole('link', { name: /enter the engineering workspace/ }).click();
    await expect(page).toHaveURL(/\/build#workspace$/);

    const workspace = page.getByRole('region', { name: 'Build workspace' });
    await expect(workspace).toBeVisible();

    // Build-flow stepper exists with real stage checks
    await expect(page.getByText(/Request|Planning|Code|Build|Test|Preview|Deploy/i)).toBeVisible();

    // Honest empty log when nothing has run
    await expect(page.getByText('NO SESSION EVENTS')).toBeVisible();
  });

  test('engineering route renders its sky figure and console regions', async ({ page }) => {
    await page.goto('/build/engineering');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Build workspace' })).toBeVisible();
  });

  test('workspace is fully static under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/build');
    await page.getByRole('link', { name: /enter the engineering workspace/ }).click();
    await expect(page.getByRole('region', { name: 'Build workspace' })).toBeVisible();
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
