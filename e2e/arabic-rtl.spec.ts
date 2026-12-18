import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * The Arabic surfaces, read in Arabic.
 *
 * The reference sweep mapped three owner originals that are Arabic rather than
 * English — the growth campaign studio, the Arabic campaign dashboard and the
 * WordPress "Neon Arabic Workspace" — and captured none of them; this file is
 * the gate that closes that gap. It is written as behaviour that can be false,
 * because "it looked right in a screenshot" is not evidence a suite can hold:
 *
 *  - the document must report `ar` and `rtl`, not merely carry Arabic strings;
 *  - the surfaces must not gain horizontal overflow when they mirror;
 *  - Arabic copy must actually reach the DOM, so a translation that is declared
 *    and never rendered fails here rather than in review;
 *  - the WordPress shortcut rail must show the Arabic it holds, which is the
 *    specific defect this pass found.
 *
 * What this cannot say: that the Arabic reads well, that the type shapes Arabic
 * correctly, or that a mirror is culturally right. Those are looked at, not
 * asserted, and the capture beside this file is the record of that look.
 */

/** The owner originals that are Arabic, and the routes that answer them. */
const ARABIC_SURFACES = [
  { route: '/command/campaigns', reference: 'KNOUX Growth Campaign Studio-14.png' },
  { route: '/wordpress', reference: 'KNOUX WordPress Studio_ Neon Arabic Workspace-1.png' },
  { route: '/creative', reference: 'KNOUX Growth Arabic Campaign Dashboard-11.png' },
] as const;

/**
 * Boot a page with the language already chosen.
 *
 * The preference lives in this browser, so it is seeded before the first
 * document runs rather than switched after paint — the same way a returning
 * visitor receives it.
 */
async function visitInArabic(page: Page, route: string) {
  await page.addInitScript(() => {
    try { localStorage.setItem('knoux.sentinel.language', 'ar'); } catch { /* Storage disabled: the surface must still render. */ }
  });
  return page.goto(route, { waitUntil: 'load' });
}

async function overflowOf(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

for (const { route } of ARABIC_SURFACES) {
  test(`${route} writes right-to-left, in Arabic, without overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    const response = await visitInArabic(page, route);
    expect(response?.status(), `${route} did not answer`).toBe(200);

    const root = page.locator('html');
    await expect(root).toHaveAttribute('lang', 'ar');
    await expect(root).toHaveAttribute('dir', 'rtl');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const arabicCharacters = await page.evaluate(() => (document.body.innerText.match(/[\u0600-\u06FF]/g) ?? []).length);
    expect(arabicCharacters, `${route} mirrored but shipped no Arabic copy`).toBeGreaterThan(0);

    expect(await overflowOf(page), `${route} gained horizontal overflow in RTL`).toBeLessThanOrEqual(1);
    expect(errors, `${route} raised a client error in Arabic`).toEqual([]);
  });
}

test('Arabic is a choice, not a fixture: the same route is left-to-right in English', async ({ page }) => {
  for (const { route } of ARABIC_SURFACES) {
    await page.goto(route, { waitUntil: 'load' });
    await expect(page.locator('html'), `${route} should not mirror without an Arabic preference`).toHaveAttribute('dir', 'ltr');
  }
});

test('the WordPress studio shows the Arabic its shortcut rail was already holding', async ({ page }) => {
  await visitInArabic(page, '/wordpress');

  // The four descriptors are declared next to the English subtitles they replace.
  const shortcuts = page.getByRole('navigation', { name: 'اختصارات الاستوديو' });
  await expect(shortcuts).toBeVisible();

  const descriptors = shortcuts.locator('small[lang="ar"]');
  await expect(descriptors).toHaveCount(4);
  await expect(descriptors).toHaveText([
    'استكشف المجموعة',
    'أنشئ موقعك',
    'سرّع مسارك الإبداعي',
    'ارتقِ إلى الاحتراف',
  ]);

  // The English subtitles are gone in Arabic; they are not stacked and clipped.
  await expect(shortcuts).not.toContainText('Explore the Collection');
  await expect(shortcuts).not.toContainText('Studio-Grade Solutions');
});

test('the same WordPress shortcuts keep their English descriptors in English', async ({ page }) => {
  await page.goto('/wordpress', { waitUntil: 'load' });

  const shortcuts = page.getByRole('navigation', { name: 'Studio shortcuts' });
  await expect(shortcuts.locator('small[lang="ar"]')).toHaveCount(0);
  await expect(shortcuts).toContainText('Explore the Collection');
  await expect(shortcuts).toContainText('Studio-Grade Solutions');
});

test('the campaign studio answers its Arabic reference with Arabic production copy', async ({ page }) => {
  await visitInArabic(page, '/command/campaigns');

  // The headline of the studio, not a translated nav label.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('إنتاج الحملات');

  // Arabic runs right-to-left and so must its text blocks.
  const paragraphs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('p, li')).slice(0, 40).map((node) => ({
      arabic: /[\u0600-\u06FF]/.test(node.textContent ?? ''),
      direction: getComputedStyle(node).direction,
    })),
  );
  const arabicBlocks = paragraphs.filter((block) => block.arabic);
  expect(arabicBlocks.length, 'the studio showed no Arabic block copy').toBeGreaterThan(0);
  expect(arabicBlocks.every((block) => block.direction === 'rtl'), 'an Arabic block was laid out left-to-right').toBe(true);
});

test('the Arabic WordPress studio has no critical or serious automated accessibility violation', async ({ page }) => {
  await visitInArabic(page, '/wordpress');

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();

  const blocking = results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? 'none'));
  const summary = blocking
    .map((violation) => `${violation.id} (${violation.impact}) x${violation.nodes.length}: ${violation.nodes[0]?.target?.join(' ') ?? ''}`)
    .join('\n');
  expect(blocking, `Arabic WordPress studio has automated accessibility violations:\n${summary}`).toEqual([]);
});

test('the document title does not depend on a browser-local language preference', async ({ page }) => {
  await page.goto('/command/campaigns', { waitUntil: 'load' });
  const english = await page.evaluate(() => document.title);

  await visitInArabic(page, '/command/campaigns');
  const arabic = await page.evaluate(() => document.title);

  // The preference lives in this browser only, so a shared link must read the
  // same for everyone. Titles are not localised; the surface is.
  expect(arabic).toBe(english);
});
