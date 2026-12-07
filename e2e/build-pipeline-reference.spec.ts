import { test, expect } from '@playwright/test';

test.describe('Build & Deployment reference fidelity', () => {
  test('renders the stage 09 masthead and orbital stations', async ({ page }) => {
    await page.goto('/build/pipeline');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Live Build Orchestration');

    // Seven stations
    const stations = page.getByRole('list', { name: 'Build orchestration stations' });
    await expect(stations).toBeVisible();
    await expect(stations.getByRole('listitem')).toHaveCount(7);
    await expect(page.getByText('Request')).toBeVisible();
    await expect(page.getByText('Planning')).toBeVisible();
    await expect(page.getByText('Code')).toBeVisible();
    await expect(page.getByText('Build')).toBeVisible();
    await expect(page.getByText('Test')).toBeVisible();
    await expect(page.getByText('Preview')).toBeVisible();
    await expect(page.getByText('Deploy')).toBeVisible();

    // Progress panel with indeterminate (never fabricated percentage) track
    await expect(page.getByRole('status')).toBeVisible();
    await expect(page.locator('.progressTrack')).toBeVisible();

    // Vapor wisps present
    await expect(page.locator('.wisp').first()).toBeVisible();
  });

  test('shows honest NOT RUN / NOT MEASURED state instead of fabricated percentages', async ({ page }) => {
    await page.goto('/build/pipeline');
    await expect(page.getByText('Percentage progress is never invented.')).toBeVisible();
    await expect(page.getByText('NOT RUN')).toBeVisible();
  });

  test('station selection updates the evidence panel', async ({ page }) => {
    await page.goto('/build/pipeline');
    await page.getByRole('button', { name: 'Inspect Build' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Build' })).toBeVisible();
  });

  test('pause and cancel are explicitly disabled for host tasks', async ({ page }) => {
    await page.goto('/build/pipeline');
    await expect(page.getByRole('button', { name: '❚❚ Pause' })).toBeDisabled();
    await expect(page.getByRole('button', { name: '◻ Cancel' })).toBeDisabled();
  });

  test('deployments page shows UNVERIFIED not LIVE', async ({ page }) => {
    await page.goto('/build/deployments');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Deployments');
    await expect(page.getByText('UNVERIFIED')).toBeVisible();
    await expect(page.getByText('NO DEPLOYMENT RECORD IN THIS WORKSPACE')).toBeVisible();
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/build/pipeline');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.locator('#main-content').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  });
});
