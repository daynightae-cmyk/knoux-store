import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { loadTypeScript } from './load.mjs';

// Explicit browser contracts against the already-running server. No server,
// credentials, screenshots, persistent browser profile or report is created.
// R3 migration: the canonical composer lives in the KNOuX Assistant drawer on
// /build (BuildDashboard `compactAssistant = true`), the default KNOUX PRO
// chain runs five measured role passes through the same canonical stream, the
// finished-plan review lives in Studio → Artifacts (PlanSystemMap), and the
// reviewed static application contract lives in the same Artifacts panel.
const { intelligenceFixture, planFixture, contractPlan, decision } = await loadTypeScript('../e2e/fixtures/build-generator.ts');
const baseURL = process.env.KNOUX_GENERATION_TEST_URL ?? 'http://127.0.0.1:3000';
// Same returning English visitor state the Playwright config seeds for every
// spec context: the fresh-visit default is Arabic-first and plays the V3 intro
// film, which covers the page and legitimately intercepts pointer events. These
// contracts assert the English accessible names of the shipped R3 surface.
const storageState = {
  // Playwright-only operator session (honoured by the owned test server only
  // when it was started with KNOUX_E2E_OPERATOR=1; API guards never consult
  // it). Without it the production-like surface correctly refuses guarded
  // reads to an anonymous visitor and the fixture routes are never requested.
  cookies: [{
    name: 'knoux-e2e-operator',
    value: '1',
    domain: new URL(baseURL).hostname,
    path: '/',
    expires: -1,
    httpOnly: false,
    secure: false,
    sameSite: 'Lax',
  }],
  origins: [{
    origin: new URL(baseURL).origin,
    localStorage: [
      { name: 'knoux.sentinel.language', value: 'en' },
      { name: 'knoux_seen', value: '1' },
    ],
  }],
};
const browser = await chromium.launch({ headless: true, ...(process.env.KNOUX_E2E_BROWSER_CHANNEL === 'chrome' ? { channel: 'chrome' } : {}) });

/**
 * Workspace-facts contract: a production-like server refuses the real
 * environment/project/git reads without an account, and a refused project
 * read parks the workspace in its error state. The R3 Lumen Flow rail and the
 * plan review are what these contracts measure, so the three shell reads get
 * the same deterministic fixture answer the deployment itself would give a
 * local operator. The AI routes stay stubbed per scenario below.
 */
async function workspaceFixture(page) {
  await page.route('**/api/build/environment', (route) => route.fulfill({ json: {
    environment: 'local',
    host: { name: 'fixture-host', os: 'fixture', kind: 'Explicit browser contract fixture' },
    signals: [],
    providers: [],
    verificationRunner: { enabled: false, allowedTasks: [], reason: 'Explicit browser contract fixture.' },
  } }));
  await page.route(/\/api\/build\/project(?:\?|$)/, (route) => route.fulfill({ json: {
    adapter: { id: 'contract-fixture', label: 'Browser contract fixture', environment: 'local', capabilities: {}, blockers: {} },
    snapshot: { name: 'knoux-build', root: '/contract', framework: 'Next.js', packageManager: 'npm', routes: [], apiRoutes: [], files: [], tests: [], scripts: [], dependencies: [], graph: { nodes: [], edges: [], unavailableDomains: [] } },
  } }));
  await page.route(/\/api\/build\/git(?:\?|$)/, (route) => route.fulfill({ json: {
    git: { available: true, dirty: false, branch: 'main', headSha: 'a'.repeat(40), originMainSha: 'a'.repeat(40), ahead: 0, behind: 0, files: [], commits: [], blocker: null },
  } }));
}

async function openAssistant(page) {
  const launcher = page.getByRole('button', { name: /KNOuX Assistant/ });
  const assistantTab = page.getByRole('tab', { name: 'Assistant', exact: true });
  // The workspace mounts into the shell asynchronously; wait for either entry
  // point instead of racing the first hydration frame.
  await expect(launcher.or(assistantTab).first()).toBeVisible({ timeout: 20000 });
  if (!(await launcher.isVisible())) await assistantTab.click();
  await launcher.click();
  const assistant = page.getByRole('dialog', { name: 'KNOuX Assistant' });
  await expect(assistant).toBeVisible();
  return assistant;
}

async function closeAssistant(page, assistant) {
  await assistant.getByRole('button', { name: 'Close assistant', exact: true }).click();
  await expect(assistant).toBeHidden();
}

try {
  for (const width of [1440, 820, 390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', storageState });
    await intelligenceFixture(page);
    await planFixture(page);
    await workspaceFixture(page);
    let releasePrepare;
    const prepared = new Promise((resolve) => { releasePrepare = resolve; });
    let sawPrepare;
    const prepareEntered = new Promise((resolve) => { sawPrepare = resolve; });
    const blockedPrepare = async (route) => {
      sawPrepare();
      await prepared;
      await route.fulfill({ json: { decision } }).catch(() => {});
    };
    await page.route('**/api/build/ai/prepare', blockedPrepare);
    let streams = 0, fallbacks = 0;
    page.on('request', (request) => { if (request.url().endsWith('/api/build/ai/stream')) streams++; if (request.url().endsWith('/api/build/ai/generate')) fallbacks++; });
    await page.goto(`${baseURL}/build`);
    assert.equal(await page.locator('.r3-shell').count(), 1);
    await expect(page.getByText('Reading canonical model metadata…', { exact: true })).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'LISTENING');
    // Cancellation while prepare is held: the real R3 cancel lives in the
    // Assistant drawer composer and must be a 44px target at every width.
    const assistant = await openAssistant(page);
    await page.getByLabel('Describe what you want to build', { exact: true }).fill('Explicit test-only lifecycle requirement');
    await page.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
    await prepareEntered;
    const homeCancel = assistant.getByRole('button', { name: 'Cancel planning', exact: true });
    await expect(homeCancel).toBeVisible();
    const homeTarget = await homeCancel.boundingBox();
    assert.ok(homeTarget.width >= 44 && homeTarget.height >= 44);
    await homeCancel.click();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'CANCELLED');
    releasePrepare();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'CANCELLED');
    assert.equal(streams, 0);
    assert.equal(fallbacks, 0);
    await page.unroute('**/api/build/ai/prepare', blockedPrepare);

    // Default KNOUX PRO chain: five measured role passes, one canonical
    // stream each, no silent fallback request.
    await page.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
    assert.equal(streams, 5);
    assert.equal(fallbacks, 0);
    const banner = page.locator('[data-region="plan-ready"]');
    await closeAssistant(page, assistant);
    await expect(banner).toBeVisible();
    await banner.getByRole('button', { name: 'Open Studio', exact: true }).click();

    // R3 keeps the project preview mounted while the Studio tools switch
    // panels (Source Files / Console / Artifacts / Logs).
    const preview = page.locator('[data-region="project-preview"]');
    await expect(preview).toBeVisible();
    const mountedPreview = await preview.elementHandle();
    assert.ok(mountedPreview);
    const tools = page.locator('[data-region="studio-tools"]');
    for (const panel of ['Console', 'Artifacts', 'Logs', 'Source Files']) {
      await tools.getByRole('button', { name: panel, exact: true }).click();
      await expect(preview).toBeVisible();
      assert.equal(await mountedPreview.evaluate((element) => element.isConnected), true);
    }

    // Finished-plan review: Studio → Artifacts renders the real PlanSystemMap
    // (fourteen parsed sections) as a read-only proposal without an execution
    // surface when the fixture carries no bounded generatedProject.
    await tools.getByRole('button', { name: 'Artifacts', exact: true }).click();
    const review = page.locator('[data-region="artifact-review"]');
    await expect(review).toBeVisible();
    await expect(review).toContainText('14 plan sections received from a real proposal.');
    const map = review.getByRole('region', { name: 'Plan system map', exact: true });
    await expect(map).toHaveAttribute('data-map-state', 'proposal');
    await expect(map).toContainText('Read-only proposal.');
    await expect(map.getByRole('list', { name: 'Plan section nodes' }).getByRole('button')).toHaveCount(14);
    await expect(review.getByRole('region', { name: 'Reviewed static application', exact: true })).toHaveCount(0);
    // The R3 Lumen Flow rail reports only measured phases from the real
    // binding events: the plan is complete because plan.created arrived, and
    // nothing else may claim completion. Test / Verify / Deploy have no
    // published event in this checkout and stay indeterminate; Files is idle
    // because no file receipt exists; the preview has not ignited.
    const lumen = page.getByRole('region', { name: 'Lumen Flow Engine', exact: true });
    await expect(lumen).toBeVisible();
    await expect(lumen.locator('[aria-label="Plan: complete"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Files: idle"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Test: indeterminate"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Verify: indeterminate"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Deploy: indeterminate"]')).toBeAttached();
    assert.deepEqual(
      await lumen.locator('[data-status="complete"]').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label'))),
      ['Plan: complete'],
    );
    await expect(lumen).toContainText('PLANNED');
    await expect(lumen).toContainText('AWAITING READINESS');
    await expect(lumen).not.toHaveAttribute('data-ignited', '');

    // Second cancellation from the Studio PromptComposer: holding prepare,
    // cancelling, then releasing it must not open a stream or a fallback.
    let releaseStudio, sawStudio;
    const heldStudio = new Promise((resolve) => { releaseStudio = resolve; });
    const studioEntered = new Promise((resolve) => { sawStudio = resolve; });
    const holdStudioPrepare = async (route) => {
      sawStudio();
      await heldStudio;
      await route.fulfill({ json: { decision } }).catch(() => {});
    };
    await page.route('**/api/build/ai/prepare', holdStudioPrepare);
    const streamCount = streams;
    await page.locator('#r3-prompt').fill('Explicit studio cancel contract');
    await tools.getByRole('button', { name: 'Generate / Plan', exact: true }).click();
    await studioEntered;
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'RESOLVING');
    const studioCancel = tools.getByRole('button', { name: 'Cancel', exact: true });
    await expect(studioCancel).toBeVisible();
    const studioTarget = await studioCancel.boundingBox();
    assert.ok(studioTarget.width >= 44 && studioTarget.height >= 44);
    await studioCancel.click();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'CANCELLED');
    releaseStudio();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'CANCELLED');
    assert.equal(streams, streamCount);
    assert.equal(fallbacks, 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    console.log(`PASS explicit browser contract ${width}px: real cancel, no fallback, five-pass proposal, Studio panel switching, plan review, 44px cancel targets, no overflow`);
    await page.close();
  }
  await generatedProjectScenario();
} finally {
  await browser.close();
}

async function generatedProjectScenario() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', storageState });
  try {
    await intelligenceFixture(page);
    await workspaceFixture(page);
    const generatedPlan = {
      ...contractPlan('delivery platform'),
      generatedProject: {
        kind: 'static-web',
        files: [
          { path: 'index.html', content: '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Contract static app</title></head><body><main><h1>Reviewed contract fixture</h1></main></body></html>' },
          { path: 'assets/app.js', content: 'document.querySelector("h1").dataset.contract = "reviewed";' },
        ],
      },
    };
    await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'ROUTING', decision } }));
    await page.route('**/api/build/ai/stream', (route) => route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ delta: JSON.stringify(generatedPlan), done: false })}\n\ndata: ${JSON.stringify({ delta: '', done: true, actualProviderId: 'gemini', actualModelId: 'contract-thinking-version', usage: { inputTokens: 12, outputTokens: 40 }, latencyMs: 10, ttftMs: 3 })}\n\n` }));
    let appliedBody = null;
    let operationId = null;
    const preview = { url: 'about:blank', origin: 'http://127.0.0.1:4555', processId: 4242, httpStatus: 200, readinessMs: 5, expiresAt: '2026-11-19T00:15:00Z', blocker: null };
    // The current GeneratedRuntimeReceipt contract: nested source/compiled
    // receipts plus the legacy top-level aliases the surfaces still read.
    const compiledFiles = [{ path: 'index.html', bytes: 158, sha256: 'b'.repeat(64) }, { path: 'assets/app.js', bytes: 68, sha256: 'c'.repeat(64) }];
    const buildReceipt = { command: 'knoux-static-validate@1 · no shell', exitCode: 0, status: 'passed', evidence: 'Fixture only.', durationMs: null };
    const exportReceipt = { path: 'artifacts/knoux-static-app.zip', bytes: 320, sha256: 'e'.repeat(64), format: 'zip', durationMs: null };
    const receipt = (state, patch = {}) => ({
      operationId, ownerId: 'fixture-owner', kind: 'static-web', planSha256: 'a'.repeat(64), state,
      sourceSha256: 'd'.repeat(64),
      source: { bytes: 226, sha256: 'd'.repeat(64), files: compiledFiles },
      compiled: { bytes: 226, sha256: 'f'.repeat(64), files: compiledFiles, build: buildReceipt },
      files: compiledFiles, bytes: 226, build: buildReceipt,
      export: exportReceipt, bundle: exportReceipt, deploy: null,
      preview, externalReference: `generated-static:${operationId}`,
      createdAt: '2026-11-19T00:00:00Z', updatedAt: '2026-11-19T00:00:01Z', error: null, ...patch,
    });
    await page.route('**/api/build/generated-projects', async (route) => {
      if (route.request().method() !== 'POST') return route.fulfill({ json: { enabled: true, kind: 'static-web', limits: { files: 32 } } });
      appliedBody = route.request().postDataJSON();
      operationId = appliedBody.operationId;
      return route.fulfill({ status: 201, json: { receipt: receipt('ready') } });
    });
    await page.route(/\/api\/build\/generated-projects\/[0-9a-f-]+$/, (route) => {
      assert.equal(route.request().method(), 'DELETE');
      return route.fulfill({ json: { receipt: receipt('cancelled', { preview: { ...preview, processId: null, blocker: 'Preview stopped by the operator.' } }) } });
    });
    await page.goto(`${baseURL}/build`);
    // R3 flow: Assistant drawer composer → PRO chain reaches PLANNED →
    // Studio → Artifacts hosts the reviewed static application contract.
    const assistant = await openAssistant(page);
    await page.getByLabel('Describe what you want to build', { exact: true }).fill('Explicit generated-project browser contract');
    await page.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
    await closeAssistant(page, assistant);
    await page.locator('[data-region="plan-ready"]').getByRole('button', { name: 'Open Studio', exact: true }).click();
    await page.getByRole('button', { name: 'Artifacts', exact: true }).click();
    const panel = page.getByRole('region', { name: 'Reviewed static application', exact: true });
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('static-web · 2 files');
    const apply = panel.getByRole('button', { name: 'Apply reviewed static project', exact: true });
    await expect(apply).toBeDisabled();
    await panel.getByRole('checkbox').check();
    await panel.getByLabel(/Type APPLY STATIC PROJECT to authorize/).fill('APPLY STATIC PROJECT');
    await expect(apply).toBeEnabled();
    await apply.click();
    await expect(panel).toContainText('PREVIEW LIVE');
    // R3 Lumen Flow rail: the real receipt arrived (two file.written events and
    // build.finished), the sandboxed artifact frame reported its document load
    // and the rail ignited. Build-stage completion is measured, not invented:
    // Test / Deploy still have no published receipt.
    const lumen = page.getByRole('region', { name: 'Lumen Flow Engine', exact: true });
    await expect(lumen.locator('[aria-label="Plan: complete"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Files: complete"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Build: complete"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Test: indeterminate"]')).toBeAttached();
    await expect(lumen.locator('[aria-label="Deploy: indeterminate"]')).toBeAttached();
    await expect(lumen).toHaveAttribute('data-ignited', '');
    await expect(lumen).toContainText('IGNITED');
    assert.equal(appliedBody.confirmation, 'APPLY STATIC PROJECT');
    assert.equal(appliedBody.artifact.kind, 'static-web');
    assert.equal(appliedBody.artifact.files.length, 2);
    assert.match(operationId, /^[0-9a-f-]{36}$/);
    await panel.getByRole('button', { name: 'Stop preview', exact: true }).click();
    await expect(panel).toContainText('CANCELLED');
    await expect(panel).toContainText('Preview stopped by the operator.');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    console.log('PASS generated-project review, exact confirmation, preview receipt and operator stop at 1440px');
  } finally {
    await page.close();
  }
}
