/**
 * Returning-visitor storage without a stored language preference.
 *
 * Specs that exercise the Arabic-first default must not inherit the suite's
 * English configuration (`playwright.config.ts`), but they still run as a
 * returning visitor: a truly fresh visitor receives the full V3 Living
 * Identity film, which owns the pointer surface while it plays. The film
 * itself is exercised only by `e2e/splash-pace.spec.ts` (the `intro` project),
 * which opts into `FRESH_VISITOR_STORAGE`.
 */
export const RETURNING_VISITOR_WITHOUT_LANGUAGE = {
  cookies: [],
  origins: [
    {
      origin: `http://127.0.0.1:${process.env.KNOUX_E2E_PORT ?? 3311}`,
      localStorage: [{ name: 'knoux_seen', value: '1' }],
    },
  ],
};
