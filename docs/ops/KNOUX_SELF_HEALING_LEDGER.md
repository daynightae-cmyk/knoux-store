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
