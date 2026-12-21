# Closure measurements

Measurements taken while closing the KNOuX STORE integration and defect
backlog. Each file records what was measured, against which commit, with
which tool, and what it found.

## The files

| File | What it is |
|---|---|
| `baseline-19d1516.json` | The route/width matrix measured at `19d1516` — the commit that merged PR #159 — with that commit's own unmodified configuration. |
| `current-main.json` | The same matrix measured at `7777c37` — the commit that merged PR #160. |
| `current-mobile.json` | The three routes that were reported as broken, re-measured on the mobile profile at the exact width where each was reported broken. |
| `current-tablet.json` | The same three routes, re-measured on the tablet profile at the exact width where each was reported broken. |
| `pyprobe-baseline.json` | `scripts/signal/dependency_probe.py` against the pinned requirement set: polars 1.9.0, httpx 0.28.1, PyMuPDF 1.28.2. |
| `pyprobe-candidate.json` | The same probe against the bumped requirement set: polars 2.2.0, httpx 0.29.0, PyMuPDF 2.2. |
| `routes-full-run.log` | The whole `e2e/routes.spec.ts` suite, run **alone** — no concurrent Playwright — at `94e3dda`. 1653 passed, 0 failed, 33 skipped, 1.1 h. |
| `a11y-isolated.log` | The whole `e2e/accessibility.spec.ts` suite, run alone, at `94e3dda`. 135 passed, 0 failed, 10.2 m. |
| `full-gate-interrupted-under-host-load.log` | A full-suite run that was interrupted by a host event under load. It is kept because its single failure is the evidence for the `/work` classification below. |

### The head each measurement was taken on

The two local suites above were run at `94e3dda`. **Six** commits landed
after it on the branch's first-parent path, and none of them can change
what those suites measured:

| Commit | Change | Why it cannot change the measurement |
|---|---|---|
| `2a9e708` | `src/lib/build/generated-project-executor.ts` — the publish path reads the compiled output through an open descriptor instead of by name. | The file imports `node:fs` and `node:child_process`, so it is a server module. It is reached through the `/api/build/*` routes and never enters the browser bundle. |
| `998fb8d` | `package-lock.json`: `source-map-js` 1.2.4 → 1.3.0. | A transitive build-tool dependency. The lock file is not read by the running application. |
| `75ef7ef` | The closure evidence: this README, the two suite logs, and the regenerated visual matrix. | Evidence files and one new script under `qa/`, which the browser suite does not load. |
| `692b7cf` | A merge that keeps the pre-rebase head of this branch reachable. | The tree is byte-for-byte the tree below it. |
| `6a4e3c0` | `src/lib/build/generated-project-executor.ts` again — the publish verification moved out of a loop. | The same server module. |
| `2178cbed` | The visual matrix, regenerated on the final head. | Evidence. |

Only two of the six touch `src/` at all, and both touch the same file.
Nothing else in the tree changed.

`94e3dda` is **not** an ancestor of `main` — the branch was squash-merged,
so only its contents are on `main`. The branch was retired by the
2026-12-21 consolidation (see `docs/consolidation/2026-12-21-branch-consolidation.md`)
and its tip is kept reachable by the `archive/pre-consolidation-2026-12-21`
tag, so both the measurement and the commit it was taken on are preserved.

The final head is proved by the CI browser jobs instead: `ci.yml` runs
`npx playwright test --project=<project> --workers=1` — the **whole**
end-to-end suite, not just `routes.spec.ts` — once per profile, against the
pushed SHA and its production build.

## What the matrix measurements found

Every route in the matrix returns HTTP 200 and measures **zero** horizontal
overflow, on both `19d1516` and `7777c37`, at every width and profile in the
matrix: 126 records each, maximum overflow 0px, zero overflow offenders, zero
page errors and zero request failures.

## Why the three reported failures were not layout defects

The closure request listed three failures as overflow regressions:
`/products` at 1280x800, `/creative` at 1024x768 and `/build/pipeline` at
820x1180.

All three `error-context.md` files recorded the same thing:

```
net::ERR_CONNECTION_REFUSED
```

A refused TCP connection, not a measured overflow. The cause was the address
the browser suite used, not the pages it measured — see the commit message
on `playwright.config.ts` for the reproduction, the `netstat` output and the
before/after measurements.

`current-mobile.json` and `current-tablet.json` are the three routes
re-measured after the fix, on the profile and at the width where each was
reported broken. Every one returns 200 with overflow 0.

## The dependency probe

`pyprobe-baseline.json` and `pyprobe-candidate.json` are the output of
`scripts/signal/dependency_probe.py` against the two requirement sets.

Both sets pass every check *after* the Polars compatibility fix in
`scripts/signal/normalize_datasets.py` and
`scripts/signal/measure_corpus_metrics.py`. Before it, the candidate set
fails on two counts: Polars 2.0 removed `read_csv_batched` and `pl.count()`.

## The one failure that was the host, not the product

`full-gate-interrupted-under-host-load.log` records exactly one failure in
102 lines: `/work has no critical or serious automated violation (2.0m)`
against a 60 second budget, followed by a teardown that also exceeded the
budget.

It was the host. Two `npm run dev` servers for an unrelated project
(`YaRasoolAllah`) were running throughout, on a machine with four logical
processors and 11.9 GB of RAM, and the same host had already produced the
Windows `ENOTEMPTY` temporary-directory flake in the unit suite.

The evidence that it was the host and not the page is in
`a11y-isolated.log`: the same test, on the same tree, run alone, passes in
**2.9 s** on desktop, **3.2 s** on tablet and **3.0 s** on mobile, and the
whole accessibility suite is 135 passed, 0 failed, in 10.2 minutes.

The timeout was **not** raised to make that pass. The classification is
"environmental", and it is reported as such.

## The visual matrix

The wider visual capture lives one directory up, in
`references/visual-v4-verified/after/capture-matrix.json`: 34 routes at 12
widths — **408 records** — each with its HTTP status, the byte-matched
stylesheet proofs, the horizontal overflow, the console and page errors, and
the owning process of the server that served it.

That file was **stale** when this phase began: its `head` was `08412bb8`,
taken from a different checkout, and it held 34 of the 408 records after a
failed local run overwrote it. The failed partial was archived with
checksums under `references/visual-v4-verified/after/local-partial-2026-12-02/`
and the tracked file was regenerated in full.

## Reproducing

```bash
# the route matrix, against a running production server
node qa/measure-overflow.mjs --base http://127.0.0.1:3311 --profile tablet
pwsh qa/measure-route-matrix.ps1

# the dependency probe, against whichever requirements are installed
python scripts/signal/dependency_probe.py

# why the three failures were transport, not layout
node qa/probe-transport.mjs

# the dependency closure check, against any ref
node qa/verify-dependency-closure.mjs --ref main

# the published site, rather than a local server
node qa/production-smoke.mjs --base https://knoux-store.vercel.app --out qa/production/latest
```
