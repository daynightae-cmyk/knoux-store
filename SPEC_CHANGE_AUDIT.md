# SPEC_CHANGE_AUDIT — every test/config change since base `35aa180`

Base: `35aa1806705968bcd47edc9a90c9735aaa08ab7e` (origin/main). Range: `35aa180..HEAD` (local main, incl. 0e31097).
Command: `git diff 35aa180..HEAD -- e2e tests playwright.config.ts qa/visual-parity` (full e2e diff saved `D:\Temp\opencode\r4-state\e2e-diff-35aa180-HEAD.diff`).

Rule: no failure is hidden by weakening tests. Allowed: SELECTOR_ONLY where the real DOM moved, documented with the real element. Everything else is flagged honestly.

| File / hunk | Class | Detail / justification | Verdict |
|---|---|---|---|
| `playwright.config.ts` +21 | `CONFIG` | `storageState: ENGLISH_VISITOR_STORAGE` (real preference key `knoux.sentinel.language='en'`) so English-world specs run as an English visitor; language specs opt out. Timeouts/retries/workers/projects/`KNOUX_E2E_BROWSER_CHANNEL` unchanged. | Kept — owner D-33; no failure masked (spec assertions stay English-world; Arabic-first specs unchanged in scope). |
| `e2e/site-language.spec.ts` | `TEST_OUTDATED_BY_OWNER_DECISION` | Default documented language is now Arabic-first (`lang="ar" dir="rtl"`, SSR snapshot `'ar'`); stale value degrades to `'ar'`; skip link Arabic first. Opt-out storageState so default is exercised. | Kept — VISUAL_R3 Arabic-first product truth (not a failure mask). |
| `e2e/rtl-arabic-surfaces.spec.ts` | `TEST_OUTDATED_BY_OWNER_DECISION` | Same Arabic-first default; now asserts AR first then EN via real picker then AR again. | Kept. |
| `e2e/accessibility.spec.ts` skip-link | `ASSERTION_UPDATED_LANGUAGE` | `toContain('skip')` → `toMatch(/skip\|انتقل/)`; keeps "first stop" + `Enter → /#main-content`. | Kept — bilingual label; contract intact. |
| `e2e/routes.spec.ts` PREVIEW click | `SELECTOR_ONLY` | `.getByRole(button PREVIEW)` scoped to `#main-content` (strict-mode collision with shell switcher). Assertions unchanged. | Kept. |
| `e2e/build-workspace-reference.spec.ts` | `SELECTOR_ONLY` | "Workspace view" group → shell `navigation "Build surfaces"` (single tab source); "Preview workspace" region → `Project Preview` region on `#workspace`. | Kept — real R3 DOM. |
| `e2e/build-atmosphere.spec.ts` t2 | `SELECTOR_ONLY` | `/build` unchanged. `.dev-shell__stage` → `.r3-shell` (CosmicSky stage = canvas parentElement, CosmicSky.tsx:291); `.dev-nav-link[href="/build"]` → `.r3-nav-link[href="/build"]` (R3 nav). No assertion removed. | Kept (0a13730). |
| `e2e/build-atmosphere.spec.ts` t1/t3 | reverted retarget | `2a0d758` moved to `/build/apps`; REVERTED `a85e95d` → back on `/build`. | Fixed in product instead (BuildAtmosphere + BuildSound; 632062e/0a13730). |
| `e2e/build-cinematic.spec.ts` t7 | reverted retarget | `21b3c79` moved to `/build/apps`; REVERTED `9c93f01` → back on `/build`. | Fixed in product: LivingMark mounted in R3Shell (0a13730) → 4 passed. |
| `e2e/build-cinematic.spec.ts` t1 routes-fit | `SELECTOR_ONLY` | `.bo-head`/`.bo-head__strip`/"Workspace view" → `.r3-header` + nav `Build surfaces`; nav link class `.r3-nav-link` for `/build`. | Kept (fa79017/4b54b99). |
| `e2e/build-cinematic.spec.ts` t3 refused-access | `SELECTOR_ONLY` | `.dev-sidebar__facts` → `.r3-footer` "Access refused"; preview switch via `Build surfaces`; "NO ACTIVE RUNTIME" → "No runtime connected"; no live iframe. | Kept. |
| `e2e/build-cinematic.spec.ts` t4 drawer | `SELECTOR_ONLY` | dialog name `KNOuX DEV workspace` → `Workspace navigation`, `#dev-sidebar` → `#r3-sidebar`, `.r3-nav-link`. | Kept; product focus-trap added (9e0ad08) so the test passes on real behavior. |
| `e2e/build-cinematic.spec.ts` a11y | `SELECTOR_ONLY` | axe include `.dev-cinematic` → `.r3-shell`. | Kept. |
| `e2e/build-cinematic.spec.ts` t2 composer / t5 intent | PENDING | Not migrated yet in this pass (`.dev-intent-reading` extinct → rewrite vs R3 subtitle "Intent compiled" + composer draft; owner-verified product truth in D-35). | To fix in product-truth migration; not closed. |
| `tests/design-tokens.test.mjs` | `THRESHOLD_CHANGED` (design) | Token resolver follows `var(--alias)`/rgb; expected surfaces updated to the warm-rhythm tokens (`#0a0714`,`#100a20`,`#171030`…). | Kept — matches shipped tokens (84e6304 warm-rhythm). |
| `tests/generated-project.test.mjs` | `SELECTOR_ONLY` (source guard) | R3 mounts generated execution in `r3/BuildStudio.tsx`; `plan?.generatedProject`. | Kept. |
| `tests/opening-budget.test.mjs` | `SELECTOR_ONLY` (source guard) | Header/registry count assertions follow `R3Shell.tsx`; register null-check via `workspaceFacts`. | Kept. |
| `tests/atelier-lab.test.mjs` | `SELECTOR_ONLY` | `drawFrame(..., true, palette)` after palette arg migration. | Kept. |
| `tests/proof-lab.test.mjs` | `TEST_OUTDATED_BY_OWNER_DECISION` | Proof Lab becomes 14th (FAU 11 → connected 01–17); anonymous dashboard guard precedes engine read. | Kept — real product numbering (e636884). |
| `tests/site.test.mjs` | `TEST_OUTDATED_BY_OWNER_DECISION` | Arabic-first copy assertions + R3 `r3-menu` toggle accepted beside legacy. | Kept. |
| `tests/r3-zip-export.test.mjs` | NEW coverage | +147 lines ZIP integrity tests. | Kept. |
| `qa/visual-parity/*` | tooling+evidence | audit-r3/parity-r3/r4-platform-scan + results json. | Kept (measurement tooling; not a gate bypass). |

No `SKIP`, `FIXME`, `TIMEOUT`, `RETRY_CHANGED`, `WORKERS_CHANGED` or route-retarget changes remain in the diff. The two retarget commits (21b3c79, 2a0d758) were reverted; their reverts are in the history (no force-push).
