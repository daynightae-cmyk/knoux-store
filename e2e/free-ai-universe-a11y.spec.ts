import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Regression evidence for the headquarters map pin accessibility contract.
 *
 * The map is one `role="group"` SVG whose pins are focusable `role="button"`
 * groups: no interactive control sits inside an image role, every pin is
 * reachable in the tab order, carries its selected state in `aria-pressed`,
 * and both Enter and Space select the pin. The old `[data-universe-marker]`
 * links belonged to the retired map implementation.
 */

const ROUTE = '/build/free-ai-universe';
const MAP = 'svg[role="group"][aria-label^="Headquarters map"]';
const PIN = `${MAP} [role="button"]`;

test.describe('Free AI Universe map pin accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
    await expect(page.locator(PIN).first()).toBeVisible({ timeout: 20_000 });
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

  test('pins are keyboard controls that respond to Enter and Space and report their selection', async ({ page }) => {
    const pins = page.locator(PIN);
    expect(await pins.count()).toBeGreaterThan(1);

    /**
     * Walk the real tab order (programmatic focus would not prove keyboard
     * reachability) until a single-provider pin is focused. Clustered pins
     * (labels that begin with a count) zoom into their group on activation
     * before selecting, so the select contract is measured on plain pins.
     */
    const tabToPlainPin = async (exclude?: string | null) => {
      for (let step = 0; step < 160; step += 1) {
        await page.keyboard.press('Tab');
        const label = await page.evaluate(() => {
          const element = document.activeElement;
          if (!element || element.getAttribute('role') !== 'button') return null;
          if (!element.closest('svg[role="group"]')) return null;
          return element.getAttribute('aria-label');
        });
        if (label && !/^\d+\s/.test(label) && label !== exclude) return label;
      }
      return null;
    };

    const firstLabel = await tabToPlainPin();
    expect(firstLabel, 'a plain map pin must be reachable with Tab').not.toBeNull();

    const focused = page.locator(`${PIN}:focus`);
    await expect(focused).toHaveCount(1);
    const indicator = await focused.evaluate((element) => {
      const style = getComputedStyle(element);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(indicator.style, 'a focused pin needs a visible outline').not.toBe('none');
    expect(indicator.width).not.toBe('0px');

    await page.keyboard.press('Enter');
    await expect(focused).toHaveAttribute('aria-pressed', 'true');

    // A native button activates on Space too; the pin must do the same, and
    // the next pin takes the pressed state over.
    const secondLabel = await tabToPlainPin(firstLabel);
    expect(secondLabel, 'a second plain pin must be reachable with Tab').not.toBeNull();
    const next = page.locator(`${PIN}:focus`);
    await expect(next).toHaveCount(1);
    await page.keyboard.press(' ');
    await expect(next).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(`${PIN}[aria-label="${firstLabel}"]`)).toHaveAttribute('aria-pressed', 'false');
  });
});
