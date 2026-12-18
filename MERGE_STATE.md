# MERGE_STATE — KNOUX Store R4 recovery

Updated: 2026-12-18 (session recovery, owner binding order §22)
Repo: `K:\Knoux Projects\KNOuX Store\Base` (remote `https://github.com/daynightae-cmyk/knoux-store.git`)
Branch: local `main` (only coding checkout) → delivery via existing PR #224 branch `r4/consolidate-visual-r3` (squash merge only).

LOCAL_HEAD: 0a13730 (+ uncommitted: DevWorkspaceHome.tsx ProjectLauncher render, R3Shell openLauncher setNavOpen(false); next-env.d.ts = generated noise, excluded)
REMOTE_MAIN_SHA: 35aa1806705968bcd47edc9a90c9735aaa08ab7e (OBSERVED: `git ls-remote origin refs/heads/main` after fetch exit 0)
LOCAL_MAIN_SHA: 0a13730… on `main`
AHEAD: 28 tracked commits ahead of origin/main (before the pending commit) — OBSERVED `git rev-list --left-right --count origin/main...HEAD` = `0 28`
BEHIND: 0
UNCOMMITTED_FILES: see `git status` (2 source files pending commit; `next-env.d.ts` generated noise excluded on purpose)
UNIQUE_COMMITS: 28 (`origin/main..HEAD`) — all on local main, `673cbab` (PR #224 head) is an ancestor (exit 0)
PR_224_HEAD: 673cbab6c3de37834b00c643cabfe5e3260f88e5 — OPEN, mergeable=MERGEABLE, mergeStateStatus=BLOCKED
PREVIEW_COMMIT: no listener on 4323 (OBSERVED). Port 3312 = earlier probe server PID 24452 serving `.next-r4merge` (stale during rebuild). Port 3000 = YaRasoolAllah (protected, untouched); 3205 = YaRasoolAllah vite preview (untouched).
PRODUCTION_COMMIT: 35aa1806705968bcd47edc9a90c9735aaa08ab7e — `GET https://knoux-store.vercel.app/api/version` → 200 `{"commit":"35aa180…","branch":"main","buildTime":"2026-12-16T02:11:36.515Z"}` (OBSERVED; equals origin/main; pre-merge baseline)
CURRENT_BLOCKERS: (1) PR #224 required checks failing on 673cbab: Browser (desktop/tablet/mobile) — tablet 169 failed / desktop+mobile failed or cancelled on run 50123119891. (2) Local main fixes (28 commits) not yet pushed to PR branch. (3) R3Shell fix verification in progress (3/4 focused tests green; test 2 blocked on real dead launcher, fixed in tree pending rebuild/rerun).
NEXT_ACTION: rebuild `.next-r4merge` → run focused tablet tests (build-atmosphere 1/2/3 + build-cinematic t7) → commit → push candidate to PR #224 (fast-forward) → wait required checks on exact SHA → squash merge → verify origin/main → F1.

## Protection (OBSERVED via gh api, read-only)
- Ruleset `protect-main` id 25434973 (active): deletion, non_fast_forward, required_linear_history, pull_request (required_approving_review_count=0, dismiss_stale_reviews_on_push=true, require_code_owner_review=false, require_last_push_approval=false, required_review_thread_resolution=false), required_status_checks:
  1. `CodeQL static analysis`
  2. `Lint, types, build, tests, coverage, audit`
  3. `Browser (desktop)`
  4. `Browser (tablet)`
  5. `Browser (mobile)`
  6. `SonarCloud Code Analysis`
  7. `V4 exact-build visual matrix and server provenance`
- Ruleset `Copilot review for default branch` id 29405773 (active): copilot_code_review { review_on_push: false, review_draft_pull_requests: true } — PR #224 is not draft → no copilot gate.
- Repo merge methods: mergeCommitAllowed=false, rebaseMergeAllowed=false, squashMergeAllowed=true → SQUASH ONLY.
- Note: check named `CodeQL` (6s, fail on run 50123119891) is NOT in the required list; `CodeQL static analysis` passed.

## PR inventory (OBSERVED 2026-12-18 via gh pr view)
| PR | state | head | head SHA | notes |
|---|---|---|---|---|
| #224 | OPEN | r4/consolidate-visual-r3 | 673cbab6c3de37834b00c643cabfe5e3260f88e5 | main candidate; ancestor of local main |
| #223 | OPEN | deliver/visual-r2-20261216 | 5c8d7958a3716ed870baea6584b3e86aaaeafa01 | R2 WP-V1..V4 + Proof Lab + Build selectors |
| #202 | OPEN | feat/engineering-golden-redesign | 4d771915713382ac5ca1c4061bcc42bb77619217 | Engineering golden orbital |
| #219 | OPEN | dependabot/npm_and_yarn/dependencies-954343b987 | 288a8a9c5756ee8bbb63eef58ba5f675a665bbd9 | knip deps |
| #212 | OPEN | dependabot/github_actions/github/codeql-action/analyze-4.39.6 | f304e25699988a4f724172eefe415da75cf16589 | CodeQL analyze bump |
| #213 | OPEN | dependabot/github_actions/codeql-action/init-4.39.6 | eaf7c7fca8d488978b64360efe774820eca8e85c | CodeQL init bump |
| #215 | OPEN | dependabot/uv/gateway/dependencies-8706561494 | 0eabc9a1b61c3420efa4b4ea39bf476fb834e759 | FastMCP / gateway deps |

None of the 7 PRs is merged (mergedAt empty for all) — OBSERVED.

## Latest CI on PR #224 (run 50123119891, 673cbab, 2026-12-17T18:12Z)
- pass: CodeQL static analysis, Lint/types/build/tests/coverage/audit, Local bridge tests, V4 exact-build visual matrix, MCP gateway tests, SonarCloud Code Analysis, Vercel preview checks.
- fail: Browser (tablet) 169 failed (extracted to `D:\Temp\opencode\r4-state\ci-fail-50123119891.txt`; 140 non-accessibility), Browser (desktop) fail, Browser (mobile) fail.
- not required and failing: `CodeQL` (6s) — separate from `CodeQL static analysis`.
- earlier runs on the same branch: cancelled ×5, failed ×1 (different SHAs — HISTORICAL only).
