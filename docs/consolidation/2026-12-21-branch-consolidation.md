# Branch consolidation — 2026-12-21

This document closes out the branch backlog of `daynightae-cmyk/knoux-store`.
It records what every remote branch other than `main` contained, where that
content lives now, and why the historical branches were archived rather than
merged into the live tree (the only changes carried into `main` are the
documentation restorations and five Dependabot bumps described below).

Companion data: `2026-12-21-branch-consolidation.json` in this directory is
the machine-readable manifest — one entry per distinct branch tip, with the
branches that share it, its date and subject, and its verdict.

## Numbers at consolidation time

| | |
|---|---|
| `main` | `0320b3f80012da15f95cb3b541ab5c215c8d0c04` |
| Open pull requests | 0 at branch inventory (after #212, #219 and #227 merged); six Dependabot PRs (#228–#233) opened later, see below |
| Remote branches besides `main` | 94 (88 at inventory + 6 from the later Dependabot PRs) |
| Distinct branch tips | 76 (18 tips were shared by more than one branch name, mostly `backup/*` aliases) |
| Tips fully contained in `main` | 6 |
| Tips holding only superseded snapshots | 64 — older generations of what `main` ships, see below |
| Tips landed in this pull request | 5 (Dependabot bumps) |
| Tips rejected in this pull request | 1 (Dependabot TypeScript 7.1.2) |
| Archive tag | `archive/pre-consolidation-2026-12-21` |
| Archive commit | `38a092d040900016c6dcb2a8c0fba96a275c9438` |

## Method

Nothing was merged, reset, rebased or force-pushed to reach the verdicts.
Every number here comes from read-only Git queries against `origin/main`
(`0320b3f8`) and each tip:

1. `git merge-base origin/main <tip>` — the point the branch diverged.
2. `git diff --name-status <base> <tip>` — the paths the branch itself
   changed or added.
3. For each changed path, compare the branch blob with the same path on
   `main`. A path is reported in `pathsWithBranchOnlyLines` when the branch
   copy holds at least one non-empty line that `main`'s copy does not; a
   path is reported in `branchAddedPathsAbsentFromMain` when the branch adds
   a path `main` does not have at all.
4. `git merge-tree --write-tree origin/main <tip>` — a merge simulation. It
   reports whether a plain merge would change `main`'s tree
   (`mergeWouldChangeMain`) without touching a working tree.

The automatic verdict is `contained` when no path holds branch-only lines,
otherwise `superseded`. Six tips that arrived after the inventory (the
Dependabot PRs below) carry an explicit verdict instead, recorded in the
manifest: `landed-in-this-pr` or `rejected-in-this-pr`.

## Verdicts

### Contained — nothing to consolidate (6 tips)

Their content is already in `main`; merging them would change nothing.

- `audit-fix/2026-12-19` (`7409afd1`) — delivery branch of #227; its tree is
  byte-identical to `main` after the squash merge.
- `deliver/r2-repair-integration` (`70b5b1fb`)
- `docs/security-policy-2026-12-13` (`1afcc861`)
- `backup/main-integration-checkout-20261219` (`965a92d5`)
- `dependabot/npm_and_yarn/bridge/ws-8.23.0` (`133373ae`)
- `dependabot/uv/gateway/dependencies-8706561494` (`1eabfd44`)

### Superseded snapshots — older generations of what `main` already ships (64 tips)

Every one of these tips holds at least one path or line that `main` does not,
and none of it is a feature `main` lacks. Where a tip adds a file `main` does
not have (`ProviderOrbit.tsx`, `KnouxWordmark.tsx`, `ProviderCenter.tsx`,
`VantaCanvas.tsx`, …), `main` carries that file's successor under a
different name; where a tip differs inside a file `main` also has, it is the
older revision of that file. Concrete examples, each checked against the
tree at `0320b3f8`:

- **Provider catalog** — `wip/providers-catalog-hero` (`440ffd6a`),
  `recover/catalog-on-main` (`8c4bbdd2`), `feat/build-living-k-parity`
  (`cb166b73`) hold `ProviderCenter.tsx`, `ProviderHero.tsx` and
  `providers.module.css`. `main` ships `ProviderStage.tsx`,
  `ProviderCatalogView.tsx` and `ProviderProfileView.tsx`; the older
  components do not exist there and nothing imports them.
- **Router orbit** — `backup/feat/knoux-remaining-refinement-20261219`
  (`3481471c`) and `backup/wip-20261219/feat/knoux-remaining-refinement`
  (`7539e995`) hold `ProviderOrbit.tsx`, `router-orbit-facts.ts`,
  `tests/router-orbit-facts.test.mjs`, `e2e/router-orbit.spec.ts` (plus
  `e2e/arabic-rtl.spec.ts` and `e2e/page-metadata.spec.ts`). `main` carries
  the successor modules: `src/lib/ai/router-orbit.ts`,
  `tests/router-orbit.test.mjs`, `e2e/router-orbital.spec.ts`,
  `tests/rtl-contracts.test.mjs`, `e2e/rtl-arabic-surfaces.spec.ts`,
  `e2e/metadata-routes.spec.ts`.
- **Living wordmark** — `feat/living-knoux-hero` (`738d3c88`),
  `recovery/local-main-tree` (`cdad5411`), `integration/main-reconciliation`
  (`229eeb9e`), `fix/build-visual-parity` (`5000dd8d`) hold
  `KnouxWordmark.tsx` (625–669 lines). `main` ships
  `KNOUXParticleWordmark.tsx` with `knoux-wordmark.module.css`.
- **Closure reports** — `docs/closure-*` (eight branches) are intermediate
  per-deployment reports. `main` carries the chain through PR #172 and
  `audit/closure/FINAL_CLOSURE_REPORT.md`. (The newer parts of
  `qa/overflow/README.md` were restored separately, see below.)
- **Audit / R3** — `wip/r3-*`, `r4/consolidate-visual-r3` (`673cbab6`) are
  snapshots from before #227; their fixes landed in `main` through #227.
- **Dependency bumps** — `dependabot/*` branches carry older
  `package.json` / lockfile snapshots. Their bumps landed in #212, #219 and
  earlier merges; `main`'s manifests are newer.
- **Software universe recovery** — `recovery/software-universe-bafc4ba`
  (`bafc4bab`) holds an older `src/app/software-universe/page.tsx`,
  `ProductCard.tsx`, `ProductUniverse.tsx`, `VantaCanvas.tsx`. `main` ships
  `src/data/software-universe.ts` with `public/knoux-universe/` assets and
  `e2e/software-universe.spec.ts`.
- **Feature snapshots** — `feat/engineering-golden-redesign`,
  `feat/build-preview-workspace`, `feat/proof-lab-auth-dashboard`,
  `feat/market-agents-*`, `fix/auth-callback-public-origin`,
  `integration/studio-v2-base` and the `backup/*` copies of each hold
  earlier revisions of files `main` carries in a newer form (rewritten
  during the 2026-12-15 unification and the R3 audit).

22 of the 64 superseded tips add at least one path `main` does not have —
64 such path entries in total, listed per tip under
`branchAddedPathsAbsentFromMain` in the manifest. They are either older
modules with a successor on `main` (`ProviderOrbit.tsx`, `KnouxWordmark.tsx`,
`ProviderCenter.tsx`, `ProviderHero.tsx`, `VantaCanvas.tsx`,
`SpatialExperiences.tsx`, `SpecialistArchives.tsx`,
`UniversalProviderEngine.tsx` and their stylesheets) or historical evidence
files for those older states (`qa/refinement/*/evidence.json`,
`qa/owner-curation/integration/report.json`, `qa/engineering/*/report.json`,
`VISUAL_QA_RESULTS.md`, `KNOuX_STORE_RELEASE_READINESS.md`). `main` has its
own newer `qa/` evidence and its own current modules; the older files stay
preserved in the archive tag.

The full per-tip list of paths and line counts is in the JSON manifest; no
verdict here rests on a branch name, a date, or a squash-merge assumption.

## Dependabot pull requests opened after the inventory (6 tips)

Six Dependabot pull requests appeared around 16:35Z on 2026-12-21, after the
initial branch inventory and before this pull request was opened. They are
handled here so that nothing is left open after the consolidation:

| PR | Branch | Change | Verdict |
|---|---|---|---|
| #228 | `dependabot/github_actions/github/codeql-action/init-4.39.7` | `github/codeql-action/init` 4.39.6 → 4.39.7 in `.github/workflows/ci.yml` | landed in this PR |
| #229 | `dependabot/github_actions/github/codeql-action/analyze-4.39.7` | `github/codeql-action/analyze` 4.39.6 → 4.39.7 in `.github/workflows/ci.yml` | landed in this PR |
| #230 | `dependabot/uv/gateway/dependencies-5544fd424d` | `fastmcp` 4.2.8 → 4.2.10 in `gateway/pyproject.toml` + `gateway/uv.lock` | landed in this PR |
| #231 | `dependabot/pip/dependencies-f2b2d7ad05` | `PyYAML` 6.0.4 → 6.0.5, `PyMuPDF` 2.2 → 2.3 in `requirements-signal.txt` | landed in this PR |
| #232 | `dependabot/npm_and_yarn/dependencies-66e6be40b4` | npm group: `@supabase/supabase-js` 2.120.1, `@vercel/connect` 3.0.4, `libphonenumber-js` 1.13.19, `next` 16.5.3, `@playwright/test` 1.66.1, `@types/react` 19.3.4, `eslint-config-next` 16.5.3, `knip` 6.56.2 (+ lockfile) | landed in this PR |
| #233 | `dependabot/npm_and_yarn/typescript-7.1.2` | `typescript` ~5.9 → ~7.1 (+ lockfile) | rejected |

The five landed bumps are carried into this pull request with the exact file
contents of their branches (`package.json`, `package-lock.json`,
`requirements-signal.txt`, `gateway/pyproject.toml`, `gateway/uv.lock`),
and `.github/workflows/ci.yml` takes both CodeQL pins to 4.39.7 (the `init`
and `analyze` branches each changed only their own line). At the time this
pull request was assembled, none of the five had a completed green run on
its own: #228 and #229 failed `CodeQL static analysis` because the two
`codeql-action` steps must share one version (4.39.7 against 4.39.6), which
is resolved here by bumping both; #231 had one browser-tablet timeout
(`e2e/build-model-control.spec.ts:182`, 60 s, with 986 tests passing in the
same run); #230 and #232 were still waiting on browser jobs. The combined
tree — bumps plus restorations — is therefore verified by this pull
request's own CI run before merge.

`typescript-7.1.2` is rejected: its CI run fails the `Lint, types, build,
tests, coverage, audit` job and all three browser jobs. Its branch is
archived with the rest and is not merged.

## Preservation — the archive tag

The tag **`archive/pre-consolidation-2026-12-21`** points at
`38a092d040900016c6dcb2a8c0fba96a275c9438`, a commit whose tree is `main`'s
tree at `0320b3f8` and whose 76 parents are the 76 distinct branch tips.
Every commit and blob the branches referenced stays reachable from that
tag after the branches themselves are deleted.

```bash
git fetch origin tag archive/pre-consolidation-2026-12-21

# read any archived branch exactly as it was
git show <tip-sha>:<path>

# list the tips the archive keeps alive
git log archive/pre-consolidation-2026-12-21 --parents -1

# see the branch -> tip mapping written in the tag message itself
git tag -n99 archive/pre-consolidation-2026-12-21
```

The tag message lists every branch name with its tip SHA. The JSON manifest
in this directory lists the same mapping plus each tip's verdict.

## Documentation restored in the same pull request

The 2026-12-15 unification merge (`2328883`) left four documentation files
holding an older revision than the one `main` had immediately before it
(`a2b4879`). The pre-merge blobs still exist, unchanged, on branches that
are being retired, so they are restored here byte-for-byte:

| File | Pre-merge blob | Also identical on |
|---|---|---|
| `docs/visual-parity/DECISIONS.md` | `edd46dcf` | 23 branches |
| `docs/visual-parity/DEFECTS.md` | `c3f2c321` | 23 branches |
| `docs/ops/KNOUX_SELF_HEALING_LEDGER.md` | `8b534eb8` | 9 branches |
| `qa/overflow/README.md` | `60332a38` | 56 branches |

What comes back with them: the *Build visual recovery — 2026-12-10*
decision and defect tables; self-healing ledger runs 3–10; and the
`qa/overflow` README's rows for `routes-full-run.log`, `a11y-isolated.log`
and `full-gate-interrupted-under-host-load.log` (all three logs are already
in the tree). One sentence in `qa/overflow/README.md` that pointed at
`origin/integration/dependency-closure` for reachability now points at the
archive tag, because that branch is retired.

## Cleanup that follows this pull request

After this pull request is merged and `main` is green:

1. Delete the 94 remote branches listed in the manifest (and the branch
   this pull request was opened from). Deleting the head branch of an open
   Dependabot PR also closes that PR, so #228–#233 close with it.
2. Confirm `git ls-remote --heads origin` returns `main` only, and that
   `refs/tags/archive/pre-consolidation-2026-12-21` is still present.
3. No open pull requests remain; #212, #219 and #227 were already merged.

## Known leftovers, recorded and not acted on

These were observed during the audit and deliberately left for their owners;
none of them is a branch:

- The 2026-12-15 unification merge also dropped lines from
  `docs/free-ai-universe/*.md` — intentional, the Dec 14 owner override
  carried newer wording — and from `qa/visual-parity/vsp.mjs` and four test
  files (`tests/generation-lifecycle.test.mjs`,
  `tests/generation-preview.browser.mjs`, `tests/proof-lab.test.mjs`,
  `tests/supabase-target.test.mjs`). Those files were rewritten on purpose
  in later work and are not restored here; the current versions are what
  CI verifies.
- The 94 branch names and their history remain readable through the archive
  tag only; nothing in this repository's `main` history was rewritten.
