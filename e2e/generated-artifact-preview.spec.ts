import { expect, test } from '@playwright/test';
import { decision, intelligenceFixture, openAssistantDrawer, closeAssistantDrawer } from './fixtures/build-generator';

/**
 * Generated Artifact Preview — real artifact, real sandbox, real viewport switch.
 *
 * A plan is streamed through the canonical /api/build/ai/stream endpoint with a
 * bounded `generatedProject`. The preview must render that artifact in a
 * sandboxed frame (allow-scripts, no same-origin), display its content hash as
 * the revision, and keep that same revision when the operator switches device
 * viewports: the viewport changes the frame, not the artifact.
 *
 * No live provider is invoked; the fixture is a fixture-backed contract.
 */

// A small, deterministic static project the preview can render with no runtime.
const ARTIFACT_FILES = [
  {
    path: 'index.html',
    content:
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Knoux Artifact Fixture</title><link rel="stylesheet" href="styles.css"></head>' +
      '<body><main class="wrap"><h1>Artifact rendered</h1><p id="state">boot</p></main>' +
      '<script src="app.js"><\/script></body></html>',
  },
  {
    path: 'styles.css',
    content: '.wrap{font-family:sans-serif;padding:24px} h1{color:#111}',
  },
  {
    path: 'app.js',
    content: 'document.getElementById("state").textContent="executed";',
  },
];

const SECTIONS = [
  'GOAL', 'PRODUCT TYPE', 'ARCHITECTURE', 'STACK', 'ROUTES', 'DATA MODEL',
  'AUTH', 'INTEGRATIONS', 'UI SYSTEM', 'FILES / MODULES', 'TEST PLAN',
  'DEPLOYMENT PLAN', 'RISKS', 'EXECUTION PLAN',
];

function generatedPlan() {
  return {
    ...Object.fromEntries(SECTIONS.map((section) => [section, [`Artifact fixture · ${section}`]])),
    GOAL: ['Artifact fixture · render a bounded static project in the preview.'],
    'PRODUCT TYPE': ['static-web'],
    ROUTES: ['/'],
    generatedProject: { kind: 'static-web', files: ARTIFACT_FILES },
  };
}

test('a generated artifact renders sandboxed and keeps its revision across viewports', async ({ page }) => {
  await intelligenceFixture(page);
  await page.route('**/api/build/ai/prepare', (route) => route.fulfill({ json: { state: 'ROUTING', decision } }));
  await page.route(
    '**/api/build/ai/stream',
    (route) => route.fulfill({
      contentType: 'text/event-stream',
      body: `data: ${JSON.stringify({ delta: JSON.stringify(generatedPlan()), done: true })}\n\n`,
    }),
  );

  await page.goto('/build');
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'LISTENING', { timeout: 20000 });

  // Standard single-pass mode so one stream answers the request. VISUAL_R3:
  // the real generator composer lives in the Assistant drawer.
  const assistant = await openAssistantDrawer(page);
  const modes = assistant.getByRole('group', { name: 'KNOUX build mode' });
  await modes.locator('[data-mode="STANDARD"]').click();

  await assistant.getByLabel('Describe what you want to build', { exact: true }).fill('Artifact fixture: render a bounded static project');
  await assistant.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Engineering plan', exact: true })).toBeVisible({ timeout: 20000 });
  // The plan surface is behind the drawer; close it before using the header action.
  await closeAssistantDrawer(page);

  // Open the Preview & Code surface; the artifact branch of PreviewSurface owns the frame.
  await page.getByRole('button', { name: 'Open Preview & Code' }).click();
  const split = page.getByRole('region', { name: 'Generation result: preview and code' });
  await expect(split).toBeVisible();

  const frame = split.locator('iframe[title="Generated artifact preview"]');
  await expect(frame).toBeAttached();

  // The isolation contract: scripts may run, but never in the app's origin.
  const sandbox = await frame.getAttribute('sandbox');
  expect(sandbox).toContain('allow-scripts');
  expect(sandbox).not.toContain('allow-same-origin');

  // The opaque origin means the parent cannot read the frame's live DOM. What it
  // can read is the srcdoc — and that is the real proof: the local stylesheet and
  // script were inlined (a srcDoc frame has no base URL), and the document is the
  // fixture, not a placeholder.
  const srcdoc = await frame.getAttribute('srcdoc');
  expect(srcdoc, 'the artifact document is served to the frame').toBeTruthy();
  expect(srcdoc).toContain('<h1>Artifact rendered</h1>');
  expect(srcdoc).toContain('data-knoux-artifact="styles.css"');
  expect(srcdoc).toContain('data-knoux-artifact="app.js"');

  // The pane meta carries the live viewport and the artifact revision. The
  // content hash is deterministic, so a known fixture maps to a known revision.
  const pane = split.locator('.bo-pane').first();
  const meta = pane.locator('.bo-pane__meta', { hasText: 'GENERATED ARTIFACT' });
  const revision = (await meta.innerText()).match(/rev ([0-9a-f]{8})/)?.[1];
  expect(revision, 'a revision is exposed for the generated artifact').toBe('6eaa80b6');

  // Switch device viewports on the SAME artifact: the frame changes, the
  // content hash does not.
  const devices = [
    { name: 'Tablet', size: '768×1024' },
    { name: 'Mobile', size: '390×844' },
    { name: 'Desktop', size: '1600×1000' },
  ];
  for (const device of devices) {
    await split.getByRole('group', { name: 'Artifact device' }).getByRole('button', { name: device.name }).click();
    await expect(meta).toContainText(`${device.size} · GENERATED ARTIFACT · rev ${revision}`);
    // The re-rendered frame still carries the identical inlined artifact.
    const after = await frame.getAttribute('srcdoc');
    expect(after).toContain('data-knoux-artifact="styles.css"');
    expect(after).toContain('data-knoux-artifact="app.js"');
  }

  // The split view also exposes the no-same-origin isolation note.
  await expect(split).toContainText('sandboxed without same-origin access');
});
