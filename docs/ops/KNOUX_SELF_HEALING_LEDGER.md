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
| `e67c3d3` remove superseded Build projections | `8c73a36` | **NOT integrated** — `build-command-facts.ts` is still the 144-line version, `knip.json` unchanged |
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
