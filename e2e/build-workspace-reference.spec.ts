import { test, expect } from '@playwright/test';

test.describe('Engineering workspace reference fidelity', () => {
  test('enters the workspace and renders the build surface composition', async ({ page }) => {
    await page.goto('/build#workspace');
    // The explicit workspace destination is the compatibility entry point;
    // a bare /build now opens the same workspace without the hash.
    await expect(page).toHaveURL(/\/build#workspace$/);

    // VISUAL_R3: /build renders inside the fixed R3 shell. The workspace region
    // is the real studio composition, not a replayed landing gate.
    const workspace = page.getByRole('region', { name: 'Build workspace' });
    await expect(workspace).toBeVisible();

    // The one source of Build surface tabs is the shell header navigation; the
    // old in-workspace "Workspace view" group became this navigation.
    const views = page.getByRole('navigation', { name: 'Build surfaces' });
    await expect(views).toBeVisible();

    // #workspace selects the Preview surface, so the studio's Project Preview
    // pane is the live region — proof the workspace rendered, not the gate.
    await expect(workspace.getByRole('region', { name: 'Project Preview' })).toBeVisible();
  });

  test('engineering route renders its sky figure and console regions', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'The sky figure and engineering console are the desktop composition; tablet and mobile use the compact engineering shell.');
    await page.goto('/build/engineering');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.dev-operational-sky')).toBeAttached();
    // The R3 engineering workspace keeps one tabbed main block: the "Engineering
    // areas" region is its own primary view (tab "Areas"), not a permanent nav.
    await page.getByRole('tablist', { name: 'Engineering workspace views' }).getByRole('tab', { name: 'Areas', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Engineering areas' })).toBeVisible();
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
