import { expect, test, type Page } from '@playwright/test';
import { decision, intelligenceFixture } from './fixtures/build-generator';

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
 *
 * R3 migration (CI run 50390278266):
 * - The composer lives in the KNOuX Assistant drawer (BuildDashboard
 *   `compactAssistant = true`); the drawer is a fixed overlay and is closed
 *   with its real control before the plan banner is used.
 * - The `KNOUX build mode` switcher no longer exists: no component dispatches
 *   `ai/build-mode`, and the reducer default is PRO (workspace-state.ts:235),
 *   a five-pass chain whose every pass the fixture answers with the same
 *   artifact. The preview contract is therefore measured against the real
 *   default mode.
 * - The finished plan surfaces on the hub as the `plan-ready` banner; its
 *   `Open Studio` control is the real route into the R3 BuildStudio preview
 *   surface (region `Project Preview`), which renders the artifact branch of
 *   PreviewSurface (sandboxed srcdoc iframe, isolation note).
 * - Inside the fixed Studio frame the pane head (meta + `Artifact device`
 *   chips) is hidden by design (build-studio.module.css `.previewSurface
 *   :global(.bo-pane__head){display:none}`); the real device control there is
 *   the Studio head's `Preview device` select, and the live revision receipt
 *   is the visible isolation note, which carries the same deterministic
 *   content hash (verified: FNV-1a of the fixture = 6eaa80b6).
 */

/** R3: open the KNOuX Assistant drawer that owns the canonical composer. */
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
  // Workspace-facts contract: the Studio mounts its preview surface from the
  // deployment's own runtime fact (`runtime.url = window.location.origin`
  // whenever no project is connected and the environment read succeeds —
  // KnouxBuildWorkspace.tsx). Anonymous CI deployments refuse the real
  // environment read (deployment.ts: production requires a session), so the
  // contract supplies the same shape the real local operator receives.
  await page.route('**/api/build/environment', (route) => route.fulfill({ json: {
    environment: 'local',
    host: { name: 'fixture-host', os: 'fixture', kind: 'Explicit browser contract fixture' },
    signals: [],
    providers: [],
    verificationRunner: { enabled: false, allowedTasks: [], reason: 'Explicit browser contract fixture.' },
    note: 'Explicit browser contract fixture; no live provider was called.',
  } }));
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

  // The removed `KNOUX build mode` switcher had no R3 successor; the real
  // default (PRO, five measured passes) is what the fixture answers.
  await openAssistant(page);
  await page.getByLabel('Describe what you want to build', { exact: true }).fill('Artifact fixture: render a bounded static project');
  await page.getByRole('button', { name: 'Generate engineering plan', exact: true }).click();
  await expect(page.locator('#build-workspace')).toHaveAttribute('data-stage', 'PLANNED', { timeout: 30000 });

  // The drawer is a fixed overlay; close it with its real control, then use
  // the honest plan-ready banner to open the Studio preview surface.
  await page.getByRole('button', { name: 'Close assistant' }).click();
  await expect(page.locator('[data-region="plan-ready"]')).toBeVisible();
  await page.getByRole('button', { name: 'Open Studio', exact: true }).click();
  const studio = page.getByRole('region', { name: 'Project Preview' });
  await expect(studio).toBeVisible();

  const frame = studio.locator('iframe[title="Generated artifact preview"]');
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

  // The fixed Studio frame hides the pane head (meta + device chips), so the
  // live revision receipt is the visible isolation note. The content hash is
  // deterministic, so a known fixture maps to a known revision (6eaa80b6).
  const note = studio.locator('p', { hasText: 'sandboxed without same-origin access' });
  await expect(note).toContainText('revision 6eaa80b6');
  await expect(note).toContainText('3 file(s)');

  // Switch device viewports on the SAME artifact via the real Studio device
  // control: the frame changes, the content hash does not.
  const deviceSelect = page.getByLabel('Preview device', { exact: true });
  const devices = [
    { label: 'TABLET', id: 'tablet', width: 768, height: 1024 },
    { label: 'MOBILE', id: 'phone', width: 390, height: 844 },
    { label: 'DESKTOP', id: 'desktop', width: 1600, height: 1000 },
  ];
  for (const device of devices) {
    await deviceSelect.selectOption({ label: device.label });
    await expect(deviceSelect).toHaveValue(device.id);
    // The frame is laid out at the real viewport size (the artifact branch is
    // not transform-scaled); the inline dimensions are the contract.
    await expect(frame).toHaveAttribute('style', new RegExp(`width: ${device.width}px; height: ${device.height}px`));
    // The re-rendered frame still carries the identical inlined artifact.
    const after = await frame.getAttribute('srcdoc');
    expect(after).toBe(srcdoc);
    expect(after).toContain('data-knoux-artifact="styles.css"');
    expect(after).toContain('data-knoux-artifact="app.js"');
    await expect(note).toContainText('revision 6eaa80b6');
  }

  // The preview surface also exposes the no-same-origin isolation note.
  await expect(studio).toContainText('sandboxed without same-origin access');
});
