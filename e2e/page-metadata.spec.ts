import { expect, test } from '@playwright/test';

/**
 * The document title, on every route that names itself.
 *
 * A title is the first thing a search result and a shared link show, and the
 * brand belongs in it exactly once. The root layout owns that suffix through
 * `template: '%s — KNOuX'`, and the shared page helper used to add the same
 * suffix itself, so every route below shipped `— KNOuX — KNOuX`. One invariant
 * covers all of them: whatever else changes, the brand is named once.
 */

/** Every route whose metadata comes from the shared page helper. */
const NAMED_ROUTES = [
  '/',
  '/about',
  '/build',
  '/build/platform',
  '/contact',
  '/creative',
  '/engineering',
  '/growth',
  '/labs',
  '/products',
  '/solutions',
  '/store',
  '/store/admin',
  '/web',
  '/wordpress',
  '/wordpress/blocks',
  '/wordpress/patterns',
  '/wordpress/plugins',
  '/wordpress/solutions',
  '/wordpress/starter-sites',
  '/wordpress/themes',
  '/work',
] as const;

const brandMentions = (title: string) => (title.match(/KNOuX/g) ?? []).length;

test('no route names the brand twice in its title', async ({ page }) => {
  const doubled: string[] = [];
  for (const route of NAMED_ROUTES) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const title = await page.evaluate(() => document.title);
    if (brandMentions(title) > 1) doubled.push(`${route} :: ${title}`);
  }
  expect(doubled, `these routes append the brand suffix twice:\n${doubled.join('\n')}`).toEqual([]);
});

test('a named route reads as the page, then the brand once — and nothing else', async ({ page }) => {
  for (const [route, expected] of [['/wordpress', 'WordPress Ecosystem — KNOuX'], ['/creative', 'Creative — KNOuX'], ['/products', 'Software Universe — KNOuX']] as const) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle(expected);
  }
});
