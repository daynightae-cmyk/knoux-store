import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { operatorSession } from './fixtures/operator';

const MOCK_HEALTH_PROVIDERS = [
  { providerId: 'openai', displayName: 'OpenAI', transport: 'OpenAI API', configured: true, auth: 'AUTHENTICATED', discovery: 'DISCOVERY_VERIFIED', generation: 'GENERATION_VERIFIED', streaming: 'STREAMING_VERIFIED', modelCount: 14, latencyMs: 210 },
  { providerId: 'anthropic', displayName: 'Anthropic', transport: 'Messages API', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'gemini', displayName: 'Google Gemini', transport: 'Gemini API', configured: true, auth: 'AUTHENTICATED', discovery: 'DISCOVERY_VERIFIED', generation: 'GENERATION_VERIFIED', streaming: 'STREAMING_VERIFIED', modelCount: 9, latencyMs: 165 },
  { providerId: 'openrouter', displayName: 'OpenRouter', transport: 'OpenRouter', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'groq', displayName: 'Groq', transport: 'OpenAI-compatible', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'mistral', displayName: 'Mistral', transport: 'Mistral API', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'deepseek', displayName: 'DeepSeek', transport: 'OpenAI-compatible', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'qwen', displayName: 'Qwen', transport: 'OpenAI-compatible', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'grok', displayName: 'Grok', transport: 'OpenRouter', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'opencode-go', displayName: 'OpenCode Go', transport: 'OpenCode', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'opencode-console-v2', displayName: 'OpenCode Console V2', transport: 'OpenCode', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'ollama', displayName: 'Ollama', transport: 'Local', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'lm-studio', displayName: 'LM Studio', transport: 'Local', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'custom-openai', displayName: 'Custom OpenAI', transport: 'Custom', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED', streaming: 'UNCONFIGURED', modelCount: null, latencyMs: null },
  { providerId: 'nvidia', displayName: 'NVIDIA NIM', transport: 'NVIDIA NIM', configured: true, auth: 'AUTHENTICATED', discovery: 'DISCOVERY_VERIFIED', generation: 'GENERATION_VERIFIED', streaming: 'STREAMING_VERIFIED', modelCount: 22, latencyMs: 120 },
];

test('honest default orbital ring displays real unconfigured registry without fabricating connections', async ({ page }) => {
  await page.goto('/build/ai/router');
  const ring = page.locator('[data-orbital-ring]');
  await expect(ring).toBeVisible();
  await expect(ring.locator('[data-orbital-nucleus]')).toContainText('ROUTER');
  await expect(ring.locator('[data-orbital-nucleus]')).toContainText('AUTO');
  await expect(ring).toContainText('0 / 15 configured');
  const nodes = ring.locator('[data-provider-node]');
  await expect(nodes).toHaveCount(15);
  await expect(ring.locator('[data-provider-node][data-configured="true"]')).toHaveCount(0);
  await expect(ring.locator('[data-orbital-inspector]')).toContainText('UNCONFIGURED');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('orbital ring orders configured providers first, supports keyboard access, and reflects routed selection', async ({ page }) => {
  // Fixture-driven: the page must issue its guarded /api/build reads for the
  // intercepted catalog and router answers to reach the ring.
  await operatorSession(page);
  await page.route('**/api/build/ai/providers', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ providers: MOCK_HEALTH_PROVIDERS }) });
  });
  await page.route('**/api/build/ai/router', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        taskClass: 'general',
        mode: 'auto',
        selected: { providerId: 'nvidia', modelId: 'meta/llama-3.3-70b-instruct', displayName: 'Llama 3.3 70B Instruct' },
        candidates: [
          { providerId: 'nvidia', modelId: 'meta/llama-3.3-70b-instruct', displayName: 'Llama 3.3 70B Instruct', score: 42.5, accepted: true, rejectionReason: null },
          { providerId: 'gemini', modelId: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', score: 38.0, accepted: true, rejectionReason: null },
        ],
        fallbackChain: [{ providerId: 'gemini', modelId: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash' }],
        estimatedCost: null,
        health: { nvidia: 'GENERATION_VERIFIED', gemini: 'GENERATION_VERIFIED' },
        contextFit: '128k window',
        reasons: ['Highest measured health and lowest latency among verified providers.'],
        status: 'resolved',
        blocker: null,
      }),
    });
  });

  await page.goto('/build/ai/router');
  const ring = page.locator('[data-orbital-ring]');
  await expect(ring).toContainText('3 / 15 configured');

  // Configured providers appear first in DOM order ahead of unconfigured providers.
  const orderedIds = await ring.locator('[data-provider-node]').evaluateAll((elements) =>
    elements.map((el) => ({
      id: el.getAttribute('data-provider-node'),
      configured: el.getAttribute('data-configured'),
    })),
  );
  expect(orderedIds.slice(0, 3)).toEqual([
    { id: 'openai', configured: 'true' },
    { id: 'gemini', configured: 'true' },
    { id: 'nvidia', configured: 'true' },
  ]);
  expect(orderedIds.slice(3).every((item) => item.configured === 'false')).toBe(true);

  // Keyboard navigation across orbital nodes updates focus and inspector readout.
  const firstNode = ring.locator('[data-provider-node]').first();
  await firstNode.focus();
  await page.keyboard.press('ArrowRight');
  await expect(ring.locator('[data-provider-node]').nth(1)).toBeFocused();
  await expect(ring.locator('[data-orbital-inspector]')).toContainText('Google Gemini');
  await page.keyboard.press('End');
  await expect(ring.locator('[data-provider-node]').last()).toBeFocused();
  await page.keyboard.press('Home');
  await expect(firstNode).toBeFocused();

  // Running Router updates the selected orbital node, the inspector and the
  // decision panel at every width. The nucleus follows the shipped layout: the
  // orbit's large nucleus carries the provider/model identity, while below the
  // desktop orbit width the constellation grid keeps its compact ready count
  // instead of clipping the identity (AiRouterPage.tsx).
  await page.getByRole('button', { name: 'ROUTE', exact: true }).click();
  const outcome = page.locator('[aria-label="Route outcome"]');
  await expect(outcome).toContainText('SELECTED');
  await expect(outcome).toContainText('nvidia / meta/llama-3.3-70b-instruct');
  await expect(ring.locator('[data-provider-node="nvidia"]')).toHaveAttribute('data-selected', 'true');
  await expect(ring.locator('[data-orbital-inspector]')).toContainText('Llama 3.3 70B Instruct');
  const layout = await page.locator('[data-orbit][data-routing]').getAttribute('data-orbit');
  const nucleus = ring.locator('[data-orbital-nucleus]');
  if (layout === 'orbit') {
    await expect(nucleus).toContainText('nvidia / meta/llama-3.3-70b-instruct');
  } else {
    await expect(nucleus).toContainText('3/15 ready');
    const fits = await nucleus.evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1);
    expect(fits, 'the grid nucleus keeps its count summary inside the circle').toBe(true);
  }

  // Switching to MANUAL and clicking a provider node populates Provider ID cleanly.
  await page.getByRole('tab', { name: 'MANUAL' }).click();
  // MANUAL reveals the provider/model fields, which reflows the ring.
  await expect(page.getByLabel('Provider ID', { exact: true })).toBeVisible();
  // The ring lives inside the workspace's own scroll container and Playwright's
  // auto-scroll races it, so prove the node is the real pointer target and then
  // activate it through the button's own keyboard path — the same path the
  // Arrow/Home/End assertions above already rely on.
  const geminiNode = ring.locator('[data-provider-node="gemini"]');
  await geminiNode.scrollIntoViewIfNeeded();
  await expect(geminiNode).toBeInViewport();
  const isHitTarget = await geminiNode.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return top === element || element.contains(top);
  });
  expect(isHitTarget, 'the provider node must be the topmost element at its own centre').toBe(true);
  await geminiNode.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Provider ID', { exact: true })).toHaveValue('gemini');
});

test('orbital ring passes reduced motion, responsive viewports, and accessibility', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/build/ai/router');

  const ring = page.locator('[data-orbital-ring]');
  await expect(ring).toBeVisible();
  await expect.poll(() => ring.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);

  for (const [width, height] of [[1440, 900], [820, 1180], [390, 844], [360, 800]]) {
    await page.setViewportSize({ width, height });
    await expect(ring.locator('[data-orbital-nucleus]')).toBeVisible();
    await expect(ring.locator('[data-provider-node]').first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `overflow at ${width}x${height}`).toBeLessThanOrEqual(1);
  }

  if (info.project.name === 'desktop') {
    await page.setViewportSize({ width: 1440, height: 900 });
    const audit = await new AxeBuilder({ page }).include('[data-orbital-ring]').analyze();
    expect(audit.violations).toEqual([]);
  }
});
