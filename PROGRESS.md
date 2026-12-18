# PROGRESS — KNOUX Store VISUAL_R4 recovery (owner binding order, 2026-12-18)

Format: `INSPECT → REPRODUCE → FIX → TEST → REVIEW DIFF → COMMIT → PUSH → CI → MERGE → VERIFY ORIGIN/MAIN`.

| # | Unit | State | Evidence |
|---|---|---|---|
| 0 | Preflight + state freeze (git, ports, PRs, rulesets, prod) | DONE — OBSERVED | `MERGE_STATE.md`; `D:\Temp\opencode\r4-state\*` |
| 1 | R3Shell (a) BuildAtmosphere mount | DONE + VERIFIED | `632062e`; tablet atmosphere t1 pass `r4-r3shell-focused2.log` |
| 2 | R3Shell (b) real `<BuildSound />` replaces dead `knoux:r3-sound` | DONE + VERIFIED | `0a13730`; tablet atmosphere t3 pass |
| 3 | R3Shell (c) `cueAtmosphere('wake')` on launcher + Getting Started; `data-cosmic-phase` on real stage `.r3-shell` | DONE + VERIFIED | `0a13730`; tablet atmosphere t2 pass |
| 4 | EdgeSmoke opaque base removed so sky is visible below smoke (D-37) | DONE (included in t1 pass; visual pixel check pending in G1/E2E) | `0a13730`; `visual-r3.css` |
| 5 | LivingMark mounted in R3Shell (test 7) | DONE + VERIFIED (tablet t7 pass); owner design question logged | `0a13730`; `OWNER_DECISION_REQUIRED.md` OD-1 |
| 6 | Real ProjectLauncher dialog on R3 `/build` (dead state fixed) + drawer close on launcher | DONE + VERIFIED | `0e31097`; `r4-r3shell-focused2.log` 4 passed |
| 7 | Lint full (working tree incl. R3Shell edits) | PASS EXIT 0 | `sh_28953…out` (`LINT_EXIT=0`); targeted eslint after launcher fix EXIT 0 |
| 8 | Production build with NEXT_DIST_DIR=.next-r4merge | PASS EXIT 0 | `D:\Temp\opencode\r4-rebuild-r3shell2.log` (BUILD_EXIT=0) |
| 9 | Unit tests after R3Shell changes | PASS 1438/1438 EXIT 0 (`NEXT_DIST_DIR=.next-r4merge`); plain `npm test` had 14 env failures (`.next` has no build; spawned `next start`) | `D:\Temp\opencode\r4-unit-after-r3shell-env.log` (+ first run log) |
| 10 | State docs (MERGE_STATE, SPEC_CHANGE_AUDIT, CI_FAILURES, OWNER_DECISION_REQUIRED, DEFERRED, …) + CHECKPOINT | DONE — committed `d34284c` | git log |
| 11 | Push candidate to PR #224 branch (fast-forward, no force) | NEXT | `git push origin main:refs/heads/r4/consolidate-visual-r3` |
| 12 | Required checks on exact candidate SHA (7) | PENDING CI | GitHub Actions Verification on PR #224 |
| 13 | Squash merge PR #224 → origin/main + verify remote SHA | PENDING | after 7 green |
| 14 | Reconcile PRs #223/#202/#219/#212/#213/#215 (unique work preserved) | PENDING | later |
| 15 | F1 audit-r3 clip detector → F2 G1 Hub+Studio → F3 → F4 → F5 → F6 → F7 → F8 | PENDING | next after merge |
