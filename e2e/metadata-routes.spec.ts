import { expect, test } from '@playwright/test';

/**
 * `/proof-lab` is the Proof Lab gate: an anonymous visit without `sign-in=1`
 * redirects to `/build/proof-lab` (title `Proof Lab — KNOuX`), so the gate's
 * own `Proof Lab Sign In` metadata is observed on the explicit sign-in
 * variant while its canonical stays `https://knoux.store/proof-lab`.
 */
const ROUTE_CASES: readonly { path: string; expectedTitle: string; canonical?: string }[] = [
  { path: '/', expectedTitle: 'Digital Headquarters — KNOuX' },
  { path: '/about', expectedTitle: 'About — KNOuX' },
  { path: '/build', expectedTitle: 'Welcome to KNOUX STORE — KNOuX' },
  { path: '/build/platform', expectedTitle: 'One Platform — KNOuX' },
  { path: '/contact', expectedTitle: 'Contact — KNOuX' },
  { path: '/creative', expectedTitle: 'Creative — KNOuX' },
  { path: '/creative/brand-identity', expectedTitle: 'Brand Identity — KNOuX' },
  { path: '/engineering', expectedTitle: 'Engineering — KNOuX' },
  { path: '/growth', expectedTitle: 'Growth — KNOuX' },
  { path: '/growth/google-ads', expectedTitle: 'Google Advertising — KNOuX' },
  { path: '/labs', expectedTitle: 'Labs — KNOuX' },
  { path: '/products', expectedTitle: 'Software Universe — KNOuX' },
  { path: '/products/knoux-one', expectedTitle: 'KNOUX ONE — KNOuX' },
  { path: '/proof-lab?sign-in=1', canonical: '/proof-lab', expectedTitle: 'Proof Lab Sign In — KNOuX' },
  { path: '/solutions', expectedTitle: 'Solutions — KNOuX' },
  { path: '/solutions/launch-a-new-product', expectedTitle: 'Launch a New Product — KNOuX' },
  { path: '/store', expectedTitle: 'Store — KNOuX' },
  { path: '/store/admin', expectedTitle: 'Store back office — KNOuX' },
  { path: '/web', expectedTitle: 'Web Engineering — KNOuX' },
  { path: '/web/web-application', expectedTitle: 'Web Application — KNOuX' },
  { path: '/wordpress', expectedTitle: 'WordPress Ecosystem — KNOuX' },
  { path: '/wordpress/blocks', expectedTitle: 'Blocks — KNOuX' },
  { path: '/wordpress/patterns', expectedTitle: 'Patterns — KNOuX' },
  { path: '/wordpress/plugins', expectedTitle: 'Plugins — KNOuX' },
  { path: '/wordpress/solutions', expectedTitle: 'Bundles — KNOuX' },
  { path: '/wordpress/starter-sites', expectedTitle: 'Starter Sites — KNOuX' },
  { path: '/wordpress/themes', expectedTitle: 'Themes — KNOuX' },
  { path: '/work', expectedTitle: 'Work — KNOuX' },
];

test('all 28 pageMetadata routes render exact single-branded document titles, social cards, and canonicals', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Metadata HTML head tags are viewport-independent.');
  test.setTimeout(180_000);

  for (const { path, expectedTitle, canonical = path } of ROUTE_CASES) {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `HTTP status for ${path}`).toBe(200);

    const head = await page.evaluate(() => ({
      title: document.title,
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? null,
      twitterTitle: document.querySelector('meta[name="twitter:title"]')?.getAttribute('content') ?? null,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? null,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
    }));

    expect(head.title, `document.title for ${path}`).toBe(expectedTitle);
    expect(head.title, `duplicate suffix check for ${path}`).not.toContain('— KNOuX — KNOuX');
    expect(head.ogTitle, `og:title for ${path}`).toBe(expectedTitle);
    expect(head.twitterTitle, `twitter:title for ${path}`).toBe(expectedTitle);
    expect(head.description?.trim().length, `description for ${path}`).toBeGreaterThan(10);
    // The home page's canonical is the origin itself, with no trailing slash —
    // the form the root layout declares and the one this site emits. Every other
    // route appends its path.
    expect(head.canonical, `canonical for ${path}`).toBe(canonical === '/' ? 'https://knoux.store' : `https://knoux.store${canonical}`);
  }
});
