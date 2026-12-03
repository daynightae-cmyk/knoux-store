# Closure measurements

Measurements taken while closing the KNOuX STORE integration and defect
backlog. Each file records what was measured, against which commit, with
which tool, and what it found.

## The files

| File | What it is |
|---|---|
| `baseline-19d1516.json` | The route/width matrix measured at `19d1516` — the commit that merged PR #159 — with that commit's own unmodified configuration. |
| `current-main.json` | The same matrix measured at `7777c37` — the commit that merged PR #160 and the current `main`. |
| `current-mobile.json` | The three routes that were reported as broken, re-measured on the mobile profile at the exact width where each was reported broken. |
| `current-tablet.json` | The same three routes, re-measured on the tablet profile at the exact width where each was reported broken. |
| `pyprobe-baseline.json` | `scripts/signal/dependency_probe.py` against the pinned requirement set: polars 1.9.0, httpx 0.28.1, PyMuPDF 1.28.2. |
| `pyprobe-candidate.json` | The same probe against the bumped requirement set: polars 2.2.0, httpx 0.29.0, PyMuPDF 2.2. |

## What the matrix measurements found

Every route in the matrix returns HTTP 200 and measures **zero** horizontal
overflow, on both `19d1516` and `7777c37`, at every width and profile in the
matrix: 126 records each, maximum overflow 0px.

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

## Reproducing

```bash
# the route matrix, against a running production server
node qa/measure-overflow.mjs --base http://127.0.0.1:3311 --profile tablet
pwsh qa/measure-route-matrix.ps1

# the dependency probe, against whichever requirements are installed
python scripts/signal/dependency_probe.py

# why the three failures were transport, not layout
node qa/probe-transport.mjs
```
