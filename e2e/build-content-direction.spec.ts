import { expect, test } from '@playwright/test';

/**
 * Content direction contract for the Build shell.
 *
 * The Build content region follows the language the destination is authored
 * in, independently of the visitor's chrome language. Before this contract the
 * region inherited the document direction, so with the shipped Arabic-first
 * default every English destination was laid out RTL: sentences and their
 * punctuation were reordered and prose was right-aligned on `/build/apps`,
 * `/build/services`, `/build/ai/control`, `/build/market` and the rest
 * (baseline capture: Temp/baseline-build, 2027-01-01).
 */
const ARABIC_DESTINATIONS = ['/build?splash=off', '/build/hub', '/build/agents'];
const ENGLISH_DESTINATIONS = [
  '/build/apps',
  '/build/services',
  '/build/ai/control',
  '/build/deployments',
  '/build/market',
  '/build/market/catalog',
];

test('Arabic-authored destinations keep the content region RTL', async ({ page }) => {
  for (const route of ARABIC_DESTINATIONS) {
    await page.goto(route);
    const warp = page.locator('.r3-warp');
    await expect(warp, route).toHaveAttribute('dir', 'rtl');
    expect(await warp.evaluate((element) => getComputedStyle(element).direction), route).toBe('rtl');
  }
});

test('English-authored destinations lay the content region out LTR', async ({ page }) => {
  for (const route of ENGLISH_DESTINATIONS) {
    await page.goto(route);
    const warp = page.locator('.r3-warp');
    await expect(warp, route).toHaveAttribute('dir', 'ltr');
    expect(await warp.evaluate((element) => getComputedStyle(element).direction), route).toBe('ltr');
    await expect(page.locator('.r3-sidebar'), route).toBeVisible();
  }
});

test('English prose on an English destination starts at the left edge of the content region', async ({ page }) => {
  await page.goto('/build/apps');
  const warp = page.locator('.r3-warp');
  const prose = warp.locator('header p, .dev-page-heading p, main p').first();
  await expect(prose).toBeVisible();
  const geometry = await prose.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const region = element.closest('.r3-warp')?.getBoundingClientRect();
    if (!region) return null;
    return { fromLeft: rect.left - region.left, fromRight: region.right - rect.right, width: rect.width, regionWidth: region.width };
  });
  expect(geometry).not.toBeNull();
  // A start-aligned paragraph inside an LTR region sits nearer the left edge.
  expect(geometry!.fromLeft).toBeLessThan(geometry!.fromRight);
  expect(geometry!.width).toBeGreaterThan(0);
  expect(geometry!.width).toBeLessThanOrEqual(geometry!.regionWidth);
});

test('The Arabic market masthead keeps its RTL order inside the LTR market content', async ({ page }) => {
  await page.goto('/build/market');
  const masthead = page.locator('.r3-warp header[dir="rtl"]').first();
  await expect(masthead).toBeVisible();
  expect(await masthead.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl');
  const tabs = masthead.getByRole('navigation');
  const first = tabs.getByRole('link').first();
  await expect(first).toBeVisible();
  const boxes = await tabs.evaluate((nav) => {
    const links = Array.from(nav.querySelectorAll('a')).map((link) => link.getBoundingClientRect().left);
    return { firstLeft: links[0], lastLeft: links[links.length - 1] };
  });
  // RTL flex ordering puts the first tab to the right of the last one.
  expect(boxes.firstLeft).toBeGreaterThan(boxes.lastLeft);
});
