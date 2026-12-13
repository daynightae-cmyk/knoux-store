# KNOUX Self-Healing Ledger

Operational ledger for the autonomous maintenance routine. Each run starts in a
fresh session, so this file is the continuity record. It is appended per run,
never rewritten, and it states what was measured rather than what was intended.

## Run 1 — 2026-12-10 (first run)

### Verified SHAs

| Ref | SHA | Note |
|---|---|---|
| local `main` | `4090bf5` | ahead of origin/main by 4 commits |
| `origin/main` | `df48ec9` | PR #188 merged |
| `feat/living-knoux-hero` (local + origin) | `e635e7b` | this run's verified commit, PR #189 head |

`main` and `origin/main` are **not** identical. `origin/main` is an ancestor of
`e635e7b`, so the integration is a fast-forward, but it has not been done: the
PR's browser checks have not passed yet (see below).

### Failures found

1. **Browser (desktop), (tablet), (mobile) failed on PR #189** — run `48454262970`.
   `e2e/build-workspace-reference.spec.ts` clicked `getByRole('link', { name:
   'Enter engineering workspace' })`, a link the living arrival hero no longer
   renders. The locator could never resolve, so two tests timed out on every
   viewport (60s each).
2. **`performance.spec.ts:363` failed on mobile only** — `/build` reported no
   LCP. The test read LCP after one fixed 1200ms settle; LCP is a buffered entry
   delivered on a later task and `/build` defers its first candidate, so the read
   raced the browser. On a slower mobile profile the race was lost.

### Root causes and fixes (all verified on this tree)

- **Workspace entry contract** — the entry is the hero's Build destination card
  inside `nav[aria-label="Build destinations"]`. The spec now clicks that and the
  `#workspace` URL assertion is unchanged.
- **LCP race in the test, not the page** — the test waits (bounded, 8s) for the
  buffered entry before reading. A page that never emits a candidate still fails;
  the wait cannot turn null into a pass.
- **`KnouxWordmark` rebuilt its sampled field on every ResizeObserver callback**
  during the opening seconds (shell settle, scrollbar toggle, status strip
  reflow), each a long task for a size about to change again. It now rebuilds
  only when the backing store would differ, coalesces bursts by 140ms, and never
  restarts the assembly.
- **`landing-v3.css` styled the entry only from `data-build-constellation`**,
  written after hydration, so workspace chrome painted first and then collapsed.
  `:has([data-scene="build-hero"])` reaches the same composition on the first
  frame.
- **Status strip** — a min-height floor and one line per fact so the pending and
  settled adapter states own the same box.
- **Provider catalog header** moved out of the registry rail for the non-embedded
  view.

### Verification actually run (exit codes)

| Gate | Command | Result |
|---|---|---|
| Lint | `npm run lint` | **0** — 0 errors, 1 pre-existing warning (`BuildBootSequence.tsx` exhaustive-deps) |
| Types | `npm run typecheck` | **0** |
| Build | `npm run build` | **0** |
| CSS | `npm run audit:css-integrity` | **0** — PASS, 68 documents, 26 byte-matched stylesheets, 15 route families |
| Unit | `npm test` | **0** — 1389 tests, 1389 pass, 0 fail, 0 skipped |
| E2E focused | `playwright test e2e/build-workspace-reference.spec.ts` (3 projects) | **0** — 12/12 passed |
| E2E focused | `playwright test e2e/performance.spec.ts` (desktop, mobile) | **0** — 6/6 passed, `/build` lcp 1228ms desktop / 732ms mobile |

The full E2E suite (~895 tests, ~37 min in CI) was **not** run locally; the two
failing files were run instead. The full suite runs in CI.

### Commits created

- `e635e7b` `fix(build): honest arrival composition, measured LCP and the
  visual-parity evidence set` — pushed to `origin/feat/living-knoux-hero`.

### Work recovered and reconciled

Working-tree work was uncommitted on the branch: the two e2e corrections, the
three source fixes above, `docs/visual-parity/` (route/reference matrix with
SHA-256 provenance, defect ledger, tokens, decisions), `qa/visual-parity/`
(capture and compare entrypoints plus two completed anonymous `/build/providers`
runs), and the V2 parity master prompt. All committed.

`/qa/build-parity/` (150+ one-off probe screenshots and scripts, no references)
is ignored in `.gitignore` and left on disk, not deleted.

### Branch reconciliation (evidence, not yet acted on)

Unique commits were compared by `git patch-id`, which identifies a commit whose
change is already present regardless of SHA:

| Commit | Patch-id | Status |
|---|---|---|
| `0c7449e` / `face91a` signature transition | `c824264` | **integrated** — `KNOUXSignatureTransition` is imported in `src/app/layout.tsx:13,77` on this tree |
| `563300e` / `e78db6e` rail seam | `cfcffb9` | **integrated** |
| `75a3061` reference-scale type | `df0d460` | **integrated** |
| `9bcd64f` / `7b8d1f5` Build sky | `5e474af` | **integrated** |
| `38eace7` / `e9d489c` release center contracts | `9fe6533` | **integrated** |
| `4dfa8da` wordpress focus + launch contracts | `3da5d29` | **integrated** — `backButton` ref and focus effect are in `WordPressStudio.tsx:138,199,283`; sentinel rail zone is in `visual-v3.css:76,84` |
| `e67c3d3` remove superseded Build projections | `8c73a36` | **integrated — correction (run 9):** measured `git rev-parse <ref>:<path>` for all 7 files it touches; 6 are **byte-identical** to `origin/main` (`knip.json`, `build-command-facts.ts` = 38 lines on main, `BuildCommandRails.tsx`, `verification-results.ts`, `tests/build-command-facts.test.mjs`, `tests/verification-results.test.mjs`). `WordPressStudio.tsx` differs only because main has **more** (the `backButton` focus effect from `4dfa8da`). The earlier "NOT integrated" line was a stale reading. |
| `bafc4ba` `recovery/software-universe-bafc4ba` | — | **NOT integrated** — commit message itself says "WIP … NOT READY" |

No branch was deleted this run. Every temporary branch named above is fully
contained in the verified commit except the two rows marked NOT integrated, and
deleting a branch that holds work is an owner decision.

### Remaining blockers

1. **PR #189 browser checks** — the new run `48496977351` was still in progress
   when this run ended. Integration into `main` waits on it. This is CI time, not
   an unfixed defect.
2. **`e67c3d3`** needs a decision: either cherry-pick it (it removes 331 lines of
   superseded Build projections and its tests) or record why it is abandoned.
   *(Resolved in run 9: nothing to cherry-pick — its content is already on main,
   byte-identical. See the correction in the table above.)*
3. **`recovery/software-universe-bafc4ba`** is self-declared WIP. It is preserved
   untouched and needs an owner decision on whether the Creative/Software Universe
   redesign is still wanted.
4. **Open dependabot PRs** #178, #181, #182, #183 — not touched; they need a
   green CI run and a merge decision.

### Next concrete action

When run `48496977351` finishes green, fast-forward `main` to the PR head (it is
an ancestor check, so no merge commit is needed) and push, then verify
`local main == origin/main`. If it is red, read the failing job and fix that
specific failure before anything else.

## Run 3 — 2026-12-10 (third run)

### Verified SHAs

| Ref | SHA | Note |
|---|---|---|
| `origin/main` | `8cf7fa3` | PR #189 (squash). Verification run `48504628215` **success**. |
| local `main` | `cdad541` | ahead 6 / behind 1 — squash divergence, not lost work |
| worktree `Base` at run start | `229eeb9` | `integration/main-reconciliation`, 23 files dirty and uncommitted |

### Failures found

1. **Run 2 left the tree uncommitted.** `Base` sat on
   `integration/main-reconciliation` at `229eeb9` with 23 staged-but-uncommitted
   files, and three working-tree-only edits in `src/components/build/providers/`.
   `HEAD` (`229eeb9`) was itself *older* code than `origin/main`: it predated PR
   #189's squash, so its tree lacked `:has([data-scene="build-hero"])`, the
   `KnouxWordmark` coalescing and the provider catalog header move.
2. **The run-2 recovery commit would have regressed `main`.** Two of the
   restored provider edits were genuine fixes the squash lost (`mode`/`onMode`
   dropped from `ProviderHero`, orbit pause moved into the hero toolbar with
   `position: static`); but the third — `{!embedded && !isConstellation ? toolbar
   : null}` — re-rendered the catalog toolbar while the header already rendered
   it, which is the duplicate `search` box the diff removed elsewhere. That is
   the **duplicate mode switch** run 2 flagged.

### Root causes and what was done

- Compared `HEAD`, the working tree and `origin/main` by **md5 per file** rather
  than trusting the checkout. `ProviderCenter.tsx` differed from both.
- `git checkout origin/main -- .` restored **all 20** paths PR #189 had dropped
  from the pre-squash tree (`docs/visual-parity/*`, `qa/visual-parity/*`, the two
  `references/task-prompts` parity prompts, `docs/ops/KNOUX_SELF_HEALING_LEDGER.md`,
  the five Build shell files and the four e2e specs). With that, the tree is
  `origin/main` plus exactly one path.
- The providers work is **not lost and not needed**: it is still on
  `origin/wip/providers-catalog-hero` (`05a57f0`). See the open item below — it
  needs a rebase before it can be merged, because its tree predates #189.

### Verification actually run (exit codes)

| Gate | Command | Result |
|---|---|---|
| Lint | `npm run lint` | **0** — 0 errors, 1 pre-existing warning (`BuildBootSequence.tsx`) |
| Types | `npm run typecheck` | **0** |
| Build | `npm run build` | **0** |
| CSS | `npm run audit:css-integrity` | **0** — PASS, 68 documents, 26 stylesheets, 15 route families |
| Unit | `npm test` | **0** — 1389 tests, 1389 pass, 0 fail, 0 skipped |
| E2E | `playwright test e2e/build-platform-reference.spec.ts` (desktop, tablet) | **0** — 16/16 passed |
| E2E | `playwright test e2e/build-hub.spec.ts` (desktop) | **0** — 4/4 passed |

The e2e runs reused the `next start -p 3311` server the build/audit left
listening (PID 6464, started 14:14). It was **not** stopped.

### Unattributed edit — preserved, not committed

`src/components/build/dev/BuildCommandRails.module.css` gained a mobile
`overflow: clip` + shrinkable status-bar grid tracks at **14:09:55**, while this
run was reading git state and before it wrote anything (its first write was
`git checkout origin/main -- .`). It is not from any branch, stash or worktree,
so it is a concurrent edit by another agent or the owner.

It was left **in the working tree, uncommitted, and is not part of this run's
commit**. It is real work and it is unverified as a unit: the e2e file that
covers `[data-build-status-bar]` at 390px and 1280–1440px passed 16/16 with it
present, which is evidence it does not break the mobile status strip.

### Commits created

- one docs commit on `fix/statusbar-scroll-region-main` carrying this ledger
  entry, and the provider-catalog row below.

### Remaining blockers

1. **Local `main` vs `origin/main`.** `main` = `cdad541`, `origin/main` =
   `8cf7fa3`. The difference is squash-vs-unsquashed history only. Reconciling
   it needs `main` to be pointed at `8cf7fa3`, which discards 6 local commits
   whose *changes* are all already in `origin/main`. That is an owner decision;
   no `reset --hard` was run.
2. **`wip/providers-catalog-hero`** holds the only unique product work left
   (`05a57f0` catalog surface, `0adca62` harness). It needs a rebase onto
   `8cf7fa3` and a green run before a PR.
3. **`integration/dependency-closure`** (28 ahead) carries
   `requirements-signal.txt` Polars/PyMuPDF pins that `fix/e2e-transport-binding-and-closure`
   and the Dependabot pip PRs depend on. Stranded, not abandoned.
4. **`recovery/software-universe-bafc4ba`** — self-declared WIP. Untouched.
5. **Open Dependabot PRs** #178, #181, #182, #183 — untouched.

### Next concrete action

Rebase `wip/providers-catalog-hero` onto `origin/main` and open its PR; ask the
owner whether local `main` may be moved to `8cf7fa3`.

---

## Run 6 — 2026-12-10 (sixth run)

### Verified SHAs

| Ref | SHA | Note |
|---|---|---|
| `origin/main` | `95873ee` | unchanged this run |
| local `main` | `cdad541` | untouched, still squash-diverged (owner decision) |
| `feat/build-living-k-parity` (this run's head) | `1f9767e` | PR #194 |
| parent of the above | `8c4bbdd` | catalog surface, verified in run 5 |

### Failures found

1. **Run 5's two typecheck errors are gone — cause identified.** The untracked
   `src/components/build/dev/SignatureBoot.tsx` now compiles: it reads
   `state.terminal.sessions.length`, and `git`, `adapter`, `projectRef` and
   `terminal` all exist on `BuildWorkspaceState`. Nothing references the file
   yet (it is a self-declared "not wired to a route"), so it is stranded work,
   not a defect. `npm run typecheck` exits 0 with it present.
2. **Run 5's unfinished repair is complete in the tree** — no `measuring` or
   `state.session` reference remains. No further edit was needed.
3. **`next-env.d.ts` was rewritten by the parity tooling** to point at
   `.next-parity/types/...`; `tsconfig.json` keeps `.next-parity/**` includes.
   `npm run build` rewrites `next-env.d.ts` back to `.next/types/...`, so the
   file is generated, not source. `tsconfig.json`'s two extra include lines are
   a local capture-tooling accommodation and were **not** committed.

### Recovered unique work — MERGED INTO MAIN: NOT YET

`wip/providers-catalog-hero` (PR #191) carried exactly three things `main` did
not have: the catalog surface (`8c4bbdd`, verified run 5), `tests/server.mjs`,
and the `BuildBootSequence` `replay` ref. #191 itself rewrites the pre-#189 hero
and cannot be merged. The two missing pieces were taken from that branch onto
`8c4bbdd` and committed as `1f9767e`:

- `tests/server.mjs` — a child's output goes to a temp log so an exit quotes
  what `next start` printed; a busy port is waited out instead of failing every
  test in the file.
- `BuildBootSequence.tsx` — `replay` read through a ref, keeping the effect
  mount-keyed. This is the same behaviour run 2's note described; the branch's
  version is now on this PR.

### Tests on `1f9767e`

| Command | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm run lint` | 0 errors, 1 known `BuildBootSequence` warning |
| `npm test` | **1389/1389 pass**, 0 fail (58.9s) |
| `npm run build` | exit 0 |
| `npm run audit:css-integrity` | PASS — 68 documents, 26 stylesheets, 15 route families |

### GitHub

- **PR #194 opened** (`feat/build-living-k-parity` → `main`), two commits.
- Checks at end of run: SonarCloud, Gitar, both Vercel deployments **pass**;
  Lint/types/build/tests, CodeQL, Browser (desktop/tablet/mobile) and the V4
  exact-build visual matrix still **pending**. `mergeStateStatus: BLOCKED`
  because those are not green yet — not a policy block.

### Remaining blockers (unchanged, owner decisions)

1. Local `main` (`cdad541`) vs `origin/main` (`95873ee`) — squash divergence.
2. PR #187 — close (merging it would regress the rail seam).
3. PR #191 — close once #194 lands; it is now fully superseded.
4. Untracked `SignatureBoot.tsx` + `signature-boot.module.css` — finish and wire
   it, or drop it. Do not delete without the owner's word.
5. `docs/visual-parity/BUILD_VISUAL_AUDIT_AND_AGENT_PROMPT.md` — untracked.
6. `qa/visual-parity/8c4bbdd…/` — 153 untracked capture files from run 5's
   before-baseline probes; `qa/build-parity/` scratch; both listed, not deleted.
7. `recovery/software-universe-bafc4ba` (WIP) and Dependabot #178/#181/#182/#183.

### Next concrete action

Read PR #194's browser and visual-matrix checks when they finish; if green,
squash-merge, verify `origin/main` moved and its tree carries the catalog, then
close #191 and delete `feat/build-living-k-parity`, `recover/catalog-on-main` and
`wip/providers-catalog-hero`.

## Run 4 — 2026-12-10 (fourth run)

### Verified SHAs

| Ref | SHA | Note |
|---|---|---|
| `origin/main` (start of run) | `8cf7fa3` | PR #189 merged |
| `origin/main` (end of run) | `95873ee` | PR #190 merged this run (squash) |
| local `main` | `cdad541` | **not** identical to `origin/main` — see blocker 1 |
| `main` tree | `3480e05` | differs from `origin/main` tree `ae2932c` in 35 paths |

### Failures found

1. **PR #190's CI run `48524778990` was still in progress at the end of run 3.**
   It finished **green on every job** this run: Lint/types/build/tests/coverage/audit,
   Browser (desktop), Browser (tablet), Browser (mobile), V4 exact-build visual
   matrix, CodeQL. `mergeStateStatus` was `BLOCKED` with no failing check.
2. **PR #187 (`fix/rail-seam-overflow`) is BEHIND and its browser jobs are red**
   (`Browser (tablet)`, `Browser (mobile)` failed on run `48201946163`, 2026-12-09).
   Its change is a **single CSS value**: `.dev-cinematic .dev-sidebar::before`
   `inset-inline-end: -1px` → `0`.
3. **`wip/providers-catalog-hero` (PR #191, draft) is `CONFLICTING`.** It was
   branched from `df48ec9`, and PR #189's squash reimplemented the same living
   hero from a different base. The branch's diff against `origin/main` is
   39 files / +10625 −1188 — a rewrite of the hero, not a delta.

### What was repaired

- **PR #190 merged into main — MERGED INTO MAIN — VERIFIED.** The mobile
  status-strip fix (`overflow: clip` + shrinkable grid tracks) plus the
  `qa/statusbar-a11y/` measurement and the run-3 ledger. `origin/main` is now
  `95873ee`; the merge commit's tree is `ae2932c`.
- **Failure 2 is already fixed in `origin/main`, and PR #187 is a regression.**
  `origin/main:src/components/build/dev/build-signature.css:41` already reads
  `inset-inline-end: 0`; the PR would put back the `-1px` that let the seam sit
  outside its own box. It was landed through PR #188 and its browser jobs are
  green on `main`. **It must be closed, not merged.** Not closed this run: that
  is an owner action (see blocker 2).

### Verification actually run on the merged tree (exit codes)

The run started on `fix/statusbar-scroll-region-main` at `f02bff1`, whose tree is
`origin/main` + this PR's five paths, i.e. the tree that is now `origin/main`.

| Gate | Command | Result |
|---|---|---|
| Lint | `npm run lint` | **0** — 0 errors, 1 pre-existing warning (`BuildBootSequence.tsx` exhaustive-deps) |
| Types | `npm run typecheck` | **0** |
| Unit + integration | `npm test` | **0** — 1389 tests, 1389 pass, 0 fail |
| Production build | `npm run build` | **0** |
| Stylesheet integrity | `npm run audit:css-integrity` | **0** — 68 documents, 26 byte-matched stylesheets, 15 route families, head `f02bff1` |
| Mobile a11y | `playwright test e2e/accessibility.spec.ts --project=mobile` | **0** — 45/45 |
| Mobile Build reference | `playwright test e2e/build-platform-reference.spec.ts e2e/build-cinematic.spec.ts --project=mobile` | **0** — 20/20 on the second run |

One **flaky** result, recorded rather than hidden:
`build-platform-reference.spec.ts:42 "shows honest NOT MEASURED state"` failed
once inside the 20-test run and passed on an immediate isolated re-run and on the
full 20-test re-run. It reads `[data-card-detail]` from eight provider doors, so
the suspect is a fetch settling between the count and the text read. No source
change was made on one observation; if it fails again it is a real fix in that
spec (wait on the settled state, not on a fixed read).

### Work recovered and reconciled

- **`origin/integration/dependency-closure` holds no unique work.** Every file it
  differs from `main` in is either byte-identical on `main`
  (`gateway/pyproject.toml`, `gateway/requirements.lock`, `gateway/uv.lock`,
  `requirements-signal.txt`, both `package-lock.json`, `bridge/package.json`,
  `package.json`, `src/lib/build/generated-project-executor.ts`,
  `qa/production-smoke.mjs`) or is a **regression** on `main`'s version
  (`next.config.mjs` drops `127.0.0.1`/`localhost` from `allowedDevOrigins`;
  `package.json` downgrades `@vercel/connect`, `@electric-sql/pglite`,
  `@types/react`). Its Polars/PyMuPDF pins are already in `main`'s
  `requirements-signal.txt`. Run 3's blocker 3 is therefore **cleared**: nothing
  needs merging from it.
- **`origin/fix/e2e-transport-binding-and-closure` holds no unique work either.**
  Its `playwright.config.ts` literal-IPv4 fix, `.github/workflows/ci.yml` Signal
  dependency gate, `scripts/signal/dependency_probe.py` and the `qa/overflow/*`
  evidence are all **byte-identical on `main`**. Its `package.json` and
  `.gitignore` differences are older states.
- **`origin/integration/knoux-store-unique-work-recovery` holds no unique work.**
  Its `BuildWorkspaceHeader.tsx` and `DevWorkspaceShell.tsx` refactors are
  byte-identical on `main`.
- **`origin/docs/closure-*`** differ only in the closure report, which `main`
  carries in a **later** state (it cites #163–#171; the branches stop at #164).
  Nothing to integrate.
- **`origin/recovery/software-universe-bafc4ba`** is self-declared
  `NOT READY`. Untouched, as before.
- **`fix/rail-seam-overflow` (`563300e`) is `ee5b3d6`'s original fix**, landed via
  #188. Nothing unique.

### Preserved, not deleted

- `qa/build-parity/` (177.8 MB, 27 untracked paths: 26 scratch probe/capture
  scripts and two screenshot directories `77d22b5/`, `ee5b3d6/`) is still
  **untracked on disk and ignored by no rule**. Run 3 flagged it as scratch.
  Deleting 177 MB of another agent's evidence is not this routine's call, so it
  is listed for the owner rather than removed. It is not product source.
- Two stashes (`stash@{0}`, `stash@{1}`) on `wip/providers-catalog-hero`,
  authored by an unknown run. Left intact.

### Commits created

- `95873ee` — the squash merge of PR #190 (via the approved PR mechanism).
- this ledger commit on `docs/ops-ledger-run4`, off `95873ee`.

### Remaining blockers

1. **BLOCKED — OWNER ACTION REQUIRED: local `main` vs `origin/main`.**
   `main` = `cdad541`, tree `3480e05`; `origin/main` = `95873ee`, tree
   `ae2932c`; 35 paths differ. `main` carries a real merge commit `4090bf5`
   ("merge: living KNOUX arrival hero", parents `df48ec9` + `5000dd8`) and the
   pre-squash copies of #188/#189; `origin/main` carries their squashed versions
   plus 22 files `main` does not have (`docs/visual-parity/`, `qa/visual-parity/`,
   the two parity prompts). Pointing `main` at `origin/main` discards commits
   whose *changes* are already upstream, which is the owner's call and no
   `reset --hard` was run. This run moved the checkout to a recovery branch
   `recovery/local-main-tree` at `cdad541` (identical tree, nothing lost) so the
   worktree is no longer sitting on a branch named `main` that lies about where
   `main` is.
2. **BLOCKED — OWNER ACTION REQUIRED: close PR #187.** Merging it would put back
   the rail-seam regression that `main` already fixed.
3. **`wip/providers-catalog-hero` / PR #191 — UNIQUE WORK, NOT YET INTEGRATED.**
   A conflicting rewrite of the hero that #189 superseded. It needs a
   decision (rebase the catalog-only part, or close), not an automatic merge.

### Next concrete action

Ask the owner for (a) the local-`main` decision and (b) the close of PR #187;
then extract the catalog-only change from `wip/providers-catalog-hero` as a small
PR on top of `95873ee`.

---

## Run 7 — 2026-12-10 (seventh run)

### Verified SHAs at start

| Ref | SHA | Note |
|---|---|---|
| `origin/main` (start) | `95873ee` | run 6's #194 still open, CI green |
| local `main` | `cdad541` | untouched — still the owner's squash-divergence decision |
| `feat/build-living-k-parity` (start) | `87c5e0e` | PR #194 |

### Failures found and repaired

1. **PR #193 (`docs/ops-ledger-run4`) was green but unmerged — MERGED INTO MAIN
   — VERIFIED.** Squash-merged as `ee0caf5`; `origin/main` moved `95873ee` →
   `ee0caf5`. Its branch `docs/ops-ledger-run4` is deleted on the remote.
2. **PR #194 became `CONFLICTING` the moment #193 landed.** Both edited
   `docs/ops/KNOUX_SELF_HEALING_LEDGER.md`, and run 6 had appended its section
   in the middle of the file rather than at the end. **FIXED:** `origin/main`
   was merged into the branch (`9d14c2a`); the conflict was resolved by keeping
   run 4's section whole and re-seating run 6's section above it with its own
   heading and SHA table. No product file was touched by the resolution.
3. **The two untracked parity documents were stranded work.** They define the
   live Build reference-parity mission and survived only in the working tree.
   **Committed** (`85957db`) on the branch, after checking nothing references
   them at runtime.
4. **`npm run lint` exit 0** (no problems), **`npm run typecheck` exit 0**,
   **`npm test` 1389/1389 pass, 0 fail** on the merged branch (`9d14c2a`).
5. **`npm run build` could not run — BLOCKED, not a code failure.** `.next/lock`
   is held by **another agent's live run**: `npx playwright test
   e2e/build-living-signature.spec.ts e2e/build-visual-power.spec.ts …` (pid
   15628 / 21384) with `next start -p 3311` and `next start -p 4469` under it,
   all started 18:10–18:11 while this run was working. Nothing was killed and
   nothing was restarted. `.next` is therefore shared and the production build
   is **not** verified locally this run; CI's "Lint, types, build, tests,
   coverage, audit" job builds it independently.

### GitHub

- PR #194 head is now `85957db`; CI run `48564600538` is queued, and **auto-merge
  (squash) is armed**, so it merges itself once the seven required checks pass.
  Branch protection is the repo ruleset `protect-main` (linear history, strict
  required checks, 0 required approvals) — never bypassed.

### Preserved, not deleted

- `qa/visual-parity/<sha>/` — 460 untracked capture files, 138.2 MB, produced by
  the **tracked** `qa/visual-parity/capture.mjs` harness, which writes exactly
  this path. Evidence, not scratch. Left on disk.
- `qa/build-parity/` (~178 MB, gitignored), the two worktrees, the stashes, the
  Dependabot PRs and the stranded branches from run 4's inventory: unchanged.

### Remaining blockers (all owner decisions, unchanged)

1. Local `main` (`cdad541`) vs `origin/main` — squash divergence; needs the
   owner's yes to move `main`.
2. PR #187 — close it; merging would regress the rail seam.
3. PR #191 — superseded by #194; close after #194 lands.
4. Untracked `SignatureBoot.tsx` / `signature-boot.module.css` (a self-declared
   unwired boot page) and `KnouxLivingSignature` — another agent is actively
   editing these (17:40–18:02 timestamps). Not committed, not deleted.
5. `recovery/software-universe-bafc4ba` (WIP), `integration/knoux-main-linear`
   worktree (3 modified Store files), Dependabot #178/#181/#182/#183.

### Next concrete action

When CI run `48564600538` finishes, confirm auto-merge put the catalog on
`origin/main`, verify its tree carries `providers.module.css`, then close #191
and delete `feat/build-living-k-parity`, `recover/catalog-on-main` and
`wip/providers-catalog-hero`. Ask the owner for the `main` decision in parallel.

---

## Run 8 — 2026-12-10 (19:03)

### Verified SHAs

| Ref | SHA | Note |
|---|---|---|
| `origin/main` | `62be437` | PR #194 merged at 14:48Z — the provider catalog is on main |
| local `main` | `cdad541` | untouched, owner decision (unchanged since run 7) |
| working tree | `cb166b7` | the merged branch, plus another agent's live edits |

### Closed from run 7's next-action list

1. **PR #194 — MERGED INTO MAIN — VERIFIED.** `gh pr view 194` reports
   `state=MERGED`, merge commit `62be437`. `git fetch` confirms `origin/main`
   moved `ee0caf5` → `62be437`. The catalog landed:
   `git diff --stat origin/main...origin/feat/build-living-k-parity` is now empty
   of product files, and `src/components/build/providers/providers.module.css`
   is on main.
2. **CI on main — VERIFIED.** Push run `48572308096` and dynamic run
   `48572307769` for `62be437` are `in_progress`; the equivalent PR run
   `48564859315` on the same head completed `success`. No failing check on main
   was found.
3. **The two untracked `qa/visual-parity/<sha>/` evidence directories are not
   stranded work.** Both carry a `run.json` with the harness's own schema
   (`schemaVersion 1`, `source.head` equal to the directory name, build id, owned
   server pid) — they are reproducible evidence written by the tracked
   `qa/visual-parity/capture.mjs`. The directory named for `8c4bbdd` is the
   `recover/catalog-on-main` baseline; `87c5e0e` is a pre-implementation check.
   Neither is a deliverable. Left on disk, unchanged.

### Branch inventory — every branch re-checked against `origin/main`

`git rev-list --count origin/main..<ref>` and a full `git diff --stat` per
branch. No branch holds product work that is missing from main:

| Branch | Ahead | Verdict |
|---|---|---|
| `feat/build-living-k-parity` | 6 | **no unique work** — squash-merged as #194; the 6 are the pre-squash originals |
| `wip/providers-catalog-hero` (#191) | 15 | **no unique work** — `git diff` against the parity branch is docs only (superseded ledger copies). Close. |
| `fix/rail-seam-overflow` (#187) | 1 | **no unique work** — its one-line fix (`inset-inline-end: 0`) is already on main, `build-signature.css` line 41 |
| `fix/build-visual-parity` | 3 | **no unique work** — every product diff is a deletion of what main has since gained |
| `integration/knoux-main` | 6 | **no unique work** — same: product diffs are deletions |
| `integration/main-reconciliation` | 5 | **no unique work** — superseded by #189/#194 |
| `integration/knoux-main-linear` | 7 | **no unique work** — see below |
| `recovery/local-main-tree` | 6 | **no unique work** — `cdad541`'s history |
| `recovery/software-universe-bafc4ba` | 1 | WIP by the owner's own label — not integrated, not touched |
| `feat/living-knoux-hero` | 10 | **no unique work** — squash-merged as #189 |
| `feat/knoux-signature-transition-performance` | 2 | **no unique work** — `0c7449e` landed in #188 |
| 19 `docs/closure-*` + `integration/dependency-closure` + `fix/e2e-transport-binding-and-closure` + `integration/knoux-store-unique-work-recovery` | 1–28 | proven to hold no unique work in runs 4–6 — not re-investigated |
| 10 `dependabot/*` | 1–2 | bot branches, one open PR each (#178/#181/#182/#183) — owner decision |

**How `integration/knoux-main-linear` was proven.** Its commit `9bcd64f`
("deepen the Build landing sky — hot limb crest, twin star clusters, pointer
light") is not reachable from main, but its content is: main's `HeroBuild.tsx`
renders `.limb` and `build-hero.module.css` carries the star-cluster layers.
Only two commits in that branch touch the hero files (`75a3061`, `9bcd64f`), and
the branch's entire product diff against main is *deletions* of the signature
transition, the providers catalog, `KnouxWordmark` and 1 200 lines of
`build-hero.module.css`. Its `.gitignore` diff would remove main's `/qa/build-parity/`
rule. It is an older projection of the same work, not a source of it.

### Working tree — another agent's work, not stranded by this routine

`git status` shows 14 modified files and 6 untracked source files. Under the
repository's `core.autocrlf=true` they read as whole-file rewrites, so the diff
was re-read with `-c core.autocrlf=false`; the real changes are substantive and
belong to the **living signature** feature another agent is building right now
(`KnouxLivingSignature.tsx`, `SignatureBoot.tsx`, their two CSS modules,
`e2e/build-living-signature.spec.ts`, and a `RuntimeHero` rewrite that imports
`KnouxLivingSignature`, plus `.next-parity` added to `tsconfig.json`).
`SignatureBoot.tsx` and `knoux-living-signature.module.css` are already imported
by that tree, so the work has moved on since run 7's note. It is **not
committed, not reverted and not deleted** by this run: it is live, unverified
and owned by an active agent.

One file in that set is not the agent's: `src/components/build/dev/build-signature.css`
carries main's rail-seam fix *and* their veil/boot edits — the two are mixed in
one file, so nothing can be separated safely.

### Tests

Not re-run this run: the working tree is mid-edit by another agent, so a gate
result would describe their half-finished feature, not main. **CI on `62be437`
is the authority and is green on the PR head that produced it.** The last local
run (run 7, on `9d14c2a`): lint 0, typecheck 0, `npm test` 1389/1389.

### Not done, deliberately

No branch was deleted, no PR was closed, no file was reverted, no process was
stopped. Deleting the branches above and closing #187/#191 is an owner call —
this run only proved they are safe to delete, it did not delete them.

### Remaining blockers (owner decisions)

1. Local `main` (`cdad541`) vs `origin/main` (`62be437`) — needs the owner's yes.
2. PR #187 and #191 — proven safe to close.
3. The 9 fully-integrated branches in the table above — proven safe to delete.
4. The living-signature working tree — the other agent's; it must be committed by
   them, or it will be the next run's stranded work.
5. `recovery/software-universe-bafc4ba`, Dependabot #178/#181/#182/#183.

### Next concrete action

When the living-signature agent finishes, gate their tree (lint, typecheck,
test, build), open a PR, and merge it — that is the only outstanding unique work
in the repository.

---

## Run 9 — 2026-12-10 (19:06 Dubai / 15:06Z)

### Verified SHAs

| Ref | SHA | Note |
|---|---|---|
| `origin/main` | `62be43781bfd758559d780b172b40ffc172f8817` | PR #194 squash-merge, 14:48Z |
| local `main` | `cdad541113ae81d2e496b0f65cb80ca1e2a7404c` | untouched — owner decision, unchanged since run 7 |
| `feat/build-living-k-parity` | `cb166b7` = `origin/feat/build-living-k-parity` | ahead of main by 6 (pre-squash originals) |
| working tree HEAD after this run | `8b2de51` | run-8 ledger commit + this section |

`git fetch origin --prune` ran clean. `origin/main` did **not** move during run 9.

### CI

- **PR #194 run `48564859315` on `cb166b7` — SUCCESS, every check.** Browser
  desktop 36m12s, mobile 35m48s, tablet 18m46s, Lint/types/build/tests 3m11s,
  CodeQL 1m47s, V4 matrix 7m49s, SonarCloud pass, both Vercel deployments pass.
  Run `48564600538` (`85957db`) was cancelled *because* `cb166b7` superseded it —
  a superseded SHA, not a failure.
- **Main verification run `48572308096` on `62be437` — in progress at run end.**
  Lint/types/build/tests, CodeQL and the V4 matrix passed; **Browser (tablet)
  passed; Browser (desktop) and Browser (mobile) still running.** Main is not
  yet fully green on its own SHA. This is CI time, not a defect. Check it first
  next run.

### Correction — `e67c3d3` is INTEGRATED, not pending

The run-1 ledger entry (line 99, repeated by every run since) claimed
`e67c3d3` was "NOT integrated — `build-command-facts.ts` is still the 144-line
version". That is false on today's main. Measured with
`git rev-parse <ref>:<path>` across `origin/main` and `e67c3d3`:

| File | Verdict |
|---|---|
| `knip.json` | byte-identical |
| `src/components/build/dev/build-command-facts.ts` | byte-identical — **38 lines on main**, not 144 |
| `src/components/build/dev/BuildCommandRails.tsx` | byte-identical |
| `src/components/build/dev/verification-results.ts` | byte-identical |
| `tests/build-command-facts.test.mjs` | byte-identical |
| `tests/verification-results.test.mjs` | byte-identical |
| `src/components/wordpress/WordPressStudio.tsx` | main has **more** (the `backButton` focus effect from `4dfa8da`) |

Nothing to cherry-pick and nothing to abandon: the projection removal already
landed. Both stale lines in this ledger are corrected above.

### Unique work — `feat/knoux-signature-transition-performance` (`0c7449e`)

Re-measured after run 8 called it "no unique work". Only three files differ from
main, and in each one **main is ahead**:

| File | Direction |
|---|---|
| `src/components/navigation/KNOUXParticleWordmark.tsx` | main adds 7 lines: the reduced-motion-safe `motionPhase = 'dissolution'` effect that keeps the semantic phase honest when the paint loop is throttled |
| `src/components/wordpress/WordPressStudio.tsx` | main adds the `backButton` focus effect and imports `STUDIO_JOURNEY_COUNT`/`StudioJourney` from `WordPressJourneys` directly |
| `e2e/signature-transition.spec.ts` | main's version is the stricter one — it polls the real aborted request, asserts the URL and a visible `h1`; the branch asserts `aborted` synchronously and only checks `body` is visible |

Verdict unchanged and now evidenced: **no unique work.** Do not cherry-pick it —
doing so would regress the wordmark phase contract and weaken the e2e.

### Working tree — live, owned by another agent

`git status` = 14 modified + 6 untracked source/evidence files, unchanged in
membership since run 8 (re-hashed this run):

| File | blob |
|---|---|
| `src/components/build/dev/KnouxLivingSignature.tsx` | `2fbdd33` |
| `src/components/build/dev/SignatureBoot.tsx` | `6035dc7` |
| `src/components/build/dev/knoux-living-signature.module.css` | `897e5c3` |
| `src/components/build/dev/signature-boot.module.css` | `081c178` |
| `e2e/build-living-signature.spec.ts` | `a871ceb` |
| `BuildCommandRails.module.css` (modified) | `ccd59f9` |
| `SiteHeader.tsx` (modified) | `30952e5` |

Notes: `SiteHeader` now returns `null` on `/build*`; `KnouxLivingSignature` is
imported by `BuildBootSequence`, `BuildRouteTransition`, `EngineeringConsole`,
`HeroBuild` and `RuntimeHero`; **`SignatureBoot.tsx` is imported by nothing**
(still unwired, its own header says so). The 2 untracked `qa/visual-parity/<sha>/`
directories (19.6 MB + 113.1 MB) are reproducible harness evidence, not
deliverables. Nothing in this set was committed, reverted or deleted by run 9.

### Validation — run on the current working tree, this run

| Command | Result |
|---|---|
| `npm run lint` | exit 0, 0 errors |
| `npm run typecheck` | exit 0, no diagnostics |
| `npm run build` | exit 0, full route table emitted |
| `npm test` | **1389 tests, 1389 pass, 0 fail** (92.4 s) |
| `npm run audit:css-integrity` | **PASS** — 68 documents, 27 byte-matched stylesheets, 15 route families, head `8b2de519`, owned PID 18060 on port 4469 |

This is the first run in which the integrity audit passes *without*
`NEXT_DIST_DIR=.next-parity`: `Base/.next` now has a real `BUILD_ID` from the
production build above, so the run-8 workaround is no longer needed. No stale
`.next/lock` this run. No process was stopped or restarted.

Caveat, stated plainly: this gate covers **main's code plus the other agent's
uncommitted edits**. It proves their tree is not broken; it does not prove their
feature, which has no CI run and no PR yet.

### Not done, deliberately

No branch deleted, no PR closed, no file reverted, no process stopped, no
history rewritten. Local `main` untouched.

### Remaining blockers (owner decisions, unchanged)

1. Local `main` `cdad541` vs `origin/main` `62be437` — 6 unique / 4 behind; not
   fast-forwardable. Needs `git branch backup/local-main-cdad541 && git reset --hard origin/main` **with the owner's yes**.
2. PR #187 and #191 — proven to hold no unique work; safe to close.
3. The fully-integrated branches from the run-8 table — proven safe to delete.
4. The living-signature working tree — must be committed and PR'd by its own
   agent, or it becomes the next run's stranded work.
5. `recovery/software-universe-bafc4ba` (WIP), Dependabot #178/#181/#182/#183
   (all BEHIND, need a branch update + CI before merge).

### Next concrete action

Confirm run `48572308096` finished green on `62be437` (desktop + mobile were the
last two jobs), then gate the living-signature tree the moment its agent commits
it: lint, typecheck, build, test, the new `e2e/build-living-signature.spec.ts`,
then PR and merge.

## Run 10 - 2026-12-13 (PR #207 Free AI Universe completion)

Scope: finish PR #207 on `feat/free-ai-universe-isolated` from the isolated
worktree. No work was performed in `Base`, `market-agents-integration`,
`Providers-QA` or any other worktree; no process was stopped, no branch or
worktree deleted, no history rewritten.

### Verified refs

| Ref | SHA | Note |
|---|---|---|
| `origin/main` | `6d569a5` | #205 squash-merged 2026-12-13T00:43:12Z |
| PR #207 base merge | `af103dd` | merge of `6d569a5`; parents `860f219` + `6d569a5` |
| PR #207 code head | `57288f0` | 11 commits: 5 authored, 1 merge, 4 remediation, 1 reference asset commit |
| local `main` | not checked out | `Base` is checked out on `feat/engineering-golden-redesign`; not touched |

`git diff --stat origin/main...HEAD -- src/components/market-agents src/lib/market-agents`
is empty: Qwen Work's merged files are byte-identical to `origin/main`.

### Contribution map

| Commit | Message | State |
|---|---|---|
| `062acb8` | docs: prepare isolated free ai universe workspace | in PR |
| `c109846` | feat(free-ai-universe): integrated source-backed section (stages 0-8) | in PR |
| `0fb5980` | feat(free-ai-universe): overview hero, runtime panel, agent templates + handoff doc | in PR |
| `dc1a38d` | build: make npm run build pass in the shared-junction worktree | in PR |
| `860f219` | style(platform): deepen the One Platform scene | in PR |
| `af103dd` | Merge origin/main into feat/free-ai-universe-isolated | merge, both sides preserved |
| `a651723` | fix(free-ai-universe): clear CI, Sonar and map accessibility findings | in PR |
| `6b20705` | fix(free-ai-universe): resolve remaining Sonar findings | in PR |
| `a82330e` | refactor(free-ai-universe): give catalogue offers one honest default shape | in PR |
| `11c9201` | docs(free-ai-universe): commit the five owner-approved references | in PR |
| `57288f0` | fix(build): keep all 17 destinations inside a short sidebar | in PR |

### Findings closed this run

- SonarCloud PR #207: 44 open issues -> 0. Gate now **OK**: duplication 1.7%
  (limit 3%), 0 bugs, 0 vulnerabilities, 0 code smells, 100% hotspots reviewed.
  Nothing was waived: no rule disabled, no exclusion, no gate lowered.
- The remaining duplication failure (8.2%) was the catalogue's fifteen repeated
  null fields per offer. One `offer()` factory now owns that default shape; the
  refactor was proven value-identical by transpiling the pre/post modules and
  deep-comparing all 16 providers, 17 offers, geo facts and evidence records
  (`identical: true`, `diffs: []`).
- The five owner-approved references were present on disk but invisible to Git:
  the repository-wide `*.png` rule ignored them with no exception. All five were
  byte-verified against `REFERENCE_MANIFEST.json` (SHA-256 + byte counts) and
  committed with the same explicit exception the other approved reference sets
  use.
- `e2e/free-ai-universe-a11y.spec.ts` pins the map fix: no interactive
  descendant of an image role, zero axe `nested-interactive`, markers reachable
  through the real Tab order with a visible outline, and Enter/Space activation.
- **Sidebar fit regression found locally, not in CI:** with 17 destinations,
  `proof-lab-sidebar-fit` failed at 1440x720 (`scrollHeight 719 > clientHeight
  703`). The compact-height rhythm in `visual-v3.css` divided the available
  height by 16 rows. Dividing by 17 and tightening the compact padding to 1px
  brings the sidebar to `scrollHeight == clientHeight == 702`; the e2e then
  passes without hiding or shrinking any destination.

### Local verification (this worktree, exact commands)

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npx eslint .` | exit 0 |
| `node node_modules/knip/bin/knip.js` | exit 0, no output |
| `npm test` | **1424 tests, 1424 pass, 0 fail** |
| `node --import ./tests/isolate-network.mjs --test tests/free-ai-universe.test.mjs` | 16/16 pass |
| `npm run audit:css-integrity` | PASS |
| `node scripts/public-assets.mjs` | PASS, 92 files / 5.61 MB |
| `NEXT_DIST_DIR=.next-207 npm run build` | exit 0 |
| Playwright desktop a11y + accessibility + visual power | 61 passed |
| Playwright a11y spec on tablet + mobile | 4 passed |
| Playwright sidebar fit + visual power + map a11y (after the fix) | **12 passed** |

### CI evidence

| Run | Head | Result |
|---|---|---|
| `49075170303` | `a651723` | SonarCloud failed (duplication 8.2%); superseded |
| `49076533940` | `a82330e` | Lint/types/build/tests/coverage/audit PASS, V4 PASS, CodeQL PASS, SonarCloud PASS; Browser jobs cancelled by the next push |
| `49077583037` | `11c9201` | Lint/types/build/tests/coverage/audit PASS, V4 PASS, CodeQL PASS; superseded by the sidebar fix before Browser finished |
| final run | this entry's head | the seven required contexts re-run on the final SHA; results in PR #207 checks |

The earlier failure on `860f219` (run `49062289279`) was exactly three things:
the map's `nested-interactive`, the 16-destination count, and the short-sidebar
fit. All three are now covered by e2e assertions that pass locally.

### Blockers / next permitted action

- PR #207 is not merged. Stage 10 of the approved brief requires acceptance and
  a safe feature gate before rollout; merging would publish the destination to
  production immediately. Mark Ready and wait for the owner's merge decision.
- No production deployment was performed. Vercel preview deployments are created
  per commit; production SHA was not asserted.
- Local `main` cannot be fast-forwarded from this worktree without touching
  `Base`, which is checked out on another agent's branch. `origin/main` remains
  the canonical integration ref.
- Stage 9 (scheduled refresh) is not complete: the refresh route is manual and no
  deployed scheduler exists, so its gate ("deployed schedule really runs") is
  still open. Notification persistence and user scoping are implemented.
