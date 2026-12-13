import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Regression evidence for the map-marker accessibility fix.
 *
 * The world map used to be an `<svg role="img">` containing `role="button"`
 * groups. That is `nested-interactive`: an image role may not contain focusable
 * controls, and axe reports it as a serious violation. The map is now a
 * `role="group"` and each marker is a native SVG link, so the control and its
 * activation are both real browser behaviour.
 *
 * These tests pin the fix rather than the markup: no interactive descendant of
 * an image role, markers reachable in the tab order, and both Enter and Space
 * selecting a provider.
 */

const ROUTE = '/build/free-ai-universe';
const MARKER = '[data-universe-marker]';

test.describe('Free AI Universe marker accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
    await expect(page.locator(MARKER).first()).toBeVisible({ timeout: 20_000 });
  });

  test('no interactive control is nested inside an image role', async ({ page }) => {
    const offenders = await page.evaluate(() => {
      const interactive = 'a,button,input,select,textarea,[tabindex],[contenteditable="true"]';
      return Array.from(document.querySelectorAll('[role="img"]')).flatMap((image) =>
        Array.from(image.querySelectorAll(interactive)).map((element) => {
          const parent = image.getAttribute('aria-label') ?? image.tagName.toLowerCase();
          return `${parent} > ${element.tagName.toLowerCase()}`;
        }),
      );
    });
    expect(offenders).toEqual([]);

    const audit = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const nested = audit.violations.filter((violation) => violation.id === 'nested-interactive');
    expect(nested, JSON.stringify(nested, null, 2)).toEqual([]);
  });

  test('markers are keyboard links that respond to Enter and Space', async ({ page }) => {
    const markers = page.locator(MARKER);
    expect(await markers.count()).toBeGreaterThan(1);

    // Walk the real tab order: programmatic focus would not prove that a
    // keyboard user can reach the marker, and it does not reliably match
    // `:focus-visible`.
    let reached = false;
    for (let step = 0; step < 200 && !reached; step += 1) {
      await page.keyboard.press('Tab');
      reached = await page.evaluate(() => Boolean(document.activeElement?.hasAttribute('data-universe-marker')));
    }
    expect(reached, 'a map marker must be reachable with Tab').toBe(true);

    const focused = page.locator(`${MARKER}:focus`);
    await expect(focused).toHaveCount(1);
    const indicator = await focused.evaluate((element) => {
      const style = getComputedStyle(element);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(indicator.style, 'a focused marker needs a visible outline').not.toBe('none');
    expect(indicator.width).not.toBe('0px');

    await page.keyboard.press('Enter');
    await expect(focused).toHaveAttribute('aria-current', 'true');

    // SVG anchors, unlike buttons, do not activate on Space by default; the
    // explicit key handler has to do it, and the next marker must take over.
    const firstId = await focused.getAttribute('data-universe-marker');
    await page.keyboard.press('Tab');
    const next = page.locator(`${MARKER}:focus`);
    await expect(next).toHaveCount(1);
    await expect(next).not.toHaveAttribute('data-universe-marker', firstId ?? '');
    await page.keyboard.press(' ');
    await expect(next).toHaveAttribute('aria-current', 'true');
    await expect(page.locator(`${MARKER}[data-universe-marker="${firstId}"]`)).not.toHaveAttribute('aria-current', 'true');
  });
});
