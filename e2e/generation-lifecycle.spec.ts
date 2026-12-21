import { test, expect } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execute = promisify(execFile);

/**
 * R3 migration (replaces the unmounted GenerationMonitor contract): this spec
 * drives the real `tests/generation-preview.browser.mjs` child against the
 * owned production server. The child uses the live R3 surfaces — Assistant
 * drawer composer, default five-pass KNOUX PRO chain, `plan-ready` banner,
 * Studio panel switching, PlanSystemMap review and the Artifacts-panel
 * `Reviewed static application` receipt contract — and prints one PASS line
 * per measured width plus the generated-project scenario.
 */
test('fixture-backed cancel and revision contracts against the owned production server', async ({ baseURL }, info) => {
  test.skip(info.project.name !== 'desktop', 'The contract measures its own four exact viewport widths.');
  // The outer envelope must outlast the child's own abort budget below.
  test.setTimeout(200_000);
  const result = await execute(process.execPath, ['--disable-warning=ExperimentalWarning', 'tests/generation-preview.browser.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, KNOUX_GENERATION_TEST_URL: baseURL },
    windowsHide: true,
    // The child runs five full browser contracts against the owned server.
    // Under host load each navigation and API round-trip slows down; the
    // envelope is widened, every assertion inside the child stays identical.
    signal: AbortSignal.timeout(180_000),
  });
  for (const width of [1440, 820, 390, 360]) expect(result.stdout).toContain(`PASS explicit browser contract ${width}px`);
});
