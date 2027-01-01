import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { intelligenceFixture, planFixture, generateContract } from './fixtures/build-generator';

test.beforeEach(async ({ page }) => { await intelligenceFixture(page); });

/**
 * R3 migration (CI run 50390278266): the canonical composer — model picker,
 * `Describe what you want to build` prompt and `Generate engineering plan` —
 * no longer renders inline on /build. BuildDashboard hardcodes
 * `compactAssistant = true` (BuildDashboard.tsx:138, "the Assistant is a
 * drawer; a launcher stays in the rail at every width"), so the composer
 * mounts inside the `KNOuX Assistant` drawer after its launcher is pressed.
 * Wide containers keep the launcher strip visible; containers at or below
 * 1200px move the three rail panels behind the real `Rail panels` tablist
 * (build-dashboard.module.css), so the Assistant tab is selected only when
 * the launcher itself is hidden. The drawer is a fixed full-screen overlay
 * (z-index 55): close it with its real `Close assistant` control before
 * reaching any control underneath.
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

test('navigator is reachable in AUTO and keyboard selection explicitly enters MANUAL', async ({ page }) => {
  await page.goto('/build');
  await openAssistant(page);
  const trigger = page.getByRole('button', { name: /^Choose model/ });
  await trigger.click();
  await expect(page.getByRole('list', { name: 'Provider runtime states' })).toContainText('CONFIG REQUIRED');
  await expect(page.getByRole('list', { name: 'Provider runtime states' })).toContainText('BLOCKED');
  // The legacy `.dev-cinematic` shell is no longer rendered on /build (the R3
  // shell owns the route); keeping the dead selector would make this axe check
  // vacuous. `.r3-shell` is the real R3 surface root (R3Shell.tsx).
  expect((await new AxeBuilder({ page }).include('.r3-shell').analyze()).violations).toEqual([]);
  const search = page.getByRole('combobox', { name: 'Search model or provider' });
  await search.fill('gemini thinking');
  await expect(page.getByRole('listbox', { name: 'Canonical models' }).getByRole('option')).toHaveCount(1);
  await search.press('ArrowDown'); await search.press('Enter');
  await expect(trigger).toHaveAccessibleName(/gemini \/ Thinking/);
  await expect(trigger).toBeFocused();
  // PRODUCT FINDING: the removed `MODEL MANAGED` badge has no R3 equivalent
  // (zero matches in src). The real manual-mode announcement is the composer's
  // routing note, which flips when keyboard selection enters MANUAL
  // (DevWorkspaceHome.tsx sendNote).
  await expect(page.getByText('MANUAL · exact model, no fallback', { exact: true })).toBeVisible();
  await trigger.click();
  await expect(page.getByRole('listbox', { name: 'Canonical models' }).getByRole('option', { selected: true })).toHaveCount(1);
  await search.fill('no-such-model');
  await expect(page.getByRole('listbox', { name: 'Canonical models' }).getByRole('option')).toHaveCount(0);
  await expect(page.getByText('No matching discovered model.', { exact: false })).toBeVisible();
  await search.press('Escape'); await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByLabel('Provider', { exact: true }).selectOption('deepseek');
  await search.fill('fixed'); await search.press('Enter');
  // PRODUCT FINDING: the `FIXED BY PROVIDER` badge exists only on
  // /build/ai/control (AiControlPage.tsx), never in the /build composer. The
  // real proof the provider-fixed model was selected is the trigger's own
  // accessible name (ComposerModelPicker selectionLabel).
  await expect(trigger).toHaveAccessibleName(/deepseek \/ Fixed/);
});

/**
 * R3 migration (run 50390278266) + lead restoration: the generation-profile
 * control is a real native `select[aria-label="PROFILE / EFFORT"]` inside the
 * compact KNOuX Assistant drawer on /build — portaled to `document.body` and
 * state-backed, so it is located page-scoped (a drawer-scoped locator would
 * miss the portal). The old `role="radio"` controls never existed in src; the
 * select replaces them one-for-one. This contract stays on /build (the R3
 * home) — it is NOT retargeted to /build/engineering or the legacy shell.
 *
 * R3 review contract: the finished-plan readouts that the unmounted
 * GenerationMonitor owned are proven on the live R3 surfaces instead. The
 * request-shape loop above is the exact bar for the profile control; after
 * MAX the drawer still reports MANUAL · exact model, no fallback with the
 * selected gemini/contract-thinking model, Studio model-runtime reports the
 * selected intelligence `gemini / contract-thinking`, and Studio → Artifacts
 * renders the fourteen parsed sections as a read-only proposal whose UNKNOWN
 * cost receipt is never converted into a fabricated currency amount.
 */
test('all profiles reach the canonical request with supported, capped controls', async ({ page }) => {
  await planFixture(page);
  const requests: Record<string, unknown>[] = [];
  page.on('request', (request) => { if (request.url().endsWith('/api/build/ai/stream')) requests.push(request.postDataJSON()); });
  await page.goto('/build');
  // Real R3 flow: Home Rail tab `Assistant` → `KNOuX Assistant` launcher →
  // drawer composer (model picker + prompt + plan button).
  await openAssistant(page);
  const trigger = page.getByRole('button', { name: /^Choose model/ });
  await trigger.click();
  const search = page.getByRole('combobox', { name: 'Search model or provider' });
  await search.fill('gemini'); await search.press('Enter');
  // AUTO → MANUAL is entered by explicit keyboard model selection; the real
  // announcements are the trigger's accessible name and the routing note.
  await expect(trigger).toHaveAccessibleName(/gemini \/ Thinking/);
  await expect(page.getByText('MANUAL · exact model, no fallback', { exact: true })).toBeVisible();
  const profileSelect = page.locator('select[aria-label="PROFILE / EFFORT"]');
  for (const [profile, budget, temperature] of [['FAST', 2048, .2], ['BALANCED', 4096, .4], ['DEEP', 8192, .3], ['MAX', 8192, .1]] as const) {
    const before = requests.length;
    await profileSelect.selectOption(profile);
    await generateContract(page);
    // Deterministic sync, two phases: (1) a NEW stream request has fired, so
    // the previous iteration's chain is history and `requests.at(-1)` can only
    // be this chain's; (2) the canonical chain reached PLANNED. (The dead
    // `Engineering plan` region is no longer used as the sync point — a stale
    // PLANNED frame could satisfy it before `begin` committed.)
    await expect.poll(() => requests.length).toBeGreaterThan(before);
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
    expect(requests.at(-1)?.generationProfile).toBe(profile);
    expect(requests.at(-1)?.controls).toEqual({ maxOutputTokens: budget, temperature });
    expect(JSON.stringify(requests.at(-1))).not.toContain('reasoningEffort');
  }
  // R3 finished-plan review: the composer keeps MANUAL · MAX with the chosen
  // gemini model, the canonical chain lands PLANNED, and Studio → Artifacts
  // exposes the selected intelligence and the read-only fourteen-section map.
  await expect(profileSelect).toHaveValue('MAX');
  await expect(trigger).toHaveAccessibleName(/gemini \/ Thinking/);
  await expect(page.getByText('MANUAL · exact model, no fallback', { exact: true })).toBeVisible();
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
  await page.getByRole('button', { name: 'Close assistant', exact: true }).click();
  await expect(page.locator('[data-region="plan-ready"]')).toBeVisible();
  await page.getByRole('button', { name: 'Open Studio', exact: true }).click();
  await expect(page.locator('[data-region="model-runtime"]')).toContainText('gemini / contract-thinking');
  await page.getByRole('button', { name: 'Artifacts', exact: true }).click();
  const review = page.locator('[data-region="artifact-review"]');
  await expect(review).toBeVisible();
  await expect(review).toContainText('14 plan sections received from a real proposal.');
  const map = review.getByRole('region', { name: 'Plan system map', exact: true });
  await expect(map).toHaveAttribute('data-map-state', 'proposal');
  await expect(map.getByRole('list', { name: 'Plan section nodes' }).getByRole('button')).toHaveCount(14);
  await expect(review).not.toContainText(/USD|EUR|cost/i);
});

/**
 * R3 review contract: the completed proposal is summarized in the Hub and
 * its full PlanSystemMap is available in Studio → Artifacts. This preserves
 * the Home rail and keeps the detailed review inside the existing workspace.
 */
test('plan map preserves fourteen sections, one keyboard stop and verbatim evidence', async ({ page }) => {
  await planFixture(page); await page.goto('/build');
  await openAssistant(page);
  await generateContract(page);
  // The default KNOUX PRO mode runs five sequential role passes. Intermediate
  // role plans are not ready to review; wait for the final PLANNED transition
  // before leaving the keyed Build surface (which cancels any active request).
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED', { timeout: 120000 });
  await page.getByRole('button', { name: 'Close assistant', exact: true }).click();
  await expect(page.locator('[data-region="plan-ready"]')).toBeVisible();
  await page.getByRole('navigation', { name: 'Build surfaces' }).getByRole('button', { name: 'PREVIEW', exact: true }).click();
  await page.getByRole('button', { name: 'Artifacts', exact: true }).click();
  const map = page.getByRole('region', { name: 'Plan system map', exact: true });
  await expect(map).toBeVisible();
  const nodes = map.getByRole('list', { name: 'Plan section nodes' });
  await expect(nodes.getByRole('button')).toHaveCount(14);
  await expect(nodes.locator('button[tabindex="0"]')).toHaveCount(1);
  const first = nodes.getByRole('button').first(); await first.focus(); await first.press('ArrowDown');
  await expect(nodes.getByRole('button').nth(1)).toBeFocused();
  await nodes.getByRole('button').nth(1).press('Enter');
  await expect(map.getByLabel('Verbatim plan provenance')).toContainText('§PRODUCT TYPE · line 1');
  await nodes.getByRole('button').nth(1).press('Escape');
  await expect(map.getByLabel('Verbatim plan provenance')).toHaveCount(0);
  await nodes.getByRole('button').nth(1).press('End'); await expect(nodes.getByRole('button').last()).toBeFocused();
  await expect(nodes.getByRole('button').last()).toHaveAccessibleName(/^EXECUTION PLAN · EXECUTION PLAN, line 1$/);
  await map.getByRole('button', { name: 'Product topology', exact: true }).click();
  await expect(map.getByRole('list', { name: 'Source-derived product nodes' })).toContainText('/dispatch');
  await expect(map).toContainText('2 explicit relationships');
  // R3 finished-plan review: the map is a read-only proposal; without a
  // bounded generatedProject there is no execution surface and the session
  // never claims EXECUTING / VERIFYING / COMPLETE.
  await expect(map).toHaveAttribute('data-map-state', 'proposal');
  await expect(map).toContainText('Read-only proposal.');
  await expect(page.getByRole('region', { name: 'Reviewed static application', exact: true })).toHaveCount(0);
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
  await expect(page.locator('#build-workspace')).not.toHaveAttribute('data-stage', /EXECUTING|VERIFYING|COMPLETE/);
  // `.dev-cinematic` is not rendered on /build anymore (R3Shell owns the
  // route); `.r3-shell` is the real surface root.
  const result = await new AxeBuilder({ page }).include('.r3-shell').analyze();
  expect(result.violations).toEqual([]);
});

test('session-only plan survives native navigation and clears on reload', async ({ page }) => {
  await planFixture(page); await page.goto('/build');
  await openAssistant(page);
  await generateContract(page);
  // R3: the finished-plan surface on the hub is the honest `plan-ready`
  // banner (DevWorkspaceHome.tsx), not the removed `Engineering plan` region.
  // The drawer is a fixed overlay; close it with its real control before the
  // sidebar navigation.
  await page.getByRole('button', { name: 'Close assistant' }).click();
  const banner = page.locator('[data-region="plan-ready"]');
  await expect(banner).toBeVisible();

  // Every Build destination wears the shared R3 shell (`.r3-nav-link`). The
  // nav drawer is opened only where the destination is hidden (mobile/tablet
  // off-canvas sidebar).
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
  await expect(banner).toBeVisible();

  await page.reload();
  await expect(banner).toHaveCount(0);
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'LISTENING');
});

test('auth, configuration and partial output stay blocked without a success plan', async ({ page }) => {
  await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ status: 401, json: { message: 'Isolated auth boundary fixture' } }));
  await page.goto('/build');
  await openAssistant(page);
  await generateContract(page);
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'AUTH_REQUIRED');
  await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'CONFIG_REQUIRED', decision: { selected: null, blocker: 'Explicit fixture: no configured provider' } } }));
  await generateContract(page); await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'CONFIG_REQUIRED');
  await planFixture(page);
  await page.route('**/api/build/ai/stream', (route) => route.fulfill({ contentType: 'text/event-stream', body: 'data: {"delta":"{\\"GOAL\\":[\\"Confirmed fixture line\\"]}","done":true}\n\n' }));
  await generateContract(page); await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PROVIDER_BLOCKED');
  // R3: no finished-plan banner exists while blocked (the removed
  // `Engineering plan` region never renders on /build at all, so counting it
  // at zero proved nothing). The real absence check is the plan-ready banner.
  await expect(page.locator('[data-region="plan-ready"]')).toHaveCount(0);
  // The partial stream still forms the real draft surface (PlanSystemMap).
  await expect(page.getByRole('region', { name: 'Draft architecture formation' })).toContainText('not a validated plan yet');
});

test('Control preserves reported currencies, rejects malformed receipts and surfaces nested stream errors', async ({ page }) => {
  await page.goto('/build/ai/control');
  await page.getByRole('button', { name: /INTELLIGENCE Explore providers & models/ }).click();
  await page.getByRole('option', { name: /Thinking · CONTRACT FIXTURE/ }).click();
  const prompt = page.getByPlaceholder('Enter your prompt…', { exact: true });
  await prompt.fill('Report a EUR fixture receipt');
  let generation = 0;
  await page.route('**/api/build/ai/generate', (route) => route.fulfill({ json: {
    ok: true,
    text: 'Explicit browser contract fixture; no provider was called.',
    finishReason: 'stop',
    usage: { inputTokens: 4, outputTokens: 7, source: 'CONTRACT_FIXTURE' },
    latencyMs: 12,
    ttftMs: null,
    modelUsed: 'contract-thinking',
    estimatedCost: generation++ === 0
      ? { amount: 0.012345, basis: 'ESTIMATED', currency: 'EUR' }
      : { amount: 9, basis: 'ESTIMATED', currency: null },
    error: null,
    fallbackUsed: false,
    fallbackCount: 0,
  } }));
  await page.getByRole('button', { name: 'GENERATE', exact: true }).click();
  await expect(page.getByText('ESTIMATED EUR 0.012345', { exact: true })).toBeVisible();
  await prompt.fill('Return malformed currency');
  await page.getByRole('button', { name: 'GENERATE', exact: true }).click();
  await expect(page.getByText('cost UNKNOWN', { exact: true })).toBeVisible();
  await expect(page.getByText(/ESTIMATED (?:USD|EUR) 9\.000000/)).toHaveCount(0);

  await page.route('**/api/build/ai/stream', (route) => route.fulfill({ status: 429, json: { error: { safeMessage: 'Nested fixture refusal' } } }));
  await page.getByRole('button', { name: 'STREAM', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Nested fixture refusal' })).toBeVisible();
});

test('Arena renders each reported currency and never converts malformed costs to zero', async ({ page }) => {
  await page.goto('/build/ai/arena');
  await page.getByRole('button', { name: /Thinking · CONTRACT FIXTURE/ }).click();
  await page.getByRole('button', { name: /Fixed · CONTRACT FIXTURE/ }).click();
  await page.getByPlaceholder('Enter a prompt to compare across models…', { exact: true }).fill('Compare explicit receipt fixtures');
  await page.route('**/api/build/ai/arena', (route) => route.fulfill({ json: { results: [
    { providerId: 'gemini', modelId: 'contract-thinking', displayName: 'Thinking fixture', response: { ok: true, text: 'EUR fixture', finishReason: 'stop', latencyMs: 10, ttftMs: null, usage: null, estimatedCost: { amount: 0.25, basis: 'REPORTED', currency: 'EUR' }, error: null } },
    { providerId: 'deepseek', modelId: 'contract-fixed', displayName: 'Fixed fixture', response: { ok: true, text: 'Malformed fixture', finishReason: 'stop', latencyMs: 11, ttftMs: null, usage: null, estimatedCost: { amount: 0, basis: 'ESTIMATED', currency: 42 }, error: null } },
  ] } }));
  await page.getByRole('button', { name: 'RUN ARENA', exact: true }).click();
  await expect(page.getByText(/REPORTED EUR 0\.250000/)).toBeVisible();
  await expect(page.getByText(/cost UNKNOWN/)).toBeVisible();
  await expect(page.getByText(/ESTIMATED (?:USD|EUR) 0\.000000/)).toHaveCount(0);
});

test('Senshial preserves AED and UNKNOWN receipts while EXECUTE remains blocked', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/build/ai/senshial', (route) => {
    requests += 1;
    const unknown = route.request().postDataJSON().prompt === 'Unknown receipt';
    return route.fulfill({ json: {
      ok: true,
      mode: 'ask',
      text: unknown ? 'Unknown fixture' : 'AED fixture',
      providerId: 'fixture',
      modelId: 'contract-only',
      usage: null,
      latencyMs: 8,
      estimatedCost: unknown
        ? { amount: null, basis: 'UNKNOWN', currency: 'USD' }
        : { amount: 0.25, basis: 'REPORTED', currency: 'AED' },
      error: null,
      blocked: false,
      blocker: null,
    } });
  });
  await page.goto('/build/ai/senshial');
  const prompt = page.getByRole('textbox', { name: 'Senshial request', exact: true });
  await prompt.fill('AED receipt');
  await page.getByRole('button', { name: 'RUN ASK', exact: true }).click();
  await expect(page.getByText('REPORTED AED 0.250000', { exact: true })).toBeVisible();
  await prompt.fill('Unknown receipt');
  await page.getByRole('button', { name: 'RUN ASK', exact: true }).click();
  await expect(page.getByText('cost UNKNOWN', { exact: true })).toBeVisible();
  await expect(page.getByText(/USD 0\.000000/)).toHaveCount(0);
  await page.getByRole('tab', { name: 'EXECUTE', exact: true }).click();
  await expect(page.getByRole('button', { name: 'RUN EXECUTE', exact: true })).toBeDisabled();
  await expect(page.getByText('BLOCKED · Agent write runtime not yet security-verified', { exact: true })).toBeVisible();
  expect(requests).toBe(2);
});
