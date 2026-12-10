import { expect, test } from '@playwright/test';

/**
 * The reference WordPress Studio artboards carry three bands that the original
 * studio did not: a numbered journey rail, a live status strip, and a status
 * aside. These contracts keep those bands real — the rail must actually
 * navigate, the counts must agree with the catalogue the journey renders, and
 * the preview column must stay honest when the registry is unreachable.
 *
 * No assertion here depends on WordPress.org being reachable: CI runs offline,
 * production does not, and both are legitimate states.
 */

test('numbered rail navigates the ten journeys and tracks the active one', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/wordpress#studio');

  const rail = page.locator('[data-studio-rail]');
  await expect(rail).toBeVisible();
  const items = rail.locator('li button');
  await expect(items).toHaveCount(10);
  await expect(rail.getByRole('button', { name: /Arrival/ })).toHaveAttribute('aria-pressed', 'true');

  const explorer = rail.getByRole('button', { name: /Theme Explorer/ });
  await explorer.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#themes$/);
  await expect(explorer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Theme Explorer', exact: true })).toBeVisible();

  await rail.getByRole('button', { name: /Operations Command Center/ }).click();
  await expect(page).toHaveURL(/#operate$/);
  await expect(page.getByRole('heading', { name: 'Operations Command Center', exact: true })).toBeVisible();
});

test('deep links open the matching numbered section', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/wordpress#plugins');
  const rail = page.locator('[data-studio-rail]');
  await expect(rail.getByRole('button', { name: /Plugin Intelligence/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Plugin Intelligence', exact: true })).toBeVisible();
});

test('status strip counts agree with the loaded catalogue', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/wordpress#themes');
  const strip = page.locator('[data-studio-status-strip]');
  await expect(strip).toBeVisible();

  const statusText = await strip.innerText();
  const statusThemes = Number(statusText.match(/(\d+)\s+themes/i)?.[1]);
  const statusPlugins = Number(statusText.match(/(\d+)\s+plugins/i)?.[1]);

  const libraryText = await page.getByText(/\d+ themes loaded/).first().innerText();
  const libraryThemes = Number(libraryText.match(/(\d+)/)?.[1]);

  expect(statusThemes).toBe(libraryThemes);
  expect(Number.isFinite(statusPlugins)).toBe(true);
  // The strip names the directory state instead of implying a healthy feed.
  expect(statusText).toMatch(/WordPress\.org live|No matching entries|Directory unavailable/);
});

test('theme and plugin preview columns stay present when the registry is empty', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/wordpress#themes');
  const themeStage = page.getByRole('complementary', { name: 'Selected theme' });
  await expect(themeStage).toBeVisible();
  await expect(themeStage).not.toBeEmpty();

  await page.goto('/wordpress#plugins');
  const pluginStage = page.getByRole('complementary', { name: 'Selected plugin' });
  await expect(pluginStage).toBeVisible();
  await expect(pluginStage).not.toBeEmpty();
});

test('the rail yields to the journey dialog on small screens', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop');
  await page.goto('/wordpress#studio');
  await expect(page.locator('[data-studio-rail]')).toBeHidden();
  await expect(page.locator('[data-studio-status-strip]')).toBeHidden();

  await page.getByRole('button', { name: 'Studio journeys' }).click();
  const journeys = page.getByRole('dialog', { name: 'Studio journeys' });
  await expect(journeys).toBeVisible();
  await journeys.getByRole('button', { name: 'Domain Intelligence' }).click();
  await expect(page).toHaveURL(/#domain$/);
  await expect(page.getByRole('heading', { name: 'Domain Intelligence', exact: true })).toBeVisible();
});
