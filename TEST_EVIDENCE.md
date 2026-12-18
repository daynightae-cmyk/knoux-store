# TEST_EVIDENCE — commands, exit codes, artifacts (exact SHA only)

| SHA | Command (cwd `Base`) | Exit | Result | Evidence file |
|---|---|---|---|---|
| working tree (pre-0a13730) | `npm run lint` | 0 | eslint clean | `C:\Users\day night\.local\share\opencode\shell\…\sh_28953f266001D6HKcmMPDvuJB5.out` (`LINT_EXIT=0`) |
| 0a13730 (tree) | `NEXT_DIST_DIR=.next-r4merge npm run build` | 0 | production build OK | `D:\Temp\opencode\r4-rebuild-r3shell.log` |
| 0a13730 | `NEXT_DIST_DIR=.next-r4merge KNOUX_E2E_BROWSER_CHANNEL=chrome npx playwright test --project=tablet --grep "shared atmosphere is bounded\|real launcher activation coalesces\|native Web Audio requires\|Reduced motion paints a stable" e2e/build-atmosphere.spec.ts e2e/build-cinematic.spec.ts` | 1 | 3 passed / 1 failed (t2 launcher dialog missing → real dead state) | `D:\Temp\opencode\r4-r3shell-focused.log` |
| tree (DevWorkspaceHome+R3Shell edits) | `npx eslint src/components/build/dev/DevWorkspaceHome.tsx src/components/build/r3/R3Shell.tsx e2e/build-atmosphere.spec.ts` | 0 | clean | foreground output `ESLINT_TARGET_EXIT=0` |
| tree | `NEXT_DIST_DIR=.next-r4merge npm run build` | 0 | production build OK | `D:\Temp\opencode\r4-rebuild-r3shell2.log` |
| 0e31097 | same focused playwright command as above | 0 | **4 passed (23.0s)**: atmosphere t1 4.2s, t2 7.7s, t3 2.9s, cinematic t7 2.2s | `D:\Temp\opencode\r4-r3shell-focused2.log` |
| 0e31097 | `npm test` (no `NEXT_DIST_DIR`; spawned `next start` reads `.next`, which has no production `BUILD_ID`) | 1 | 1438 tests / 1424 pass / **14 fail** — all 14 are `tests/auth.test.mjs` (9) + `tests/site.test.mjs` (5) spawning `next start` and dying with `Could not find a production build in the '.next' directory` (environment artifact: build lives in `.next-r4merge`, not a product regression) | `D:\Temp\opencode\r4-unit-after-r3shell.log` |
| 0e31097 | `$env:NEXT_DIST_DIR='.next-r4merge'; npm test` (same tests, child `next start` inherits env via `tests/server.mjs` `serverEnv`) | 0 | **1438 tests / 1438 pass / 0 fail** (63.4s) | `D:\Temp\opencode\r4-unit-after-r3shell-env.log` |
| prod `35aa180` | `GET https://knoux-store.vercel.app/api/version` | 200 | `{"commit":"35aa180…","branch":"main","buildTime":"2026-12-16T02:11:36.515Z"}` | inline (this session) |

CI on `673cbab` (HISTORICAL, before the 13+ local commits): run 50123119891 → tablet 169 failed, desktop/mobile cancelled, Lint+CodeQL static+V4+Sonar pass. Required-checks on candidate TBD after push.
