import { expect, test } from '@playwright/test';

test.describe('Deployments release center reference fidelity', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/build/deployments');
  });

  test('renders release environments and measured release evidence', async ({ page }) => {
    // 77d22b5 renamed this surface to the Release Center; the honest-state
    // contracts it must still carry are asserted below.
    await expect(page.getByRole('heading', { name: 'Live Release Center', level: 1 })).toBeVisible();
    await expect(page.getByRole('tablist', { name: 'Deployment views' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Release UNVERIFIED' })).toBeVisible();
    await expect(page.getByText('UNVERIFIED', { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/NO DEPLOYMENT RECORD IN THIS WORKSPACE/)).toBeVisible();
    // The promote control is a blocked span, not an enabled button: promotion
    // requires an authorized, verified deployment trigger.
    await expect(page.getByText(/Promote · BLOCKED/)).toBeVisible();
    await expect(page.locator('[data-blocked]')).toBeVisible();
    await expect(page.getByText(/Promotion requires an authorized release path/)).toBeVisible();
  });

  test('deployment views switch content and support arrow-key navigation', async ({ page }) => {
    const tabs = page.getByRole('tablist', { name: 'Deployment views' });
    await tabs.getByRole('tab', { name: 'Environments' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('Active runtime');
    const environments = tabs.getByRole('tab', { name: 'Environments' });
    await environments.focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.getByRole('tab', { name: 'Build States' })).toBeFocused();
    await expect(page.getByRole('tabpanel')).toContainText('Verification snapshot');
    await tabs.getByRole('tab', { name: 'Variables' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('Environment variables — presence only');
    await expect(page.getByRole('tabpanel')).toContainText('SIGNALS UNREAD');
    await tabs.getByRole('tab', { name: 'History' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('HISTORY UNCONNECTED');
  });

  test('release station selection updates its evidence panel', async ({ page }) => {
    await page.getByRole('button', { name: 'Inspect production' }).click();
    await expect(page.locator('#release-environment-title')).toHaveText('PRODUCTION');
    await expect(page.locator('#release-environment-evidence')).toContainText('UNVERIFIED');
    await expect(page.getByRole('button', { name: 'Inspect production' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('no horizontal overflow at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});
