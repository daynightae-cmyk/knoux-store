import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { loadTypeScript } from './load.mjs';

// Explicit browser contracts against the already-running server. No server,
// credentials, screenshots, persistent browser profile or report is created.
const { intelligenceFixture, planFixture, contractPlan, decision, openAssistantDrawer, closeAssistantDrawer } = await loadTypeScript('../e2e/fixtures/build-generator.ts');
const baseURL = process.env.KNOUX_GENERATION_TEST_URL ?? 'http://127.0.0.1:3000';
const browser = await chromium.launch({ headless: true, ...(process.env.KNOUX_E2E_BROWSER_CHANNEL === 'chrome' ? { channel: 'chrome' } : {}) });
try {
  for (const width of [1440, 820, 390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', locale: 'en-US' });
    await intelligenceFixture(page);
    await planFixture(page);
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
    await expect(page.getByText('Reading canonical model metadata…', { exact: true })).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'LISTENING');
    // VISUAL_R3: bare /build opens the Project Hub; the real generator composer
    // lives in the explicitly opened Assistant drawer.
    const assistant = await openAssistantDrawer(page);
    // Product invariant: KNOUX PRO is the default and renders first; this
    // contract measures the single-pass lifecycle, so it selects Standard
    // explicitly. The five-pass PRO chain is covered by the unit harness.
    const modes = assistant.getByRole('group', { name: 'KNOUX build mode' });
    await expect(modes.locator('button').first()).toHaveAttribute('data-mode', 'PRO');
    await expect(modes.locator('[data-mode="PRO"]')).toHaveAttribute('aria-pressed', 'true');
    await modes.locator('[data-mode="STANDARD"]').click();
    await expect(modes.locator('[data-mode="STANDARD"]')).toHaveAttribute('aria-pressed', 'true');
    await assistant.getByLabel('Describe what you want to build', { exact: true }).fill('Explicit test-only lifecycle requirement');
    await assistant.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
    await prepareEntered;
    const homeCancel = assistant.getByRole('button', { name: 'Cancel planning', exact: true });
    await expect(homeCancel).toBeVisible();
    const homeTarget = await homeCancel.boundingBox();
    assert.ok(homeTarget.width >= 44 && homeTarget.height >= 44, `Cancel planning target must be >=44px at ${width}px (measured ${homeTarget.width}x${homeTarget.height})`);
    await homeCancel.click();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'CANCELLED');
    releasePrepare();
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'CANCELLED');
    assert.equal(streams, 0);
    assert.equal(fallbacks, 0);
    await page.unroute('**/api/build/ai/prepare', blockedPrepare);
    await assistant.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Engineering plan', exact: true })).toBeVisible({ timeout: 20000 });
    assert.equal(streams, 1);
    assert.equal(fallbacks, 0);
    await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED');
    const lifecycle = assistant.getByRole('region', { name: 'Generation evidence lifecycle' });
    await expect(lifecycle.locator('li')).toHaveCount(7);
    // The plan surface is behind the drawer; close it before using the header action.
    await closeAssistantDrawer(page);
    await page.getByRole('button', { name: 'Open Preview & Code' }).click();
    const split = page.getByRole('region', { name: 'Generation result: preview and code' });
    await expect(split).toBeVisible();
    await expect(split.getByRole('region', { name: 'Project Preview' })).toBeVisible();
    await expect(split.getByRole('region', { name: 'Studio tools' })).toBeVisible();
    const signature = split.getByRole('region', { name: 'Generation signature' });
    await expect(signature).toBeVisible();
    await expect(signature).toContainText('PLANNED');
    const panels = split.getByRole('group', { name: 'Studio panels' });
    await panels.getByRole('button', { name: 'Console', exact: true }).click();
    await expect(split.getByText(/provider characters received \(unvalidated stream\)\.|No provider stream in this session\./)).toBeVisible();
    await panels.getByRole('button', { name: 'Artifacts', exact: true }).click();
    await expect(split).toContainText('14 plan sections received from a real proposal.');
    await panels.getByRole('button', { name: 'Logs', exact: true }).click();
    await expect(split).toContainText('Engineering plan generated by');
    await panels.getByRole('button', { name: 'Source Files', exact: true }).click();
    await expect(split.getByRole('region', { name: 'Generated files' })).toBeVisible();
    await expect(split.getByRole('region', { name: 'Build prompt' })).toBeVisible();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    console.log(`PASS explicit browser contract ${width}px: real cancel, no fallback, reviewable plan, seven-step rail, studio surfaces, no overflow`);
    await page.close();
  }
  await generatedProjectScenario();
} finally {
  await browser.close();
}

async function generatedProjectScenario() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', locale: 'en-US' });
  try {
    await intelligenceFixture(page);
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
    await page.route('**/api/build/ai/stream', (route) => route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ delta: JSON.stringify(generatedPlan), done: true })}\n\n` }));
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
    // VISUAL_R3: the generator composer lives in the Assistant drawer. This
    // scenario measures the review/apply receipt contract, not the PRO chain;
    // select the single-pass mode so the fixture answers one stream.
    const assistant = await openAssistantDrawer(page);
    await assistant.getByRole('group', { name: 'KNOUX build mode' }).locator('[data-mode="STANDARD"]').click();
    await assistant.getByLabel('Describe what you want to build', { exact: true }).fill('Explicit generated-project browser contract');
    await assistant.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Engineering plan', exact: true })).toBeVisible({ timeout: 20000 });
    // The plan surface is behind the drawer; close it before using its actions.
    await closeAssistantDrawer(page);
    await page.getByRole('button', { name: 'Review plan', exact: true }).click();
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
