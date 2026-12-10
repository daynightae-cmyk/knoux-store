import { test, expect } from '@playwright/test';

test.describe('Build & Deployment reference fidelity', () => {
  test('renders the stage 09 masthead and orbital stations', async ({ page }) => {
    await page.goto('/build/pipeline');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Live Build Orchestration');

    // Seven stations
    const stations = page.getByRole('list', { name: 'Build orchestration stations' });
    await expect(stations).toBeVisible();
    await expect(stations.getByRole('listitem')).toHaveCount(7);
    for (const label of ['Request', 'Planning', 'Code', 'Build', 'Test', 'Preview', 'Deploy']) {
      await expect(stations.getByText(label, { exact: true })).toBeVisible();
    }

    // Progress panel with an indeterminate track — a percentage is never claimed.
    await expect(page.getByRole('status').first()).toBeVisible();
    await expect(page.locator('[data-progress-track]')).toBeVisible();

    // Decorative vapour wisps are present.
    const wisps = page.locator('[data-wisp]');
    await expect(wisps).toHaveCount(7);
    await expect(wisps.first()).toBeVisible();
  });

  test('shows honest NOT RUN / NOT MEASURED state instead of fabricated percentages', async ({ page }) => {
    await page.goto('/build/pipeline');
    await expect(page.getByText('Percentage progress is never invented.')).toBeVisible();
    await expect(page.getByText('NOT RUN').first()).toBeVisible();
  });

  test('station selection updates the evidence panel', async ({ page }) => {
    await page.goto('/build/pipeline');
    await page.getByRole('button', { name: 'Inspect Build' }).click();
    await expect(page.locator('#pipeline-station-evidence').getByRole('heading', { level: 2 })).toHaveText('Build');
  });

  test('deployment path selection is local and does not imply a deployment', async ({ page }) => {
    await page.goto('/build/pipeline');
    await page.getByRole('radio', { name: /Production UNVERIFIED/ }).check();
    await expect(page.getByRole('radio', { name: /Production UNVERIFIED/ })).toBeChecked();
    await expect(page.getByText('Selection only · deployment is not connected.')).toBeVisible();
  });

  test('pause and cancel are explicitly disabled for host tasks', async ({ page }) => {
    await page.goto('/build/pipeline');
    await expect(page.getByRole('button', { name: '❚❚ Pause' })).toBeDisabled();
    await expect(page.getByRole('button', { name: '◻ Cancel' })).toBeDisabled();
  });

  test('deployments page shows UNVERIFIED not LIVE', async ({ page }) => {
    await page.goto('/build/deployments');
    // The surface is the Release Center: the heading is honest about being one.
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Release Center');
    await expect(page.getByText('UNVERIFIED').first()).toBeVisible();
    await expect(page.getByText('NO DEPLOYMENT RECORD IN THIS WORKSPACE')).toBeVisible();
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build/pipeline');
    const documentOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(documentOverflow).toBeLessThanOrEqual(1);
    const contentOverflow = await page.locator('#main-content').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(contentOverflow).toBeLessThanOrEqual(1);
  });
});
