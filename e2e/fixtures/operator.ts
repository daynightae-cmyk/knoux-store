import type { Page } from '@playwright/test';

/**
 * Playwright-only Build operator session for fixture-driven specs.
 *
 * The browser suite runs against a production-like deployment
 * (`VERCEL_ENV=production`), where the server-computed Build session reports
 * `canRead: false` to a visitor without a Supabase session so guest pages skip
 * guarded requests. Fixture specs replace the guarded `/api/build/*` responses
 * inside the browser (`page.route`) and need the page to actually issue those
 * requests, so they opt into the operator session.
 *
 * The server honours this cookie inside `readBuildSession` only when the server
 * process was started with `KNOUX_E2E_OPERATOR=1` (set by
 * `playwright.config.ts` webServer.env). Production deployments never set that
 * flag, API guards never consult the cookie, and the anonymous-refusal specs
 * keep running without it.
 */
const E2E_OPERATOR_COOKIE = 'knoux-e2e-operator';

export async function operatorSession(page: Page): Promise<void> {
  const port = process.env.KNOUX_E2E_PORT ?? '3311';
  await page.context().addCookies([
    { name: E2E_OPERATOR_COOKIE, value: '1', url: `http://127.0.0.1:${port}` },
  ]);
}
