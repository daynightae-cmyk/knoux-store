import { test, expect, type Page } from '@playwright/test';

const sections = ['GOAL', 'PRODUCT TYPE', 'ARCHITECTURE', 'STACK', 'ROUTES', 'DATA MODEL', 'AUTH', 'INTEGRATIONS', 'UI SYSTEM', 'FILES / MODULES', 'TEST PLAN', 'DEPLOYMENT PLAN', 'RISKS', 'EXECUTION PLAN'];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Build a portal'));
});

/**
 * R3 migration (CI run 50390278266): the canonical composer lives in the
 * KNOuX Assistant drawer on /build (BuildDashboard.tsx `compactAssistant =
 * true`); wide frames keep the launcher strip in the rail, frames at or below
 * the 1200px hub container move the rail panels behind the real tablist.
 */
async function openAssistant(page: Page) {
  const launcher = page.getByRole('button', { name: /KNOuX Assistant/ });
  const assistantTab = page.getByRole('tab', { name: 'Assistant', exact: true });
  // The workspace mounts into the shell asynchronously; wait for either entry
  // point instead of racing the first hydration frame.
  await expect(launcher.or(assistantTab).first()).toBeVisible();
  if (!(await launcher.isVisible())) {
    await assistantTab.click();
  }
  await launcher.click();
  await expect(page.getByRole('dialog', { name: 'KNOuX Assistant' })).toBeVisible();
}

/**
 * R3 retarget (replaces the unmounted GenerationMonitor contract): the
 * finished-plan review surface on /build is the honest `plan-ready` banner
 * opening Studio → Artifacts, where PlanSystemMap renders the fourteen
 * parsed sections with verbatim provenance. GenerationMonitor's
 * `Engineering plan` region, `Review plan` and `Check execution availability`
 * controls are not mounted by any R3 route, so they are not asserted here.
 * The same product bar is proven on the live surface instead:
 * - fourteen section nodes, one keyboard stop, arrows/Enter/Escape;
 * - EXECUTION PLAN verbatim source opens in `Verbatim plan provenance`;
 * - the map declares itself a read-only proposal and the session stays
 *   PLANNED — never EXECUTING / VERIFYING / COMPLETE;
 * - a proposal without a bounded generatedProject renders no execution
 *   surface and claims no files were written.
 */
test('main Build prompt calls the canonical stream and renders a reviewable proposal', async ({ page }) => {
  // Explicit browser contract fixture, not evidence of live provider execution.
  await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'ROUTING', decision: { selected: { providerId: 'groq', modelId: 'contract-model' }, reasons: ['Isolated browser contract fixture'], fallbackChain: [] } } }));
  const requests: Record<string, unknown>[] = [];
  await page.route('**/api/build/ai/stream', async (route) => {
    requests.push(route.request().postDataJSON());
    const artifact = Object.fromEntries(sections.map((section) => [section, [`Proposed ${section.toLowerCase()} for a customer portal.`]]));
    await route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ delta: JSON.stringify(artifact), done: false })}\n\ndata: ${JSON.stringify({ delta: '', done: true, usage: { inputTokens: 12, outputTokens: 40 }, latencyMs: 10 })}\n\n` });
  });
  await page.goto('/build');
  await openAssistant(page);
  await page.getByLabel('Describe what you want to build').fill('Build a customer portal with React and TypeScript');
  await page.getByRole('button', { name: 'Generate engineering plan' }).click();

  // ---- Live R3 capability: the canonical chain reaches the planner. ----
  // The default buildMode is PRO (workspace-state.ts:235; no switcher UI
  // exists), so the fixture answers five measured role passes; the first
  // stream still carries the canonical Architect system contract.
  await expect(page.locator('.dev-living-mark canvas')).toHaveAttribute('data-state', 'PLANNED');
  expect(requests[0]?.providerId).toBe('groq');
  expect(requests[0]?.modelId).toBe('contract-model');
  expect(requests[0]?.system).toContain('Return ONLY one JSON object');

  // ---- Live R3 capability: the session-only plan survives navigation. ----
  await page.getByRole('button', { name: 'Close assistant' }).click();
  const engineering = page.locator('.r3-nav-link[href="/build/engineering"]');
  const menu = page.getByRole('button', { name: 'Open workspace navigation' });
  if (await menu.isVisible() && (await menu.getAttribute('aria-expanded')) !== 'true') {
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
  }
  await expect(engineering).toBeVisible();
  await engineering.click();
  if (await menu.isVisible()) {
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
  }
  await page.locator('.r3-nav-link[href="/build"]').click();
  await expect(page.locator('[data-region="plan-ready"]')).toBeVisible();

  // ---- Live R3 finished-plan review: Studio → Artifacts → PlanSystemMap. ----
  await page.getByRole('button', { name: 'Open Studio', exact: true }).click();
  await page.getByRole('button', { name: 'Artifacts', exact: true }).click();
  const review = page.locator('[data-region="artifact-review"]');
  await expect(review).toBeVisible();
  await expect(review).toContainText('14 plan sections received from a real proposal.');
  const map = review.getByRole('region', { name: 'Plan system map', exact: true });
  await expect(map).toBeVisible();
  await expect(map).toHaveAttribute('data-map-state', 'proposal');
  await expect(map).toContainText('Read-only proposal.');
  const nodes = map.getByRole('list', { name: 'Plan section nodes' });
  await expect(nodes.getByRole('button')).toHaveCount(14);
  await expect(nodes.locator('button[tabindex="0"]')).toHaveCount(1);
  for (const [index, section] of sections.entries()) {
    await expect(nodes.getByRole('button').nth(index)).toHaveAccessibleName(new RegExp(`^${section.replace('/', '\\/')} · ${section.replace('/', '\\/')}, line 1$`));
  }
  const execution = nodes.getByRole('button').nth(sections.indexOf('EXECUTION PLAN'));
  await execution.focus();
  await execution.press('Enter');
  await expect(execution).toHaveAttribute('aria-expanded', 'true');
  await expect(map.getByLabel('Verbatim plan provenance')).toContainText('§EXECUTION PLAN · line 1');
  await expect(map.getByLabel('Verbatim plan provenance')).toContainText('Proposed execution plan for a customer portal.');
  await execution.press('Escape');
  await expect(map.getByLabel('Verbatim plan provenance')).toHaveCount(0);
  // A proposal without a bounded generatedProject renders no execution
  // surface and cannot claim that files were written or a stage advanced.
  await expect(map.getByRole('heading', { name: 'Reviewed static application' })).toHaveCount(0);
  await expect(review.getByText('No generated files have been written for this proposal.')).toHaveCount(0);
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
  await expect(page.locator('#build-workspace')).not.toHaveAttribute('data-stage', /EXECUTING|VERIFYING|COMPLETE/);
});

test('main Build refuses to manufacture a plan when no provider is eligible', async ({ page }) => {
  await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'CONFIG_REQUIRED', decision: { selected: null, blocker: 'No configured provider', fallbackChain: [] } } }));
  let streamCalled = false;
  await page.route('**/api/build/ai/stream', (route) => { streamCalled = true; return route.abort(); });
  await page.goto('/build');
  await openAssistant(page);
  await page.getByLabel('Describe what you want to build').fill('Build a portal');
  await page.getByRole('button', { name: 'Generate engineering plan' }).click();
  await expect(page.locator('.dev-plan-error[role="alert"]')).toContainText('No configured provider');
  // R3: the removed `Engineering plan` region never renders on /build, so
  // counting it at zero proved nothing; the real absence check is the
  // plan-ready banner (DevWorkspaceHome.tsx).
  await expect(page.locator('[data-region="plan-ready"]')).toHaveCount(0);
  expect(streamCalled).toBe(false);
  await expect(page.locator('.dev-living-mark canvas')).toHaveAttribute('data-state', 'CONFIG_REQUIRED');
});

test('a provider error stream remains blocked without a success artifact', async ({ page }) => {
  await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'ROUTING', decision: { selected: { providerId: 'deepseek', modelId: 'contract-model' }, reasons: [], fallbackChain: [] } } }));
  await page.route('**/api/build/ai/stream', (route) => route.fulfill({ contentType: 'text/event-stream', body: 'data: {"delta":"","done":true,"error":{"safeMessage":"Provider generation blocked"}}\n\n' }));
  await page.goto('/build');
  await openAssistant(page);
  await page.getByLabel('Describe what you want to build').fill('Build a portal');
  await page.getByRole('button', { name: 'Generate engineering plan' }).click();
  await expect(page.locator('.dev-plan-error[role="alert"]')).toContainText('Provider generation blocked');
  // R3: the real absence check is the plan-ready banner (see test above).
  await expect(page.locator('[data-region="plan-ready"]')).toHaveCount(0);
});
