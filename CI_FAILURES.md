# CI_FAILURES — PR #224 required checks

## Run 50123119891 — head `673cbab6c3de37834b00c643cabfe5e3260f88e5` (HISTORICAL vs local main 0e31097)
- Workflow `Verification`, event pull_request, branch `r4/consolidate-visual-r3`, 2026-12-17T18:12:24Z, duration 1h30m53s — FAILURE.
- Browser (tablet): failure — 169 failed tests (29 = `e2e/accessibility.spec.ts:36` axe on routes; 140 other). Extracted list: `D:\Temp\opencode\r4-state\ci-fail-50123119891.txt`; raw: `D:\Temp\opencode\r4-state\run-50123119891-failed.log` (1.75 MB).
- Browser (desktop): **cancelled** by matrix fail-fast at 19:43:08 (not a test result).
- Browser (mobile): **cancelled** by matrix fail-fast at 19:43:17 (not a test result).
- PASS on 673cbab: CodeQL static analysis, Lint/types/build/tests/coverage/audit, Local bridge tests, MCP gateway tests, V4 exact-build visual matrix and server provenance, SonarCloud Code Analysis, Vercel preview checks.
- FAIL (not required): check named `CodeQL` 6s — distinct from required `CodeQL static analysis`. Recorded, not a merge gate.

Failure clusters (tablet, 169):
| Cluster (spec) | Count | Classification | Root cause / status |
|---|---|---|---|
| routes.spec.ts:144 | 55 | PRODUCT/TEST-OUTDATED (language + R3 DOM) | Arabic-first default + R3 /build DOM; addressed on local main by D-33 config (English visitor storage) + prior commits; re-verify on candidate run. |
| accessibility.spec.ts:36 (axe, routes incl. /build/*) | 29 | PRODUCT/TEST-OUTDATED | R3 surface a11y + Arabic-first; local main has R3Shell a11y fixes (fb5cd89, 804f8d0) + 9e0ad08; re-verify on candidate. |
| build-cinematic.spec.ts | 12 | PRODUCT (R3 gaps) + SELECTOR migration | R3 /build migration; product fixed (R3Shell a11y, drawer trap, atmosphere, sound, launcher, LivingMark) — focused tablet run on 0e31097: 4 passed (atmosphere 1/2/3 + t7). Remaining t1/t2/t3/t4/a11y/live-preview to confirm on candidate. |
| build-model-control.spec.ts | 5 | PENDING investigation | Not yet reproduced on 0e31097. |
| home-cinema.spec.ts | 5 | PENDING investigation | Not /build. |
| sentinel-guide.spec.ts | 7 | PENDING investigation | Not /build. |
| site-language.spec.ts | 4 | TEST-OUTDATED (Arabic-first) | Addressed by D-33 (spec asserts Arabic-first + opt-out storage). |
| build-atmosphere.spec.ts | 3 | PRODUCT defects — FIXED | Dead Sound button (no listener), no wake cue, no phase stage on R3. Fixed 0a13730/0e31097 → VERIFIED tablet 3 passed (t1/t2/t3) on 0e31097. |
| build-connected.spec.ts | 3 | PENDING | — |
| engineering-plan.spec.ts | 3 | PENDING | — |
| growth-studio.spec.ts | 3 | PENDING | — |
| starfield-build.spec.ts | 2 | PENDING | — |
| command.spec.ts | 2 (incl. :50) | FLAKE (OBSERVED isolated pass earlier) | command:50 passed in isolation; timing under 1.2h load. Not yet 3× CI reruns — do not mark formally FLAKE until then. |
| sentinel-guide-recovery | 2 | FLAKE (OBSERVED isolated pass earlier) | Same timing class. |
| web-starter.spec.ts | 2 (incl. :79) | REAL — uninvestigated | `comparison` dialog ("Show Starting layout"/"Switch preview"); fails in isolation. |
| wordpress-arrival.spec.ts | 2 (incl. :8) | REAL — uninvestigated | Same comparison dialog. |
| built-workspace-reference | 2 | SELECTOR migration (committed) | Assertions updated to R3 DOM; re-verify. |
| build-hub, build-editor-save, generated-artifact-preview, generated-project-access, awakening, production-recovery, signal-lookup-cancel, dev-bridge-runtime, software-universe, rtl-arabic-surfaces, build-deployments-reference, wordpress-* (~16) | 1 each | PENDING | Grouped WordPress/other specs; re-run on candidate and triage. |

Note: ALL of the above were measured on `673cbab`. Local main (`0e31097`) already carries 15 fixes after that SHA; the authoritative list will be refreshed from the candidate run (required: Browser desktop/tablet/mobile on candidate SHA).

## Local reproduction (this session, 2026-12-18)
Command: `NEXT_DIST_DIR=.next-r4merge KNOUX_E2E_BROWSER_CHANNEL=chrome npx playwright test --project=tablet --grep "shared atmosphere is bounded|real launcher activation coalesces|native Web Audio requires|Reduced motion paints a stable" e2e/build-atmosphere.spec.ts e2e/build-cinematic.spec.ts`
- build exit 0 (`D:\Temp\opencode\r4-rebuild-r3shell2.log`), `PW_EXIT=0`, 4 passed (23.0s) → `D:\Temp\opencode\r4-r3shell-focused2.log`.
- First attempt (0a13730, before launcher fix): 3 passed / 1 failed — `getByRole('dialog', { name: 'Project launcher' })` not found → root cause: `DevWorkspaceHome` set `_launcherOpen` but never rendered `<ProjectLauncher>` → fixed (0e31097) → pass.
