import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * The router's orbital ring, seen the way a person sees it.
 *
 * Two states matter and both are real:
 *
 *  - The default deployment refuses the workspace, so no provider registry
 *    arrives. The ring must say exactly that, not invent a fleet. This is the
 *    honest public state and the first test pins it.
 *  - A router decision, however, still names the providers it evaluated. The
 *    remaining tests hand the page a contract decision (the repo's established
 *    fixture idiom) and check that the ring draws the decision it was given:
 *    the selected provider, the accepted candidates and the refused ones, each
 *    toned for what the router actually decided.
 *
 * The ring never claims a model will be called; a provider that is present but
 * not configured is `absent`, and that distinction is asserted, not assumed.
 */

type Fixture = {
  id: string;
  displayName: string;
  configured: boolean;
  requiredEnv: string[];
  capabilities: Record<string, never>;
  models: never[];
  status: string;
  reason: string;
};

const provider = (id: string, displayName: string, configured: boolean, status: string): Fixture => ({
  id,
  displayName,
  configured,
  requiredEnv: [],
  capabilities: {},
  models: [],
  status,
  reason: configured ? 'Credential present on this host.' : 'No credential on this host.',
});

const REGISTRY: Fixture[] = [
  provider('openai', 'OpenAI', false, 'unconfigured'),
  provider('anthropic', 'Anthropic', false, 'unconfigured'),
  provider('nvidia', 'NVIDIA NIM', true, 'available'),
  provider('ollama', 'Ollama', true, 'available'),
  provider('lm-studio', 'LM Studio', true, 'unavailable'),
  provider('gemini', 'Google Gemini', false, 'unconfigured'),
];

const DECISION = {
  taskClass: 'general',
  mode: 'auto',
  selected: { providerId: 'nvidia', modelId: 'nemotron-4', displayName: 'Nemotron 4' },
  candidates: [
    { providerId: 'nvidia', modelId: 'nemotron-4', displayName: 'Nemotron 4', score: 9.2, accepted: true, rejectionReason: null },
    { providerId: 'ollama', modelId: 'llama-3', displayName: 'Llama 3', score: 7.1, accepted: true, rejectionReason: null },
    { providerId: 'gemini', modelId: 'flash', displayName: 'Flash', score: 3.4, accepted: false, rejectionReason: 'No credential on this host.' },
  ],
  fallbackChain: [{ providerId: 'ollama', modelId: 'llama-3', displayName: 'Llama 3' }],
  estimatedCost: null,
  health: {},
  contextFit: 'fits',
  reasons: ['Highest score among eligible providers.'],
  status: 'resolved',
  blocker: null,
};

/** Serve the workspace facts the ring reads, so the page holds a real registry. */
async function grantRegistry(page: import('@playwright/test').Page) {
  await page.route('**/api/build/environment', (route) =>
    route.fulfill({
      json: {
        host: { name: 'contract-host', os: 'contract', kind: 'Active server host' },
        environment: 'production',
        signals: [],
        providers: REGISTRY,
        verificationRunner: { enabled: false, allowedTasks: [], reason: 'Contract fixture.' },
      },
    }),
  );
}

const ring = (page: import('@playwright/test').Page) => page.locator('figure[aria-label]');
const nodes = (page: import('@playwright/test').Page) => page.locator('figure[aria-label] > span[data-tone]');

test('A refused deployment draws an empty ring and says so, rather than inventing a fleet', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build/ai/router', { waitUntil: 'domcontentloaded' });

  await expect(ring(page)).toHaveAttribute('aria-label', 'Provider ring: no providers detected.');
  await expect(nodes(page)).toHaveCount(0);
  await expect(page.getByText('ROUTER', { exact: true })).toBeVisible();

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('The ring is an instrument on a wide screen and is withdrawn, not squashed, on a narrow one', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/build/ai/router', { waitUntil: 'domcontentloaded' });
  await expect(ring(page)).toBeVisible();

  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(ring(page)).toBeVisible();

  await page.setViewportSize({ width: 820, height: 900 });
  await expect(ring(page)).toBeHidden();
});

test('The registry the workspace reports is drawn before any route is asked for', async ({ page }) => {
  await grantRegistry(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build/ai/router', { waitUntil: 'domcontentloaded' });

  await expect(ring(page)).toHaveAttribute(
    'aria-label',
    'Provider ring: 3 of 6 providers configured, around the AUTO router.',
  );
  // Configured providers are surfaced first; the ring keeps the part that matters.
  await expect(nodes(page)).toHaveCount(6);
  await expect(nodes(page).nth(0)).toHaveAttribute('data-tone', 'configured');
  await expect(nodes(page).nth(0)).toHaveAttribute('title', 'NVIDIA NIM · AVAILABLE');
  await expect(nodes(page).nth(1)).toHaveText('Ollama');
  await expect(nodes(page).nth(2)).toHaveText('LM Studio');
  await expect(nodes(page).nth(3)).toHaveAttribute('data-tone', 'absent');
  await expect(nodes(page).nth(5)).toHaveText('Google Gemini');
});

test('A resolved route tones every node by what the router decided, and names the choice at the centre', async ({ page }) => {
  await grantRegistry(page);
  await page.route('**/api/build/ai/router', (route) => route.fulfill({ json: DECISION }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build/ai/router', { waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: 'ROUTE' }).click();

  await expect(ring(page)).toHaveAttribute(
    'aria-label',
    'Route resolved: nemotron-4 on nvidia, chosen from 3 candidates.',
  );
  await expect(ring(page).locator('span[data-tone]').filter({ hasText: 'NVIDIA NIM' })).toHaveAttribute('data-tone', 'selected');
  await expect(ring(page).locator('span[data-tone]').filter({ hasText: 'Ollama' })).toHaveAttribute('data-tone', 'accepted');
  await expect(ring(page).locator('span[data-tone]').filter({ hasText: 'Google Gemini' })).toHaveAttribute('data-tone', 'rejected');
  await expect(ring(page).locator('span[data-tone]').filter({ hasText: 'LM Studio' })).toHaveAttribute('data-tone', 'configured');

  // The core names the selected model, with the provider under it.
  const core = ring(page).locator('span[title="nvidia"]');
  await expect(core).toContainText('nemotron-4');
  await expect(core).toContainText('nvidia');

  // Every spoke is toned to match its node.
  const spokeTones = await ring(page).locator('svg line').evaluateAll((lines) =>
    lines.map((line) => line.getAttribute('data-tone')),
  );
  expect(spokeTones).toHaveLength(6);
  expect(new Set(spokeTones)).toEqual(new Set(['selected', 'accepted', 'rejected', 'configured', 'absent']));

  // The reasoning the person is owed is on screen, not only in the ring.
  await expect(page.getByText('SELECTED')).toBeVisible();
  await expect(page.getByText('nvidia / nemotron-4', { exact: false })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Routing candidates' }).getByRole('row')).toHaveCount(4);
});

test('An unroutable request leaves the ring whole and states the blocker', async ({ page }) => {
  await grantRegistry(page);
  await page.route('**/api/build/ai/router', (route) =>
    route.fulfill({
      json: {
        ...DECISION,
        selected: null,
        status: 'unavailable',
        candidates: [],
        fallbackChain: [],
        reasons: [],
        blocker: 'No configured provider was eligible for this request.',
      },
    }),
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build/ai/router', { waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: 'ROUTE' }).click();

  await expect(ring(page)).toHaveAttribute(
    'aria-label',
    'No route resolved. No configured provider was eligible for this request.',
  );
  await expect(ring(page).locator('span[title="NO ROUTE"]')).toContainText('UNAVAILABLE');
  // The registry is still drawn; a failed route does not blank the instrument.
  await expect(nodes(page)).toHaveCount(6);
});

test('The router page has no critical or serious automated accessibility violation', async ({ page }) => {
  await grantRegistry(page);
  await page.goto('/build/ai/router', { waitUntil: 'domcontentloaded' });

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();

  const blocking = results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? 'none'));
  const summary = blocking
    .map((violation) => `${violation.id} (${violation.impact}) x${violation.nodes.length}: ${violation.nodes[0]?.target?.join(' ') ?? ''}`)
    .join('\n');
  expect(blocking, `Router page has automated accessibility violations:\n${summary}`).toEqual([]);
});
