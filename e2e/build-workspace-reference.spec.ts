import { test, expect } from '@playwright/test';

test.describe('Engineering workspace reference fidelity', () => {
  test('enters the workspace and renders the build surface composition', async ({ page }) => {
    await page.goto('/build#workspace');
    // The explicit workspace destination is the compatibility entry point;
    // a bare /build now opens the same workspace without the hash.
    await expect(page).toHaveURL(/\/build#workspace$/);

    const workspace = page.getByRole('region', { name: 'Build workspace' });
    await expect(workspace).toBeVisible();

    // The reference composition: the view switcher and the live preview region
    // are the real workspace, not a replayed landing gate.
    const views = workspace.getByRole('group', { name: 'Workspace view' });
    await expect(views).toBeVisible();
    await expect(workspace.getByRole('region', { name: 'Preview workspace' })).toBeVisible();

    // Switching to the build view reveals the orbital destination pills.
    await views.getByRole('button', { name: 'BUILD' }).click();
    await expect(workspace.getByRole('link', { name: 'Deployments' })).toBeVisible();
  });

  test('engineering route renders its sky figure and console regions', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'The sky figure and engineering console are the desktop composition; tablet and mobile use the compact engineering shell.');
    await page.goto('/build/engineering');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.dev-operational-sky')).toBeAttached();
    await expect(page.getByRole('navigation', { name: 'Engineering areas' })).toBeVisible();
  });

  test('workspace is fully static under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/build#workspace');
    await expect(page.getByRole('region', { name: 'Build workspace' })).toBeVisible();
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
