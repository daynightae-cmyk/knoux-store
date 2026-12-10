# KNOUX Self-Healing Ledger — Run 2

Continuation of `KNOUX_SELF_HEALING_LEDGER.md` (run 1). Run 2 started on
`feat/living-knoux-hero` @ `738d3c8`, whose tree was identical to `origin/main`
@ `df48ec9` plus the PR #189 commits.

## Verified SHAs (as read this run, not assumed)

| Ref | SHA | Note |
|---|---|---|
| `origin/main` | `8cf7fa36ad5693b467b556c5ddb52ff4ac76dca3` | **PR #189 merged (squash).** Run `48497257918` green on every job. |
| `feat/living-knoux-hero` | `738d3c88aa51f94372f79987e8d30c89a3c6d8fd` | merged; `git diff 8cf7fa3 738d3c8` is empty, so the merged tree is the verified tree |
| local `main` | `4090bf587049cd73e4a7f44c2516115bd6b4aa52` | **NOT equal to `origin/main`, and not fast-forwardable** |
| `wip/providers-catalog-hero` | `05a57f0` | committed + pushed this run; **no PR yet** |
| `stash@{0}` | — | two uncommitted provider CSS edits found on `main`; author unknown; preserved, not dropped |

## PR #189 — MERGED INTO MAIN — VERIFIED

Run `48497257918` at `738d3c8`: *Lint, types, build, tests, coverage, audit* pass,
*Browser (desktop)* pass 35m01s, *Browser (tablet)* pass 23m28s, *Browser
(mobile)* pass 46m53s, *V4 exact-build visual matrix and server provenance* pass,
*CodeQL static analysis* pass, *SonarCloud* pass, *Vercel* pass.
`gh pr view 189` reports no failing check. Merge was squashed (this repository
forbids merge commits). `git diff 738d3c8 8cf7fa3` is empty.

## Repairs made this run

### 1. Provider Intelligence Catalog could not be opened — FIXED — VERIFIED LOCALLY

`ProviderCenter.tsx` rendered **two** `role="group" aria-label="Provider view
mode"` controls with an identical `Intelligence catalog` button: one in
`ProviderHero`, one in the catalog branch of `ProviderCenter`. The documented
capture path in `qa/visual-parity/README.md` ("entered through the accessible
`Open the provider catalog` button") could never work: that aria-label exists on
an icon button in `ProviderHero` that is **not rendered** in the constellation
state, so `page.getByRole('button', { name: 'Open the provider catalog' })`
resolved to nothing and the `catalog` state of `/build/providers` was
uncapturable. With the second group removed the label would have resolved to
**two** buttons instead — an ambiguous locator.

Fix: the duplicate mode switch in `ProviderCenter` is removed (the hero owns the
one accessible switch), and `qa/visual-parity/capture.mjs` enters the catalog
through the unique `Intelligence catalog` control, asserting exactly one match
before clicking. `DECISIONS.md` already requires the state to be entered "through
the accessible button… not simulated by DOM mutation"; it still is.

| Gate | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit` | **0** |
| Lint (changed file) | `npx eslint src/components/build/providers/ProviderCenter.tsx` | **0** |
| Unit + integration | `node --test tests/*.test.mjs` | 1382 pass, **29 fail — all in `auth.test.mjs` and `site.test.mjs`, every one `Production server exited with 1`** |
| Same suites in isolation | `node --test tests/auth.test.mjs` / `tests/site.test.mjs` | **0 — 10/10 and 7/7 pass** |
| Focused E2E | `playwright test e2e/build-providers-reference.spec.ts --project=desktop` | **0 — 5/5 pass** |

**On the 29 failures:** they were a test-harness defect, not a product failure,
and they are now **FIXED — VERIFIED** (see the harness repair below).

## Local `main` vs `origin/main` — MAIN NOT SYNCHRONIZED — BLOCKED—OWNER ACTION REQUIRED

Local `main` (`4090bf5`) is not an ancestor of `origin/main` (`8cf7fa3`), so a
fast-forward is impossible (`git merge --ff-only` refuses). A test merge
(`git merge --no-commit --no-ff 8cf7fa3`) was run and then aborted, which proves
two things without changing any ref:

1. **Nothing in local `main` is lost by adopting `origin/main`.** Local `main`
   has 4 commits that are not in `origin/main`:
   `ee5b3d6`, `77d22b5`, `5000dd8` (cherry-picks of PR #187 / the earlier
   visual-parity work, whose changes are already inside the squashed PR #189
   history that `origin/main` contains) and `4090bf5` (the merge commit that
   brought them into `main`). The only files present on local `main` and absent
   from `origin/main` are those three commits' own content, which is superseded
   by the merged tree.
2. **`origin/main` carries 19 files local `main` lacks**: the whole
   `docs/visual-parity/` evidence set, `qa/visual-parity/` (capture, compare,
   inventory and the two completed provider runs),
   `docs/ops/KNOUX_SELF_HEALING_LEDGER.md`, and the two V1/V2 parity master
   prompts under `references/task-prompts/`. `docs/visual-parity/DECISIONS.md`
   and `qa/visual-parity/capture.mjs` are **missing from local `main`** and
   present on `origin/main` (checked with `git cat-file -e main:<path>`).

The merge produces exactly two conflicts, and both resolve to `origin/main`:

- `qa/visual-parity/capture.mjs` — add/add; the file does not exist on `main`.
- `src/components/build/providers/ProviderCenter.tsx` — the same 5-line change
  present on both sides (this run's duplicate-mode-switch removal), so it merges
  cleanly to `origin/main`'s content.

Because resolving that would rewrite `main` (a history change on the branch that
must stay canonical), it is **not** done here. Owner decision required:

```bash
# Option A — adopt the verified remote main (local main has nothing unique):
git switch main
git reset --hard 8cf7fa3      # local main only; no push, no history rewrite of origin
git rev-parse main origin/main   # must print the same SHA twice
```

`git reset --hard` on `main` is on the run's never-list, which is why it is
proposed as an owner command rather than executed.

### 2. `tests/server.mjs` reported phantom failures — FIXED — VERIFIED

`auth.test.mjs` and `site.test.mjs` each start their own `next start`, and the
harness treated **any** exited child as a failure while discarding its output
(`stdio: 'ignore'`). A child that lost the socket to the instance already
serving the same build produced one opaque line — `Production server exited with
1` — for every test in that file, which is why a full `npm test` showed 29
failures that vanished when either file ran alone.

The harness now:

- writes the child's output to a temporary log (`os.tmpdir()`), kept until the
  test process ends and quoted in the failure, so a real crash names its cause;
- probes the port: an address that already answers is waited for, not failed on;
- still fails loudly, with the reason, when the server exits for its own reason.

| Case | Result |
|---|---|
| healthy server answers | OK |
| second child loses the port to a serving instance | OK — waited, no failure |
| child dies with a real reason | fails with the server's own last lines quoted (`Could not find a production build in the 'does-not-exist' directory…`) |
| `auth.test.mjs` + `site.test.mjs` together | **17/17 pass** |
| full suite `tests/*.test.mjs` | **1389 tests, 1389 pass, 0 fail** |
| `npx eslint tests/server.mjs` / `npx tsc --noEmit` | 0 / 0 |

Committed and pushed as `0adca62` on `wip/providers-catalog-hero`.

## Unique work — status

| Work | Location | Status |
|---|---|---|
| Provider catalog + hero CSS (866 insertions, 6 files) | `wip/providers-catalog-hero` @ `05a57f0`, pushed | **NOT INTEGRATED — no PR** |
| Test harness port-race + exit-reason repair | `wip/providers-catalog-hero` @ `0adca62`, pushed | **NOT INTEGRATED — no PR** |
| Two provider CSS edits on `main` (padding, ellipsis, chip wrap) | `stash@{0}` | preserved, author unknown, not dropped |
| `e67c3d3` "remove superseded Build projections" | `integration/knoux-main-linear` | **NOT integrated**; targets (`buildCommandCards`, `BuildCommandRail`, `currentBuildReceipt`, the `BuildWelcomePage` knip entry, the re-export) are already absent from `origin/main`, so re-applying it is now redundant — decision: record as superseded, no cherry-pick |
| `recovery/software-universe-bafc4ba` | branch | unchanged, self-declared WIP |
| PR #187 rail seam | `563300e` | **integrated** — `build-signature.css` at `563300e` is byte-identical to `origin/main`'s |
| untracked `qa/build-parity/**` probes | working tree | untouched (ignored evidence) |

## Reference pack integrity

Unchanged from run 1: Approved Store 13/13, Owner Cosmic Expansion 10/10, NSIS
10/10, Owner Curation 29/29 verified by SHA-256; Build V3 22/32 present; Build
Supporting 7/30 present. All remain as recorded in `docs/visual-parity/DEFECTS.md`.

## Build visual fidelity — honest status

`/build/providers` is the only route with a completed capture set. Its two
reference comparisons remain **not parity**: constellation `55.2232%` changed
pixels / `36.2650` mean absolute RGB error, catalog `75.2641%` / `45.1721` at
`1672x941` reduced motion. Both are deterministic sRGB pixel deltas, **not
perceptual scores**, and neither section may be claimed at ≥90/100 on them. No
new capture was produced this run: the catalog state could not be entered until
the fix above, and the capture harness refuses to reuse a stale build.

## Blockers and next action

1. **Owner decision:** sync local `main` to `origin/main` (Option A above).
2. ~~Make `tests/server.mjs` stop reporting phantom failures~~ — **done**, see
   the harness repair section.
3. Then: re-run `node qa/visual-parity/capture.mjs --routes /build/providers
   --viewports 1672x941 --motion reduced` from the PR head of the catalog work,
   and open the PR for `wip/providers-catalog-hero`.
