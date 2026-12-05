# KNOuX STORE — dependency, verification and historical-artifact closure

This report closes the phase that began with three reported browser-suite
failures and six open dependency pull requests, and that had to answer one
question honestly: *is the published site the work this repository claims to
contain?*

Every number below was produced by a command that ran. Where something was
not run, or could not run for want of a credential, it says so and is
classified as blocked. No check was skipped and then reported as passed.

| | |
| --- | --- |
| Baseline `main` | `7777c376dc36665ebdd1bcb12abcb5240e1e23b6` |
| Verified product `main` | `f19e9d8c418d6fd853ce9dd4b94dc4a58b092cb3` — the squash merge of #171, and the commit that was built, deployed and measured |
| Closure pull request | [#161](https://github.com/daynightae-cmyk/knoux-store/pull/161) — merged `0200bd2` |
| Dependency pull request | [#162](https://github.com/daynightae-cmyk/knoux-store/pull/162) — merged `917bf51` |
| This report | [#163](https://github.com/daynightae-cmyk/knoux-store/pull/163) — merged `820170cb`, **on top of** `917bf51`, changing no product source: the `src/` tree object is identical, so the deployed tree is still the tree that was measured. Corrected since, and merged again as [#164](https://github.com/daynightae-cmyk/knoux-store/pull/164), [#165](https://github.com/daynightae-cmyk/knoux-store/pull/165), [#166](https://github.com/daynightae-cmyk/knoux-store/pull/166), [#167](https://github.com/daynightae-cmyk/knoux-store/pull/167), [#168](https://github.com/daynightae-cmyk/knoux-store/pull/168), [#169](https://github.com/daynightae-cmyk/knoux-store/pull/169), [#170](https://github.com/daynightae-cmyk/knoux-store/pull/170) and [#171](https://github.com/daynightae-cmyk/knoux-store/pull/171). #164 through #170 changed no product source. #171 is the product merge: it specializes the OpenCode Console and NVIDIA providers, fixes the opening hang globally, and lands the AI/perf product work on `main`. Its `src/` tree object is `08e51824ec83ce3fbc952db923673b01fc297128`, measured from the tenth production deployment. |
| Production deployments | The deployments this phase produced — `dpl_EoNTTvhWnPWKxGNgC2g8T4vuYm6H` (the measured one, §6), `dpl_HMFGSyKFg8XDT1zvNUkCdutpmRnr`, `dpl_9NvuwPxPfqy7irRFt5K7JGWybcWV`, `dpl_3XM9phLLJW7FaM813C6kANvMHv7K`, `dpl_EFJ1c1bjUr6Euoa6gA2RziPdjVcn`, `dpl_56ZHLPqhdnSMcH7G71XmCZspFhBt`, `dpl_HdRassMyWNnWbZmGeHkCY3HneVC1` (the first seven, §6.0.4), `dpl_B54MeGTwRih2VvggX67uyiqn1w3t` (the eighth, §6.0.5), `dpl_CEzRYyvvLRUiKzHJDiQw4qDXpsJb` (the ninth, from PR #170 `c9ccbba`) and `dpl_HENvNUiFkAME6HDkoQpR5p2MyuwP` (the tenth, from PR #171 `f19e9d8c`, the measured one) — the first seven carry the `src/` tree object `339b5948…`, the eighth, ninth and tenth carry `08e51824…`, all `READY` / `PROMOTED`, and so does every production deployment built from `main` since the verified merge commit. §6.0 states the property that keeps holding as their number grows, and the verifier enforces it on every run without a fixed count, over the whole deployment history rather than a window of it. |
| Deployment source | `f19e9d8c418d6fd853ce9dd4b94dc4a58b092cb3` (`gitSource.ref = main`, `gitSource.type = github`) |
| Production aliases | `https://knoux.store`, `https://knoux-store.vercel.app`, `https://www.knoux.store`, `https://knoux-store-vv-f7a2799f.vercel.app`, `https://knoux-store-git-main-vv-f7a2799f.vercel.app` |
| Closed Dependabot pull requests | #144, #145, #146, #147, #150, #151 — all branches preserved |
| Advisory | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) — **fixed** 2026-12-03T06:05:20Z |
| Dependabot alerts | 34 total, **34 fixed, 0 open** |
| CodeQL alerts | **25 open on `main`** (10 notes, 15 warnings, **0 errors**). 3 are in shipped source and are examined in §4. The one that was a real vulnerability — the check-then-use race in the publish path — is among the findings now recorded as **fixed**. |

---

## 1. The three reported failures were not layout defects

The brief arrived with three browser failures and the words *overflow*. Every
one of them was a transport failure wearing an overflow assertion's clothes.

### 1.1 The three "overflow" failures were `net::ERR_CONNECTION_REFUSED`

Each of the three `error-context.md` files recorded a refused connection, not
a measured overflow. The cause is in the server invocation:

```
next start -H localhost
```

`localhost` is a name, not an address. On this host it resolves to `::1`
first and `127.0.0.1` second, and `next start` binds *only the first
resolution it finds*. The browser, resolving the same name, picked the
other one and was refused.

This was **pre-existing**, not introduced by any recent change. It was
reproduced at `19d1516` — the parent of the pull request that was blamed for
it — using that commit's own unmodified `playwright.config.ts` and its own
unmodified spec.

The fix binds the literal address (`-H 127.0.0.1`), so the server and the
browser cannot disagree about which one they mean.

### 1.2 The `/build` focus failure was a test defect

`/build` contains **13** focusable elements. The assertion pressed `Tab` 15
times, so the 15th press left the document, `activeElement` became
`<body>`, and the assertion looked for a focus ring on an element that has
none by design.

The assertion now checks each stop the keyboard actually reaches.

The probe (`qa/probe-focus.mjs`) records every stop and its computed focus
styles. Run against the **published** site on the deployment the
measurements were taken on, three runs on each of eight representative
routes:

| | |
| --- | --- |
| Routes | 8 — `/`, `/build`, `/login`, `/contact`, `/products`, `/wordpress/plugins`, `/growth`, `/creative` |
| Runs | 24 (8 routes × 3) |
| Focus stops reached | **333** |
| Stops with no visible focus ring | **0** |
| Runs where every stop had a visible ring | **24 / 24** |
| Focus stops on `/build` | **13** |

The evidence is `qa/production/20261203-0554/focus-probe.json`.

### 1.3 The four failures in the full routes run were trace-writer collisions

`browserContext.close: ENOENT` is not a layout result. It is two Playwright
processes sharing one `outputDir` and deleting each other's trace
directories. The overflow assertion never failed in any of the four.

Each Playwright process now gets its own artifact directory, and the routes
suite is run alone.

### 1.4 The measured result

| Measurement | Baseline `19d1516` | This head |
| --- | --- | --- |
| Route matrix records | 126 / 126, every route HTTP 200 | 126 / 126, every route HTTP 200 |
| Distinct routes / profiles / widths | 21 routes, 3 profiles, 6 widths | 21 routes, 3 profiles, 6 widths |
| Maximum horizontal overflow | 0 px | 0 px |
| Overflow offenders | 0 | 0 |
| Page errors / request failures | 0 | 0 |
| The three reported routes, at every profile and width | — | 18 measurements, all HTTP 200, all 0 px |

The baseline matrix records its own server as `http://[::1]:3315` and the
current one as `http://127.0.0.1:3316`. The difference between the two
base URLs is the fix from §1.1, visible in the evidence itself.

A page can be clean at rest and still be dirty mid-transition, so the
responsive suite's single measurement is not the whole story. The
transient probe (`qa/probe-overflow-transient.mjs`) installs its sampler
before the first paint and records the document's geometry continuously.
Run against the **published** site on the deployment the measurements were
taken on, three runs of six seconds at a 50 ms interval, 1280×800 on the
mobile profile:

| | |
| --- | --- |
| Samples taken | **358** (120, 119, 119) |
| Samples where the document scrolled sideways | **0** |
| Distinct elements responsible for sideways scroll | **0** |

Every sample, from the first at `t≈80 ms` to the last at `t≈6006 ms`,
reported `overflow = 0`. The evidence is
`qa/production/20261203-0554/transient-overflow-probe.json`.

### 1.5 One failure in this session's local gate was environmental, and is reported as such

A local full-suite run timed out on `/work` accessibility (2.0 m against a
60 s budget) and then hung in teardown. The same test, run alone on the same
tree, passes in **2.9 s** (desktop), **3.2 s** (tablet) and **3.0 s**
(mobile), and the whole accessibility suite is **135 passed, 0 failed** in
10.2 minutes. The cause is load on this host: two `npm run dev` servers for
an unrelated project (`YaRasoolAllah`) were running throughout, on a
4-logical-processor machine with 11.9 GB of RAM — the same host that had
already produced the Windows `ENOTEMPTY` temporary-directory flake in the
unit suite.

This is classified as **environmental, not a product defect**, and the
evidence is the isolated measurement. The timeout was *not* raised to hide
it, and both logs are committed (`qa/overflow/a11y-isolated.log`,
`qa/overflow/full-gate-interrupted-under-host-load.log`).

---

## 2. The six dependency pull requests

Six Dependabot pull requests were open. Each was verified on its own, and
each was then landed as one change through #162, because the `protect-main`
ruleset requires a green gate on the final state of `main` and merging six
branches one at a time would invalidate the other five's CI on every merge.

Each Dependabot diff was applied **verbatim**: every removed and added line
of every pull request appears in #162 unchanged, including the `ws` tarball
integrity hash and the `source-map-js` resolution.

| Pull request | Change | Verified against |
| --- | --- | --- |
| #144 | `gateway/`: fastmcp 4.2.3 → 4.2.6, httpx 0.28.1 → 0.29.0 | `uv export` regenerated lock, Docker-equivalent `pip install --only-binary :all: --require-hashes`, `test_control` |
| #145 | httpx, pydantic, PyYAML, phonenumbers, pyarrow, osmium | `scripts/signal/dependency_probe.py` |
| #146 | PyMuPDF 1.28.2 → 2.2 | `scripts/signal/dependency_probe.py` |
| #147 | polars 1.9.0 → 2.2.0 | `scripts/signal/dependency_probe.py` |
| #150 | `bridge/`: ws 8.22.0 → 8.23.0 | `bridge` test suite, 21 passed |
| #151 | `@vercel/connect`, `@vercel/oidc`, `@axe-core/playwright`, `@electric-sql/pglite`, `@types/react`, postcss | full unit and integration suite |

All six are now **closed**, each with a comment naming #162, the merge SHA,
and the verification that was run. Their branches are still on the remote at
the exact commits they had before the closure — GitHub removed them when the
pull requests closed, and they were pushed back byte-for-byte. The verifier
checks the six remote SHAs against the six recorded originals, so a branch
that merely shared a name would not pass.

### 2.1 Polars 2.0 removed two APIs the pipeline calls

```
AttributeError: module 'polars' has no attribute 'read_csv_batched'
AttributeError: module 'polars' has no attribute 'count'
```

`read_csv_batched` was the CSV branch of the phone-normalisation pipeline, so
its removal breaks that pipeline outright for a CSV input, and `pl.count()`
was the row count in the corpus breakdown.

The replacement for the first is `scan_csv` with `LazyFrame.collect_batches`,
which streams the same bounded batches. Polars 1.x has no `collect_batches`,
so both spellings are kept and the installed version decides — the function
carries every row either way. The replacement for the second is `pl.len()`,
which exists in both.

The code works on Polars 1.x and 2.x, so there was never a window in which
`main` was broken.

### 2.2 The gateway's Docker-facing lock had to be regenerated

`gateway/Dockerfile` installs `gateway/requirements.lock` with
`--require-hashes`. That file is not `uv.lock`, and #144 changed only
`pyproject.toml` and `uv.lock` — so the image would have kept installing
fastmcp 4.2.3 and httpx 0.28.1 while the repository declared 4.2.6 and
0.29.0. The lock is regenerated with the command its own header records.

### 2.3 `ws` and the advisory

`ws` 8.0.0 through 8.22.0 are affected by GHSA-37g9-w4hg-h9qr, a
high-severity memory exhaustion denial of service reachable through
unbounded automatic pong responses. 8.23.0 is the patched release. The
tarball integrity hash in the lock was verified against the npm registry,
and the bridge uses only the stable 8.x `WebSocketServer` and `WebSocket`
API.

The advisory's own record names `bridge/package-lock.json` as the manifest,
and on the merged `main` that lock resolves `ws` to **8.23.0**. GitHub
reconciled the alert at **2026-12-03T06:05:20Z**: `state = fixed`,
`fixed_at` set, `dismissed_at` empty. It was fixed by the code change, not
suppressed.

### 2.4 The gate that was missing

The merge gate ran `scripts.signal.test_path_guard`, which installs PyYAML
and imports neither polars, nor httpx, nor pymupdf. A green CI run said
nothing about whether a pin in `requirements-signal.txt` still worked with
the code that uses it — which is exactly how the Polars 2.0 removals could
have landed with every check green.

A new step installs the pinned requirements the repository actually ships
and exercises the repository's own functions against them:
`scripts/signal/dependency_probe.py` runs the real `_csv_batches` against a
real file, the exact `group_by` aggregation from `measure_corpus_metrics`,
every other polars entry point the scripts call, the httpx client API
against a local server, and the pymupdf API `parse_itu_numbering.py` calls.

### 2.5 Measured

The first two columns are the two requirement sets, probed against the
repository's own code. The third column is not a local run: it is what
the gate produced **on the merge commit itself**, in run `47046026474`.

| Check | Baseline requirement set | Final requirement set | On `917bf51` |
| --- | --- | --- | --- |
| `scripts/signal/dependency_probe.py` | all 5 checks pass (polars 1.9.0, httpx 0.28.1, PyMuPDF 1.28.2) | all 5 checks pass (polars 2.2.0, httpx 0.29.0, PyMuPDF 2.2, pydantic 2.14.4, PyYAML 6.0.4, phonenumbers 9.0.44, pyarrow 26.0.1) | **all 5 checks `ok`** — `normalize_csv_batches`, `corpus_group_by_aggregation`, `polars_surface`, `httpx_surface`, `pymupdf_surface` |
| `bridge` suite (ws 8.23.0) | — | 21 passed, 0 failed | — |
| `gateway` `test_control` (fastmcp 4.2.6, httpx 0.29.0) | — | 2 passed, 0 failed, from a Docker-equivalent `--require-hashes` install | — |
| `gateway/server.py` import | — | clean | — |
| Root unit and integration suite | — | **1260 passed, 0 failed** | **1260 passed, 0 failed**, twice — once for the test step, once for coverage |
| Typecheck, lint, dead-code audit (`knip`), dependency audit, coverage, production build | — | pass | pass; **0 vulnerabilities** in all three audits |
| `npm run audit:css-integrity` | — | PASS — 68 emitted documents, 23 byte-matched HTTP 200 stylesheets, 15 route families | **PASS** — the same 68 / 23 / 15, and the verdict names `head 917bf510b5519f9fba6081af247cef038a7cea7a` |
| `qa/verify-dependency-closure.mjs --ref <this head>` | — | **27 / 27** | — |

The gate's own log lines, for the record:

```
CSS integrity PASS: 68 emitted documents, 23 byte-matched HTTP 200 stylesheets,
15 route families; owned PID 2422, port 4469, head 917bf510b5519f9fba6081af247cef038a7cea7a

ℹ tests 1260
ℹ pass 1260
ℹ fail 0
```

and, from the Signal dependency step:

```
Successfully installed PyMuPDF-2.2 PyYAML-6.0.4 ... httpx-0.29.0 ...
phonenumbers-9.0.44 polars-2.2.0 ... pyarrow-26.0.1 pydantic-2.14.4 ...
```

with the probe's own JSON reporting `"ok": true` for each of its five
checks and `"batch_sizes_respected": true` for the CSV batching it was
written to protect.

---

## 3. Historical artifacts

### 3.1 `traycer/*` branches — integrated, not lost

Four branches survive as local archive tags under
`refs/tags/archive/branch/traycer/`.

| Tag | Head | Commits not in `main` | Files those commits changed | Verdict |
| --- | --- | --- | --- | --- |
| `amber-dolphin` | `d2b5874` | 2 | 6 | **Superseded.** PR #137 (`83e12d3`), an hour later, re-landed the same work — including the `toHaveCount(10)` constellation contract — into `main`. `main` today contains that exact contract. |
| `knoux-store-plucky-puma` | `83e12d3` | 0 | 0 | Fully contained in `main` |
| `knoux-store-smart-elk` | `c587ad0` | 0 | 0 | Fully contained in `main` |
| `knoux-store-smart-owl` | `83e12d3` | 0 | 0 | Fully contained in `main` |

The two commits `amber-dolphin` held beyond `main` are
`d2b58748 fix(providers): satisfy the constellation hero contract in CI`
and `b22c8e73 Redesign /build/providers to Provider Constellation
reference`. Between them they changed 6 files:

| File | In `main` | Content |
| --- | --- | --- |
| `e2e/build-atmosphere.spec.ts` | yes | **byte-identical** to the tag's version |
| `e2e/fixtures/provider-os.ts` | yes | **byte-identical** |
| `src/components/build/providers/provider-hero.module.css` | yes | **byte-identical** |
| `src/components/build/providers/ProviderHero.tsx` | yes | **byte-identical** |
| `src/components/build/providers/ProviderCenter.tsx` | yes | differs — `main` has moved on since |
| `src/components/build/providers/providers.module.css` | yes | differs — `main` has moved on since |

So the work is present and four of the six files are exactly as the branch
left them; the other two are files `main` has since evolved. Nothing in
the branch is missing from `main`.

`amber-dolphin.bundle` **does not exist** in this repository: no ref, no
file, and no commit in any reachable history adds a path matching it. The
work it is named for is present in `main`.

### 3.2 The preserved recovery and orphan refs

There are 37 preserved refs under `refs/recovery/*` and
`refs/knoux-preserve/*`. Three different numbers describe them, and they
are not the same number, so all three are given:

| | Count |
| --- | --- |
| Distinct commits the 37 refs hold that `main` does not | **205** |
| `git cherry main <ref>` lines summed over the 37 refs | 2407 — **2374** `-` and **33** `+` |
| Distinct commits among the `+` lines — the ones not patch-equivalent to anything in `main` | **20** |

The sum is larger than the distinct count because several refs share the
same commits; `git cherry` reports per ref, so a commit reachable from
five refs is counted five times.

Of those 20 distinct commits, **10 are real commits** and **10 are stash
snapshots** — commits whose subject is `index on …`, `On …` or
`untracked files on …`. The 10 were examined by hand rather than counted
and dismissed:

| Commit | Subject | Files | Disposition |
| --- | --- | --- | --- |
| `18e258bb` | consolidate canonical particle-only KNOuX living mark | 8 | 7 of 8 files present in `main`; only `public/knoux-mark-mask.png` is absent, and `main` renders the mark from its own source. **Integrated.** |
| `27f3f47b` | Meta/Google OAuth foundation and Growth MCP read namespace | 2 | 2 of 2 files present in `main`. **Integrated.** |
| `7443c35e` | growth auth, tenancy, Supabase persistence | 10 | 9 of 10 files present; `src/middleware.ts` was integrated under the name Next.js 16 requires, `proxy.ts`. **Integrated.** |
| `4d556692` | WordPress ecosystem v2 | 23 | 23 of 23 files present. **Integrated.** |
| `5c1d6a3e` | restore software universe identities | 19 | 19 of 19 files present. **Integrated.** |
| `ea9df083` | restore software universe identities | 19 | The same 19-file work as `5c1d6a3e`, an earlier attempt; all 19 paths are present in `main`. **Integrated — superseded by `5c1d6a3e`.** |
| `f663d626` | build-os architecture and capability matrix | 6 | 6 of 6 files present. **Integrated.** |
| `a723f88d` | remove dead signal exports blocking CI | 2 | 2 of 2 files present. **Integrated.** |
| `aeaf6109` | stabilise Base44 runtime types | 224 | 97 of 224 files present; the 127 absent files are agent tooling and scratch artefacts under `.claude/`, `.cline/`, `.opencode/` and similar, which `main` correctly excludes. **Integrated.** |
| `57b07d9e` | growth review, audit, connector references | 11 | 11 of 11 files present. **Integrated.** |

The other 10 are stash snapshots — `a46a8f08`, `8c618626`, `4e7cb78f`,
`3309e790`, `5b864334`, `0cd18513`, `21aed41b`, `9fa0e6bf`, `fb37a096`
and `2ffad76f`. Their subjects are `index on …`, `untracked files on …`
and `On …`: they are snapshots of a working tree and of its untracked
files, not source. Nothing to integrate.

**No unmerged product work was found in any preserved ref.** The refs are
left exactly as they were found; nothing was deleted, pruned or rewritten.

### 3.3 The stray parent `package-lock.json`

A 90-byte `package-lock.json` with zero packages sits in
`K:\Knoux Projects\KNOuX Store\`, one level above this repository and
outside its Git boundary. Next.js finds it, rejects it, and prints a
warning on every build and every `next start`:

```
Next.js ignored package-lock.json in <parent> because it is outside the
current Git repository. To use this directory, set `outputFileTracingRoot`
in your Next.js config.
```

Read from `next/dist/lib/find-root.js`, Next.js already infers this
repository's directory as the tracing root — `findRootDirAndLockFiles` stops
at the Git boundary and selects it — so the warning is noise about a file
that changes nothing.

`next.config.mjs` now states `outputFileTracingRoot` explicitly, which is
what `next/dist/server/config.js` checks before it decides to warn. The
stray file itself is **left in place**: it is outside the repository, it
belongs to no project, and deleting it was not authorised.

### 3.4 `qa-reconciliation-8f1dca6`

An **empty directory** (0 entries, 0 bytes), created 2026-11-19. There is
nothing in it to recover. It is left in place.

### 3.5 `buildv3-parity`

A scratch copy of the project — 21 246 files, **798 MB** with
`node_modules` and **454 MB** without it — created 2026-12-02, **not a Git
repository**.

Compared path by path against `main`, it holds **no unique product code**:

| Area | Files in the copy | Files only in the copy |
| --- | --- | --- |
| `src/` | 714 | **0** |
| `scripts/` | 51 | **0** |
| `tests/` | 108 | **0** |
| `supabase/` | 42 | **0** |
| `public/` | 40 | **0** |
| `security/` | 2 | **0** |
| `windows/` | 8 | **0** |
| `openapi/` | 1 | **0** |
| `references/` | 1061 | 532 — 522 of them reference images |
| `qa/` | 91 | 53 parity scripts, screenshots and reports |
| root | 14 files | 1 `tsconfig.tsbuildinfo` (a build cache) |

Every product path in the copy also exists in `main`. Its 532 unique
reference files are the BuildV3 visual source material and its 53 unique
QA files are the parity evidence. Both are inputs, not unmerged product
work. The directory is **left in place**.

### 3.6 `capture-matrix.json`

The tracked `references/visual-v4-verified/after/capture-matrix.json` was a
**stale** capture: its `head` was `08412bb8`, taken from a different
checkout (`main-provider-integration`), and it held 34 of the 408 records
after a failed local run overwrote it.

The failed partial was archived with checksums under
`references/visual-v4-verified/after/local-partial-2026-12-02/` and the
tracked file was regenerated in full — twice, the second time against the
final head, so the file names the commit it actually measured.

### 3.7 The branch that carried the fixes, and why `git cherry` misleads about it

The branch `fix/e2e-transport-binding-and-closure` is still on the remote
at `673a1a4c`. It holds **seven commits that `main` does not** — and
`git cherry main <that branch>` reports all seven with a `+`, meaning *not
patch-equivalent to `main`*.

That is an artifact of how the work landed, not evidence of lost work. The
work reached `main` through **#162, which was a squash**. A squash rewrites
the commit and the patch context the patch-id is computed against, so a
squash-merged branch never matches `git cherry` even when every line of it
is already on `main`. The integration test that actually holds is the tree
comparison:

| The branch's seven commits touched | Files |
| --- | --- |
| Files `main` carries **byte-identical** | **22 of 25** |
| Files `main` has since moved past | 3 |

The three that differ differ in one direction only — `main` is ahead:

| File | What `main` has that the branch does not |
| --- | --- |
| `.gitignore` | the rules that keep the closure reports tracked |
| `package.json` | the bumped `@vercel/connect` 2.9.6 and `@electric-sql/pglite` 0.6.1 |
| `qa/overflow/README.md` | the fuller closure-measurement index |

Nothing the branch did is missing from `main`. The three fixes it carried
are there in full, read back out of `main`:

- `playwright.config.ts` binds the suite to `127.0.0.1` literally, and
  gives each Playwright process its own artifact directory
- `e2e/accessibility.spec.ts` reads the active element at each focus stop,
  collects the stops with no visible indicator and asserts that collection
  is empty — and no longer presses `Tab` a fixed fifteen times
- `scripts/signal/normalize_datasets.py` keeps both Polars spellings, and
  `scripts/signal/measure_corpus_metrics.py` uses `pl.len()`

So the branch is **fully integrated and superseded**, not outstanding. It
is left on the remote, as every other branch is.

This matters for anyone reading the repository later: running `git cherry`
against a squash-merged branch on this repository will produce a row of
`+` lines that look like missing work. They are not. Compare the trees,
or ask the verifier, which does both.

---

## 4. The one real security defect found, and the ones that were not

The repository carried **27 open CodeQL alerts on `main` at `917bf51`**: 12
notes and 15 warnings, and **no errors**. The required check ("CodeQL static
analysis") is green; the workflow's own comment states the intent — findings
arrive as alerts, and a red alert must not be mistaken for a red build. The
alerts are long-standing: the oldest was opened on 2026-09-29, more than two
months before this phase.

Twenty-four of the twenty-seven were in `qa/` scripts and test files, which
are not shipped and are not reachable by a visitor. Three were in shipped
source, and all three were examined.

Two of the twenty-seven were in the closure harness this phase added —
unused imports in `qa/verify-dependency-closure.mjs`. They were removed by
this report's own merge, and CodeQL recorded both as **fixed** at
2026-12-03T09:42:44Z. The count on `main` is therefore **25 now** — 10
notes and 15 warnings, no errors, still 3 in shipped source:

| | At `917bf51` | On `main` now |
| --- | --- | --- |
| Open alerts | 27 | **25** |
| Notes / warnings | 12 / 15 | 10 / 15 |
| Errors | **0** | **0** |
| In shipped source | 3 | 3 |
| In `qa/` and test files | 24 | 22 |

### 4.1 A genuine check-then-use race — fixed

`src/lib/build/generated-project-executor.ts` resolved a compiled file,
checked that it was a regular file and inside the operation's compiled
directory, and then read it **by name**:

```ts
const stat = await fs.lstat(actualPath);
if (!stat || stat.isSymbolicLink() || !stat.isFile()) throw ...
const real = await fs.realpath(actualPath);
if (!inside(compiledDir, real)) throw ...
const actual = await fs.readFile(actualPath);
if (sha256(actual) !== expected.sha256) throw ...
```

Between the containment check and the read, the name can be replaced. The
bytes then compared against the measured hash could be the bytes of a
different file, and that comparison is the only thing that decides whether
the file is published.

The read now goes through an open descriptor, which cannot be redirected
after it is opened, with `O_NOFOLLOW` refusing a final-component symlink
swapped in after `realpath`. This is the defence `project-adapter.ts`
already uses for the same problem, so the codebase now states it once.

CodeQL agrees: `js/file-system-race` at
`src/lib/build/generated-project-executor.ts` is now **`state = fixed`**,
`fixed_at = 2026-12-03T05:56:48Z`, `dismissed_at` empty.

Verified: typecheck and lint pass, and the 25 tests in
`tests/generated-project.test.mjs` pass, including *"publish rejects changed
compiled bytes and excludes unreviewed files"* and *"publish rejects a
linked compiled parent instead of copying outside its operation"*.

### 4.2 A false positive — reported, not changed

`js/http-to-file-access` fires on `fs.writeFile` in the same file because
the receipt it writes contains the executor's HTTP response. Writing that
response to disk **is** the receipt's purpose — the receipt is what the
measured hash is later checked against — and the destination path is
validated independently by `operationRoot`, which resolves the operation id
and refuses anything outside the configured root with a positive containment
check. There is no path traversal to fix, and no code change was made.

### 4.3 The other two in shipped source

`js/unneeded-defensive-code` (a note) in
`src/components/build/dev/SettingsPage.tsx:80` and
`js/automatic-semicolon-insertion` (a note) in
`src/components/build/providers/ProviderCenter.tsx:286`. Both are notes,
both predate this phase, and neither is a defect in the sense of a
reachable vulnerability. They are reported here rather than left implicit.

### 4.4 The remaining twenty-two

These sit in `qa/` diagnostic scripts and in test files. They are not
reachable from the published site, and the required gate is green. They
were not changed, and they are reported here rather than left implicit.

### 4.5 The one quality gate that did fail, and what it found

SonarCloud's quality gate failed on this change, and it was right to.

The gate asks for a maintainability rating of **A** on new code. The
descriptor read that closed the check-then-use race in §4.1 put four
`await` expressions inside the verification loop, and Sonar's
`typescript:S9382` reports *every* `await` inside a loop. Because the gate
looks at new code only, those four lines — and not the five older awaits
in the same loop, which have been open since 2026-11-27 — moved the rating
from A to B.

The repository has **45 open `typescript:S9382` findings** in total; four
of them were new.

The per-file check moved into a helper, `verifyMeasuredCompiledFile`, and
the call site now runs the files with `Promise.all`. The reads are
independent, and the exporter already holds the same bytes in memory at
once when it builds the deterministic ZIP, so the change does not raise the
executor's peak memory. The security property is unchanged.

| Check | Result |
| --- | --- |
| `tsc --noEmit` | pass |
| `eslint src/lib/build/generated-project-executor.ts` | pass |
| `tests/generated-project.test.mjs` | 25 passed, 0 failed |
| `tests/build-verification-evidence.test.mjs` | 60 passed, 0 failed |

---

## 5. The verification gate on the final state

### 5.1 The local measurements

| Measurement | Result |
| --- | --- |
| `e2e/routes.spec.ts`, run alone, at `94e3dda` | **1653 passed, 0 failed, 33 skipped**, 1.1 h |
| `e2e/accessibility.spec.ts`, run alone, at `94e3dda` | **135 passed, 0 failed**, 10.2 m |
| `npm run audit:visual-v4` on the final head `6a4e3c0` | **408 records**, 34 routes at 12 widths — 0 non-200, 0 overflow (max 0 px), 0 page errors, 0 unexpected failed responses, 0 unexpected console errors, 408/408 stylesheets byte-matched |
| Route matrix at `19d1516` and at `7777c37` | 126 records each, every route HTTP 200, max overflow 0 px, 0 offenders |
| `scripts/signal/dependency_probe.py`, both requirement sets | all checks pass |
| `qa/verify-dependency-closure.mjs --ref main` | **27 / 27** — against `origin/main` before the merge it was 0 / 27 |
| `node --test tests/deployment-invariant.test.mjs` | **11 / 11** — the source-integrity decision, against a throwaway repository built for the purpose |
| `node --test tests/deployment-inventory.test.mjs` | **25 / 25** — the inventory-completeness decision and the per-page decision, against synthetic histories of more than fifty records spread over several pages and against malformed API responses (§6.0.1) |
| `qa/verify-closure-negative.tests.ps1` | **3 / 3** — the real inventory passes, and the verifier fails on a wrong-source and on an uninspectable deployment (§6.0.3) |

The two local suites were run at `94e3dda`. **Six** commits landed after it
on the branch's first-parent path, and none of them can change what those
suites measured:

| Commit | What it changed | Why it cannot change the measurement |
| --- | --- | --- |
| `2a9e708` | `src/lib/build/generated-project-executor.ts` — the publish path reads through an open descriptor | A server module |
| `998fb8d` | `package-lock.json` — `source-map-js` 1.2.4 → 1.3.0 | A lock file, not read by the running application |
| `75ef7ef` | the closure evidence: this README, the two suite logs, the visual matrix, the dependency harness | Evidence files and one `qa/` script |
| `692b7cf` | a merge that keeps the pre-rebase head reachable | The tree is byte-for-byte the tree below it |
| `6a4e3c0` | `src/lib/build/generated-project-executor.ts` again — the publish verification moved out of a loop | The same server module |
| `2178cbed` | the visual matrix, regenerated on the final head | Evidence |

Only **two** of the six touch `src/` at all, and both touch the same file.
That file imports `node:fs` and `node:child_process`; the only four files
that reach it are API route handlers under `src/app/api/build/`, and **none
of the browser's 210 client components** references it. So it cannot enter
the browser bundle.

Two further facts, both checked: the head the suites ran on is **not** an
ancestor of `main`, because the branch was squash-merged — only its
contents are there. And it is still reachable from
`origin/integration/dependency-closure`, which is on the remote, so the
measurement and the commit it was taken on are both preserved.

The CI browser jobs re-run the **whole** end-to-end suite against the final
SHA and its production build. `qa/overflow/README.md` records that lineage.

### 5.1a The same measurements, on the merge commit itself

The local runs above are one machine. The merge commit's own gate is not:
run `47046026474` executed on `917bf51`, against a production build, in
CI. Its numbers:

| Job | Result |
| --- | --- |
| Browser (desktop) | **827 passed**, 15 skipped, 0 failed, 32.7 m |
| Browser (tablet) | **777 passed**, 65 skipped, 0 failed, 20.4 m |
| Browser (mobile) | **780 passed**, 62 skipped, 0 failed, 30.4 m |
| V4 exact-build visual matrix | **408 records** captured — `overflow=0, pageErrors=0`, and all 408 records `HTTP200 CSS_PASS overflow=0` |
| Lint, types, build, tests, coverage, audit | 1260 tests passed, 0 failed, twice; 0 vulnerabilities in all three audits; stylesheet integrity PASS — 68 documents, 23 byte-matched stylesheets, 15 route families |

Not one check failed on any profile, and the whole run's log contains no
`N failed` line at all. This is the shipped commit measured, not a branch
measured.

### 5.2 The required checks on the merged pull request

`protect-main` requires seven checks, and the rule set is strict. All seven
passed on pull request #162's head `2178cbed`, run `47039588382` — six
jobs in the Actions run, plus SonarCloud, which is an external check
rather than a job:

| Required check | Conclusion | Duration |
| --- | --- | --- |
| Lint, types, build, tests, coverage, audit | **success** | 2.4 m |
| CodeQL static analysis | **success** | 1.5 m |
| Browser (desktop) | **success** | 30.5 m |
| Browser (tablet) | **success** | 15.3 m |
| Browser (mobile) | **success** | 48.5 m |
| V4 exact-build visual matrix and server provenance | **success** | 6.7 m |
| SonarCloud Code Analysis | **success** | — |

The `Browser (desktop)` job runs the whole end-to-end suite, not just
`routes.spec.ts`, on a production build. The cinematic launcher timing
assertion that failed once on an earlier head — `Expected < 520`,
`Received 536.1` — passed on this head in **7.1 s**. The bumped packages
(pglite, axe-core, oidc, postcss, connect, ws, Python) touch no
client-side animation timing, and the identical assertion passed on #161's
green run, so that failure was runner-load variance rather than a
regression. It was not re-baselined and the window was not widened.

### 5.3 The merge

| | |
| --- | --- |
| Pull request | #162 |
| Merge method | squash |
| Merge commit | `917bf510b5519f9fba6081af247cef038a7cea7a` |
| Merged at | 2026-12-03T05:54:30Z |
| Tree of the branch head `2178cbed` | `bf9de6d95510f8dcd8ec399cf6ebb208cf2acc7e` |
| Tree of the merged `main` | `bf9de6d95510f8dcd8ec399cf6ebb208cf2acc7e` — **identical** |

The tree comparison is the proof that the merge carried the branch and
nothing else: the squash commit reproduces the reviewed head exactly.

### 5.4 After the merge

The merge triggered `main`'s own CI run, and it is green on the merge commit
itself — not only on the pull request's head.

| Check on `main` at `917bf51` | Conclusion |
| --- | --- |
| Lint, types, build, tests, coverage, audit | **success** |
| CodeQL static analysis | **success** |
| Browser (desktop) | **success** |
| Browser (tablet) | **success** |
| Browser (mobile) | **success** |
| V4 exact-build visual matrix and server provenance | **success** |

| Check | Result |
| --- | --- |
| `qa/verify-dependency-closure.mjs --ref main` | **27 / 27** |
| Dependabot alert #37 | **fixed**, `fixed_at` 2026-12-03T06:05:20Z, not dismissed |
| All Dependabot alerts | 34 total, 34 fixed, **0 open** |
| The six pull requests | closed, each with a comment naming #162 and the merge SHA |
| The six Dependabot branches | still on the remote at their original commits |
| The branch's own pre-rebase head | preserved locally as `archive/branch/integration/dependency-closure-pre-rebase` |

The report's own merge was pushed to `main` too, and it passed the same
gate on its own commit `820170cb` — run `47078357656`, all six jobs
**success**. A documentation commit that broke the build would still be a
broken `main`, so the run is part of the evidence rather than a formality.

### 5.5 This report landed on top, and changed no product source

This report was merged into `main` **after** `917bf51`, so `main` moved
past the commit that was built and deployed. That was deliberate, and it
is not a gap in the evidence: what had to stay identical was the product
source, and it did.

| Claim | How it is decided | Result |
| --- | --- | --- |
| `main` contains the verified merge commit | `git merge-base --is-ancestor` | the current `main` contains `917bf51` |
| The product source on `main` is the source that was measured | the `src/` tree object on `main` is the same object as on `917bf51` | `339b5948a7e6da8a053b013b610925a6d6ce22a1` on both |
| Landing the report changed no product source | `git diff --name-only 917bf51 main -- src/ public/ bridge/ gateway/ scripts/ package.json package-lock.json` | **empty** |
| Every commit that descends from `917bf51` carries the measured product source | the `src/` tree object of each commit in `917bf51..main` | **every one of them** — checked, not counted |

The first merge of this report added 2 755 lines across seven files — the
report, three evidence files, the verifier and a `.gitignore` rule — and
removed two unused imports while narrowing one `.gitignore` rule from
`/audit/` to `/audit/*`. No product source, visual or behaviour changed.

So the deployments in §6 still serve exactly the tree that the visual
matrix, the browser suites and the production smoke measured. A later
commit that moved `main` past `917bf51` without touching those paths
would leave the evidence intact; a commit that touched them would not, and
the verifier would say so.

---

## 6. What is deployed, and what it was measured against

Every deployment this project has built from `main` since the verified merge
commit is the same product.

| | Measured | First report merge | Second report merge | Third report merge | Fourth report merge | Fifth report merge | Sixth report merge |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Deployment id | `dpl_EoNTTvhWnPWKxGNgC2g8T4vuYm6H` | `dpl_HMFGSyKFg8XDT1zvNUkCdutpmRnr` | `dpl_9NvuwPxPfqy7irRFt5K7JGWybcWV` | `dpl_3XM9phLLJW7FaM813C6kANvMHv7K` | `dpl_EFJ1c1bjUr6Euoa6gA2RziPdjVcn` | `dpl_56ZHLPqhdnSMcH7G71XmCZspFhBt` | `dpl_HdRassMyWNnWbZmGeHkCY3HneVC1` |
| Built from | `917bf510b5519f9fba6081af247cef038a7cea7a` | `820170cb27d55c69abd530313f96891148406f18` | `06376bb5c40fd671b4e428eda58e31c48ebd7018` | `a604abb57deec1c91cfe057aed06e390e449f9d5` | `8734c88f19e2a764d1cede18804a409331ce285b` | `851b3530b0a61b228c874ea2af36626bd69d2e58` | `04a141a5128af59a32ab3e2631168c117193485e` |
| `gitSource.ref` / `type` | `main` / `github` | `main` / `github` | `main` / `github` | `main` / `github` | `main` / `github` | `main` / `github` | `main` / `github` |
| Target | `production` | `production` | `production` | `production` | `production` | `production` | `production` |
| State | `READY` / `PROMOTED` | `READY` / `PROMOTED` | `READY` / `PROMOTED` | `READY` / `PROMOTED` | `READY` / `PROMOTED` | `READY` / `PROMOTED` | `READY` / `PROMOTED` |
| Created | 2026-12-03T05:54:36Z | 2026-12-03T09:40:30Z | 2026-12-03T12:37:07Z | 2026-12-03T13:37:29Z | 2026-12-03T14:41:57Z | 2026-12-03T17:44:59Z | 2026-12-03T19:57:00Z |
| `src/` tree | `339b5948a7e6da8a053b013b610925a6d6ce22a1` | **the same object** | **the same object** | **the same object** | **the same object** | **the same object** | **the same object** |

All of them carry the same five aliases: `https://knoux.store`,
`https://knoux-store.vercel.app`, `https://www.knoux.store`,
`https://knoux-store-vv-f7a2799f.vercel.app` and
`https://knoux-store-git-main-vv-f7a2799f.vercel.app`.

The later ones exist because this report landed on `main` — and landed
again, each time to correct something. That is expected, and §5.5 is the
proof that it changed nothing: their `src/` tree is the **same git object**
as the one that was measured, not merely the same contents.

### 6.0 The invariant, in a form that does not go stale

Landing a report advances `main`, and `main` builds a new production
deployment, so the number of deployments grows every time. Counting them
would make this report wrong every time it was corrected. So the report
states the property instead of the tally:

> **Every production deployment built from `main` since the verified merge
> commit carries the product source that was measured.**

The verifier enforces it on every run: it lists the project's production
deployments, keeps the ones whose commit contains `917bf51`, and requires
every one of them to have the `src/` tree object
`339b5948a7e6da8a053b013b610925a6d6ce22a1`. A deployment that changed the
product fails it, and the measurements in §5 and §6.1 would then describe a
site `main` no longer contains.

The verifier makes **no fixed count** of deployments either. An earlier
version of it asserted "at least three", and went stale the moment a
fourth was built — the same counting mistake, one level down, in the thing
that was supposed to prevent it. The claims are stated as properties and
the counts are read off the live state.

#### 6.0.1 The inventory is read to the end, not sampled

**The fifty was a page size, not a total.** An earlier version of the
verifier asked the Vercel API for the fifty most recent deployments and
treated that window as the project's history. It was not. The deployments
API states **no total at all**: its `pagination` object carries `count`,
`next` and `prev`, and nothing that says how many deployments the project
has. The number of deployments is the sum of every page, and a caller that
reads one page has read a window. The API's own default page size is
**twenty**; `limit=100` makes it a hundred. Either way the answer is a
window.

When the flaw was found on 2026-12-03, the window held **9** of the **34**
production deployments the project had built — and it held the right ones
by luck, because the API answers newest first and the interesting
deployments were the recent ones. The property was checked correctly over
the wrong set of records, and it would have stopped being checked correctly
the moment the deployment it depended on moved out of the window.

**The inventory is now read to the end.** The API hands out a cursor;
requesting the next page with it returns the next hundred records; the API
stops offering a cursor when there is nothing left. The verifier follows
that chain to its end and decides whether it got there.

The decision is not prose in the verifier. It is a program of its own —
`qa/deployment-inventory.mjs` — which takes the pages that were read as a
document and answers whether they are the whole history. It is a program
because a decision that takes a document as input can be tested against a
document that has been deliberately broken, and it is tested that way in
`tests/deployment-inventory.test.mjs`, **25 / 25**, with no network and no
dependency on this project's history:

| Synthetic history | Expected | Result |
| --- | --- | --- |
| 137 records over two pages, read to the end | complete | **passes** — 137 distinct records, no duplicates, the end reached |
| A deployment in a middle page | found | **passes** |
| A deployment on the **final** page | found | **passes** — the record a truncated inventory would never have seen |
| The same deployment listed on two pages | fails | **1 claim fails** — *every deployment was listed once* |
| A page requested with a cursor the API never offered | fails | **1 claim fails** — *the deployment inventory pages form one unbroken chain* |
| A document whose **first** page names a cursor | fails | **1 claim fails** — *the deployment inventory pages form one unbroken chain* — the read jumped into the middle of the history |
| A cursor that stops advancing | fails | **1 claim fails** — *the deployment inventory reached the end of the deployment history* |
| A page that could not be read | fails | **1 claim fails** — *every deployment inventory page was read* |
| An empty inventory | fails | **2 claims fail** — it is not the end of a history, and it covers nothing |
| A complete inventory, every deployment carrying the measured source | passes | **passes** — 137 covered, no wrong source |
| A complete inventory with one deployment on the final page carrying a different `src/` tree | fails | **1 claim fails** — *every covered production deployment carries the measured source* |
| A complete inventory with one deployment on the final page whose commit does not exist | fails | **1 claim fails** — *every production deployment's commit could be inspected* |
| A page that offers a cursor | usable | **passes** — the cursor is handed on to the next request |
| The API's own cursor is a number, and zero is a cursor | usable | **passes** — the cursor is handed on as text, so a zero cannot be dropped from the request |
| A response with **no** `pagination` object at all | fails | **1 claim fails** — *every deployment inventory page was read* — a malformed response is not the end of the history |
| A response whose `pagination` is null, or is not an object | fails | **1 claim fails** — the same claim |
| A response with no deployment list, or no object at all | fails | **1 claim fails** — the same claim |
| A next cursor that is a boolean, an object, an array or an empty string | fails | **1 claim fails** — the same claim — a cursor that is not a cursor ends nothing |
| A preview deployment | not production | **passes** — a preview is not a production deployment, and the property says nothing about it |

Two of those cases are the ones that used to pass, and both had to be
broken before the decision was honest:

- **A cursor that stops advancing is a pagination failure, not the end of
  the history.** The earlier verifier treated "the API offered no cursor"
  and "the API offered the cursor it was just given" as the same answer.
  They are not: the first means the history ended, the second means the
  pagination stalled. A stalled cursor now fails the end-of-history claim
  and nothing else, so the failure says exactly what went wrong.
- **A page that could not be read leaves the history incomplete.** The
  earlier verifier broke out of its loop and reported what it had. Now the
  unreadable page is counted and the inventory fails, because an inventory
  with a hole in it is not an inventory.
- **The chain has a start as well as a middle.** The first page is the one
  that was requested with no cursor at all. A document whose first page
  names a cursor jumped into the middle of the history, and everything older
  than that jump is missing without anything saying so — so it breaks the
  same claim a skipped page does.

**The reader no longer decides what one page means.** The completeness
decision above was sound while the reader that fed it was not. The reader
read `response.pagination.next`, and a response with **no `pagination` object
at all** produced the same `null` as a final page — so a malformed response
ended the read, and the inventory claimed to be the whole history. That is
the fail-open path the decision program exists to close, and it was open
even after the decision had been extracted: the decision was right and the
reader was handing it a lie.

So the rule now lives in the program, one page at a time, and the reader
asks it. `qa/deployment-inventory.mjs --decide-page <file>` takes one raw
API response and answers whether it is usable, whether it ends the history,
and which cursor to ask for next. The rule it applies is the one the API's
own answers force:

- a response is **usable** when it carries a deployment list and a
  pagination object;
- the **absence** of a `next` cursor — the key being absent, or present and
  null — and only that, means the end of the history;
- a `next` that is a number or a non-empty string is the cursor to ask for
  next, and it is handed back as text, because the API's own cursor is a
  number and a number that happens to be zero is falsy in a reader's
  conditionals — a cursor passed through unchanged could be dropped from
  the request, and the read would silently restart at the first page;
- a `next` that is a boolean, an object, an array or an empty string is not
  a cursor, and a page that carries one is not usable.

The verdict is a document, not an exit code: a caller never has to read a
failure out of a process's status. The live verifier reads every page
through this program, so the rule the CI tests are the rule the run obeys —
the two can no longer drift apart.

**What the count means, and why it is not in this report.** The provider
states no total, so the only honest way to say "how many deployments does
this project have" is to read every page and add them up — and the answer
is a snapshot of a history that moves. The run on 2026-12-03 read **394**
records. The run on 2026-12-04 read **393**: the same four pages, the same
unbroken cursor chain, the same 36 production deployments, the same 7
covered and the same 29 history — one record fewer among the previews.
The run that verified this report read **397**: the same four pages, the
same unbroken cursor chain, the same 36 production deployments, the same 7
covered and the same 29 history — four more records among the previews.
The provider states no total, so the report does not claim to know why:
what it can show is that the number moved while every number the property
depends on did not. Neither figure is a constant and neither is a
threshold. What the verifier decides is the **property** — did the read
reach the end of the history, unbroken and without duplicates — and the
counts are printed as evidence on every run.

**What the inventory contains.** On 2026-12-04 the full read was **4
pages**: 100, 100, 100 and 93 records, **393** in all, **0** duplicates,
and the API offered no cursor after the fourth. Of those, **36** are
production deployments — every one of them built from `main`, every one of
them `READY` / `PROMOTED` — and **357** are previews, which the API does
not label: their `target` is empty and their state is `READY` / `STAGED`.
The production deployments split by ancestry, not by counting: **29** are
older than the verified merge commit `917bf51` and carry older product
source on purpose, and **7** descend from it and are covered by the
property.

The two groups are counted live on every run and printed by the verifier as
evidence; this report does not write their number down as a threshold. A
deployment built since then changes those figures and nothing else — the
claims are properties, so the next deployment is covered without an edit
to this report or to the verifier.

#### 6.0.2 Nothing is cleared by omission

The earlier verifier dropped any deployment whose commit was missing from
the local clone, because `git merge-base --is-ancestor` fails for an
unknown commit and for a known non-descendant alike, and the two failures
were treated as the same answer. They are not: one means "not covered", the
other means "cannot tell". A deployment nobody can inspect was therefore
silently cleared and the check still passed.

Now a deployment whose commit cannot be inspected — even after asking the
remote for it — **fails** the check. The decision lives in
`qa/verify-deployment-invariant.mjs`, which takes the inventory as input
precisely so that it can be tested against an inventory that has been
deliberately broken.

#### 6.0.3 The verifier has been shown to fail

A verifier that has never been shown to fail is not known to be a verifier.
`qa/verify-closure-negative.tests.ps1` takes the live inventory, breaks it
twice, and runs the whole report verifier against each broken copy:

| Inventory | Expected | Result |
| --- | --- | --- |
| The real one | passes | **294 claims, 294 passed, 0 failed**, exit 0 |
| One deployment carrying a different `src/` tree | fails | **1 claim failed** — *every covered production deployment carries the measured source*, exit 1 |
| One deployment whose commit does not exist | fails | **1 claim failed** — *every production deployment's commit could be inspected*, exit 1 |

Only the claim under test fails in each case; the timestamps of the broken
deployments are set so that they do not displace the promoted deployment
and fail two claims instead of one.

The wrong-source case needed a commit that contains `917bf51` and carries a
different `src/` tree. **Every** commit that descends from `917bf51` carries
the same `src/` tree — the report merges changed no product source — so
there is no real commit that can stand for "a covered deployment with the
wrong source", and the test builds one with `git commit-tree`: an object
with the baseline as its parent and an older commit's content as its tree.
That creates an object and **no ref**: no branch, tag, index or
working-tree file is touched, nothing in the project's history changes, and
the object is unreferenced.

An earlier version of this paragraph said "the repository has **30** commits
that descend from `917bf51`". That number was wrong for `main` — where
there were **6** — and stale for the branch it was really about, and it
would have moved with every merge, in a report whose whole argument is
that a count is not a property. The count is gone and the property is
checked instead: *every commit that descends from the verified merge carries
the measured product source*.

`tests/deployment-invariant.test.mjs` proves the same decision in CI,
against a throwaway git repository built for the purpose, with no network
and no dependency on this project's history.

#### 6.0.4 The seventh deployment, and the evidence that was outside the repository

The sixth report merge landed on `main` as `04a141a5`, and `main` built
`dpl_HdRassMyWNnWbZmGeHkCY3HneVC1` from it. That deployment was measured
independently — 24/24 HTTP 200, 0 overflow, 0 page errors, 10/10
anonymous endpoints still refusing, verdict **PASS** — and the run wrote
its report **outside** the repository, at
`D:\Temp\opencode\production-smoke-20261203-1955\production-smoke.json`.

That was deliberate, and it was also a contradiction this report had to
resolve rather than explain away. Keeping the artifact outside the
repository avoided a cycle — commit the evidence, the merge builds a
deployment, measure it, commit that evidence, and the next merge builds
another deployment — but it left the repository claiming **six** committed
smokes while a seventh measurement existed only on a machine that will not
be this one. A report that counts its own evidence has to be able to say
where the evidence is.

So the seventh artifact is now committed, and the seventh deployment is
covered by the property without any constant being touched:

| | |
| --- | --- |
| The deployment | `dpl_HdRassMyWNnWbZmGeHkCY3HneVC1`, `READY` / `PROMOTED`, target `production`, ref `main` |
| Built from | `04a141a5128af59a32ab3e2631168c117193485e` |
| Its `src/` tree | `339b5948a7e6da8a053b013b610925a6d6ce22a1` — **the same object** as on `917bf51` |
| The measurement | 12 routes × 2 viewports = **24 / 24 HTTP 200**, **0 px** overflow, **0** page errors, **18** console entries (all of them the browser logging an expected refusal), **10 / 10** anonymous endpoints refusing with `401`, verdict **PASS** |
| The artifact | `qa/production/20261203-1955/production-smoke.json` |
| Its SHA-256 | `20eec828ffba45a5c6d8c036502f3cc0942a8b0c0ec8b269234bec2f8797a298` — of the committed blob, and of the file the run wrote |

**The artifact is a copy, byte for byte.** It was not reconstructed from
the run's output and it was not rewritten to suit a schema: the file was
copied out of the directory the run wrote it into, and its digest is the
same on both sides. The verifier checks that digest, so the committed copy
cannot quietly become a different measurement — and the original file is
still on disk where the run left it. The seven committed smokes share one
schema exactly, and the seventh differs from the first six only in the
commit it names, the measurements it took and the directory it lives in.

**A measurement is a sequence of bytes, and git was changing them.** This
repository is developed on Windows, where git's `core.autocrlf` turns a
text file's line endings into CRLF in the working tree. That is right for
source code and wrong for evidence: the committed artifact would stop being
the file the run wrote, its digest would change on every checkout, and the
check that says "this is the artifact, byte for byte" could not be made at
all. Three of the six older smokes already differed between their blob and
their working copy on this host, for exactly that reason.

A `.gitattributes` rule now names the evidence files and nothing else:

```
qa/production/**/production-smoke.json -text
```

It tells git to store and restore them exactly as they are, so the blob in
the repository and the file in the working tree are the same bytes, and the
digest keeps its meaning on every machine and every checkout. **No blob
changed**: the six older artifacts are bit-for-bit what they were, and the
seventh was already byte-identical to the file the run wrote. The verifier
checks the digest of the **committed blob** rather than of the working
copy, because the blob is the durable fact — the working tree is one
machine's rendering of it.

**A committed smoke is not what makes a deployment covered.** The property
in §6.0 is about the source a deployment carries, and the invariant decides
it from the inventory alone. The seventh deployment is covered because it
descends from `917bf51` and carries the measured `src/` tree — not because
a smoke was committed for it, and not because this report mentions it. A
deployment built after this report lands will be covered the same way,
with no smoke, no constant and no edit. The smokes are evidence about
specific deployments; the invariant is the property; conflating the two
is how a report ends up needing a smoke for every future deployment, and
that is the cycle this report refuses.

### 6.0.5 The eighth deployment, and a merge that touched no product source

The eighth deployment came from a different kind of merge than the seventh.
`636f876` is the squash of a pull request that changed **only** the closure
harness — the report, the inventory reader, the invariant reader, the
verifier, the inventory test, the evidence artifact and the end-to-end spec.
It touched no file under `src/`, `public/`, `bridge/`, `gateway/`, `scripts/`,
`package.json` or `package-lock.json`, so the product source it carries is
the same git object as the source that was measured:

| | |
| --- | --- |
| The deployment | `dpl_B54MeGTwRih2VvggX67uyiqn1w3t`, `READY` / `PROMOTED`, target `production`, ref `main` |
| Built from | `636f876b8af800cf7e13db363dc30a219f875ec1` |
| Created | 2026-12-04T13:04:42Z |
| Its `src/` tree | `339b5948a7e6da8a053b013b610925a6d6ce22a1` — **the same object** as on `917bf51` |
| Its aliases | the same five: `knoux.store`, `knoux-store.vercel.app`, `www.knoux.store`, `knoux-store-vv-f7a2799f.vercel.app`, `knoux-store-git-main-vv-f7a2799f.vercel.app` |
| The measurement | 12 routes × 2 viewports = **24 / 24 HTTP 200**, **0 px** overflow, **0** page errors, **18** console entries (all of them the browser logging an expected `401`), **10 / 10** anonymous endpoints refusing, verdict **PASS** |
| The artifact | kept **outside** the repository, at `D:\Temp\opencode\eighth-20261204-1315\production-smoke-20261204-1315\production-smoke.json` — SHA-256 `5d30d8cfca199fbe95bea94e62b8fb496e49eb3a1b59ac6ab02ab9cdad82a5cf` |

**Nothing was weakened to accommodate it.** The verifier was not edited, no
constant was moved, no threshold was lowered and no smoke was required: the
run against the live inventory, with this deployment in it, reported **294
claims, 294 passed, 0 failed** — the same count the seventh deployment
produced — and the invariant printed:

```
this run read 399 deployments, 37 of them production, 8 covered by the invariant, 29 history, 0 uncovered, 0 uninspectable, 0 carrying the wrong source
```

The `399` is the number of records the inventory reader paged to the end of
the history that day, the `37` the number of them that are production, the
`8` and the `29` the two groups the property splits them into. The eighth
deployment is in the covered group for one reason only: it descends from
`917bf51` and its `src/` tree is the measured object. It did not have to be
mentioned for that to be true, and this subsection is evidence about it
rather than the thing that makes it covered.

### 6.1 The production smoke test

`qa/production-smoke.mjs` measures the **published** site, not a local
server: status, heading, horizontal overflow, console errors, page errors
and failed responses, for twelve routes at a desktop and a mobile width,
plus the anonymous-read refusals, with a screenshot and a JSON report for
every measurement.

It has been run against every deployment in the table above, and against
the eighth in §6.0.5:

| | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | Run 6 | Run 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Expected commit | `917bf510` | `820170cb` | `06376bb5` | `a604abb` | `8734c88` | `851b3530` | `04a141a5` |
| Base | `https://knoux-store.vercel.app` | the same | the same | the same | the same | the same | the same |
| Routes measured | 12 × 2 viewports = 24 | 24 | 24 | 24 | 24 | 24 | 24 |
| Status | **24 / 24 HTTP 200** | **24 / 24** | **24 / 24** | **24 / 24** | **24 / 24** | **24 / 24** | **24 / 24** |
| Horizontal overflow | **0 px on every measurement** | **0 px** | **0 px** | **0 px** | **0 px** | **0 px** | **0 px** |
| Page errors | **0** | **0** | **0** | **0** | **0** | **0** | **0** |
| Console errors, all of them the browser logging an expected refusal | **18** | **18** | **18** | **18** | **18** | **18** | **18** |
| Anonymous read endpoints refusing | **10 / 10 HTTP 401** | **10 / 10** | **10 / 10** | **10 / 10** | **10 / 10** | **10 / 10** | **10 / 10** |
| Verdict | **PASS** | **PASS** | **PASS** | **PASS** | **PASS** | **PASS** | **PASS** |
| Report | `qa/production/20261203-0554/production-smoke.json` | `qa/production/20261203-0940/production-smoke.json` | `qa/production/20261203-1237/production-smoke.json` | `qa/production/20261203-1337/production-smoke.json` | `qa/production/20261203-1441/production-smoke.json` | `qa/production/20261203-1753/production-smoke.json` | `qa/production/20261203-1955/production-smoke.json` |

A deployment produced after this table was written is covered by the
property in §6.0, which the verifier enforces on every run.

**The sixth and seventh deployments, and the proof that the property
survives them.** The fifth report merge above landed on `main` as
`851b3530`, and `main` built `dpl_56ZHLPqhdnSMcH7G71XmCZspFhBt` from it —
the deployment the sixth smoke measured. The invariant was not changed to
accommodate it, and no constant anywhere was touched: the verifier was run
against the live inventory with that deployment in it and reported **264
claims, 264 passed, 0 failed**, with the covered group one larger than the
table records and every claim still green. The claims added since are
evidence about that one deployment — its id, its commit, its state — and
not a change to the invariant.

The seventh deployment (`dpl_HdRassMyWNnWbZmGeHkCY3HneVC1`, from
`04a141a5`) is the same story one step further, and it is the proof that
the property survives a deployment the report did not have to mention.
Nothing was edited to accommodate it: no constant, no threshold, no new
smoke requirement. The verifier reads the inventory, finds the deployment,
checks its ancestry and checks the `src/` tree it carries, and says so.
The run reports **294 claims, 294 passed, 0 failed**, and the invariant
prints:

```
deployments: 393   production: 36   covered: 7   history: 29   uncovered: 0   uninspectable: 0   wrong source: 0
```

Those counts are **evidence, not thresholds**. The `393` is the number of
records the pages returned that day; the `36` the number of them that are
production; the `7` and the `29` the two groups the property splits them
into. A deployment built since then changes them and changes no claim.

Both deployments were measured independently as well: 24/24 HTTP 200, 0
overflow, 0 page errors, 10/10 anonymous endpoints still refusing, verdict
**PASS**.

That is the point of §6.0 stated as a property rather than a number. The
next deployment will be covered the same way, and the verifier will say so
without this report or the verifier being edited.

**On the console errors.** An earlier version of this report said there
were none. The evidence said otherwise, and the earlier version was
wrong: every one of the **seven** runs records **18** console-error
entries, across four measurements — `/build` and `/build/pipeline`, at a
desktop and at a mobile width. Every one of them is the same message:

> `Failed to load resource: the server responded with a status of 401 ()`

That is the browser reporting the anonymous read endpoints refusing, which
is the behaviour this report calls a feature rather than a fault. The claim
worth making, and the one the verifier checks, is that **every** console
error is one of those refusals and that nothing threw: *every console error
is the browser logging the expected refusal* (0 exceptions) and *no smoke
recorded an uncaught page error* (0). A "0 console errors" row was never
true; it was a number nobody had measured.

The distinction the report keeps: **the endpoints refused, and the browser
logged the refusal.** Those are two different facts. The refusal is the
behaviour — ten endpoints, ten `401` responses, every run. The console
entries are the browser reporting those same refusals to the console. A
report that counted the console entries as errors, or that counted them as
zero, would be describing something other than what happened. The verifier
checks the console entries are *all* refusals and that **no** page error
was thrown anywhere: 18 of the first, 0 of the second.

The ten refusals are the point, not a limitation. They are why the signed
model catalogue is empty for a signed-out visitor: the read endpoints refuse
an anonymous caller, and a change that made them answer would be a security
regression that would look like a feature.

### 6.2 What the verifier decides about the deployment

The inventory claims come from `qa/deployment-inventory.mjs` and the
source claims from `qa/verify-deployment-invariant.mjs`; the verifier
turns each of their decisions into a claim of its own and fails if any of
them fails.

| Claim | How it is decided |
| --- | --- |
| Every deployment inventory page was read | the pages that could not be read are counted, and one unreadable page fails the inventory |
| The deployment inventory pages form one unbroken chain | the first page names no cursor, and each cursor the API offered is the cursor the next page was requested with |
| The deployment inventory reached the end of the deployment history | the API stopped offering a next cursor — and only that means the end |
| Every deployment in the inventory has an id | the `uid` of every record |
| Every deployment was listed once | the deployment ids in the inventory |
| The deployment inventory holds at least one deployment | the inventory that was read |
| The promoted deployment was built from a commit that contains `917bf51` | `git merge-base --is-ancestor` against the deployment's `gitSource.sha` |
| The promoted deployment carries the product source that was measured | the `src/` tree object of the deployment's commit is the same object as on `917bf51` |
| Every production deployment since the verified merge carries it | the same test, over all of them, by ancestry — with no fixed count |
| Every production deployment's commit could be inspected | `git cat-file -e` on each deployment's commit, after asking the remote for it |
| The deployment of this report exists, is production, and is promoted | the Vercel API for each deployment id above |
| The published site answers | an HTTP `HEAD` against `https://knoux-store.vercel.app` |
| Every committed smoke names a commit that carries the measured source | the `src/` tree of each smoke's `expectedSha` |
| Every console error is the browser logging the expected refusal | every console entry in every committed smoke |
| No smoke recorded an uncaught page error | every `pageErrors` array in every committed smoke |
| The seventh smoke artifact is the file the run wrote | the SHA-256 of the committed blob of `qa/production/20261203-1955/production-smoke.json` |

### 6.3 What CI decides, and what only the live verifier can decide

This is the boundary, stated plainly, because the two are different things
and a report that blurs them is claiming more than it checked.

**CI decides what the repository contains.** The `Verification` workflow
runs on every push and every pull request, and it is the merge gate: lint,
types, build, unit tests, coverage, dependency audit, dead-code analysis,
CodeQL, three browser projects against a production build, the exact-build
visual matrix, and the SonarCloud analysis. Seven required checks in all.
Everything it decides is decided **from the repository and from a build of
it**, with no access to the deployed site, to Vercel, or to a credential
of any kind.

**The live verifier decides what the deployment carries.**
`qa/verify-closure-report.ps1` is **not** in CI, and it cannot be. It
reads the Vercel deployments API, the GitHub API, the published site, and
the local git history. The repository holds **no secrets and no variables**
— `gh secret list` and `gh variable list` are both empty, at the
repository level and in all four environments — and the Vercel credential
that lets it read the inventory is a machine-local file in the operator's
own profile, not a repository secret. There is nothing for Actions to
authenticate with, and a workflow that carried the credential would be
publishing a token to every workflow in the repository.

**What CI does test of the live verifier's decisions.** The two programs
that make those decisions are ordinary source files, and their *decisions*
are tested in CI on every push:

| Program | What CI runs | What it decides |
| --- | --- | --- |
| `qa/deployment-inventory.mjs` | `tests/deployment-inventory.test.mjs` — 25 / 25 | whether the pages that were read are the whole history, and what one API response means |
| `qa/verify-deployment-invariant.mjs` | `tests/deployment-invariant.test.mjs` — 11 / 11 | whether every covered production deployment carries the measured source |

Both suites are hermetic: no network, no dependency on this project's
history, a throwaway git repository built for the purpose and removed
afterwards. So the logic CI cannot exercise live — the logic most likely
to go quietly wrong — is the logic CI does exercise, against inputs that
were deliberately broken.

**What only the live verifier can decide.** Whether the deployment the
project published right now carries the source that was measured; whether
the deployment history was read to its end; whether the published site
answers; whether the aliases point where they should; whether the
commits, branches and tags this report names are still where it says they
are. These need the provider and the network, so they are run by an
operator:

```
pwsh -File qa/verify-closure-report.ps1
```

It exits non-zero if any claim fails, and it prints every claim as
PASS/FAIL with the expected and the actual value.

**No fake-green workflow was created, and no permanently failing check.**
A workflow that ran the live verifier without a credential would fail on
every push and teach everyone to ignore a red X. A workflow that skipped
the live verifier when it could not authenticate would report success
without having verified anything. Both are worse than not having the
workflow. The honest arrangement is the one above: the gate checks the
repository, the operator checks the deployment, and the report says which
is which.

**On the network, and on the GitHub API's temper.** The verifier retries:
this host's connection to `github.com` drops, and the GitHub API answers
`502` from time to time — it did so on three separate reads during this
very run, and the first version of the retry left `gh run view` calls
unretried, so the verifier reported three false failures on a healthy
repository. The `gh` reads now go through a helper that retries on a
failed exit code *and* on the failure text, because `gh run view` answers
a failure with a non-empty message on stderr and a non-empty message is
not an answer. A verifier that reports a false failure when the network
hiccups is worse than no verifier, because it is a verifier people learn
to ignore.

---

## 7. Honest classifications

Every claim in this report is checked by `qa/verify-closure-report.ps1`,
which reads the live repository, the GitHub API, the Vercel API and the
evidence files this report cites, and prints PASS/FAIL per claim. It
currently reports **294 claims, 294 passed, 0 failed**.

It also checks that every evidence path this report names is both present
on disk and **committed in the same commit as the report**. A report that
points at evidence a checkout cannot find is a report that rots, and the
rot is invisible until someone needs it.

And it checks this report's own structure: that the eight sections are
numbered one through eight with no gaps, that every sub-section belongs to
a section that exists, and that every table's rows carry the same number of
columns. A heading lost in an edit leaves the numbers jumping — 3 then 5 —
and nothing else catches it, because the prose still reads perfectly well.
That is not hypothetical: it happened while this report was being written,
which is why the check exists.

And the verifier itself is tested. `qa/verify-closure-negative.tests.ps1`
runs the whole verifier against inventories that have been deliberately
broken, and requires it to fail; `tests/deployment-invariant.test.mjs` proves
the same decision in CI against a repository built for the purpose. §6.0.3
has the results. A verifier that has never been shown to fail is not known
to be a verifier.

| Item | Classification | Why |
| --- | --- | --- |
| Three reported "overflow" failures | **IMPLEMENTED_AND_VERIFIED** | Root-caused to a transport binding defect, fixed at the server invocation, reproduced as pre-existing at `19d1516`, and the route matrix measures 0 px overflow on every route at every width. |
| `/build` focus failure | **IMPLEMENTED_AND_VERIFIED** | A test defect, fixed in the assertion; every real focus stop shows a visible ring. |
| Four `browserContext.close: ENOENT` failures | **IMPLEMENTED_AND_VERIFIED** | Trace-writer collisions from concurrent runs sharing one artifact directory; each process now has its own. |
| `/work` accessibility timeout in the local gate | **NOT_VERIFIED** (environmental) | Passes in 2.9 s / 3.2 s / 3.0 s in isolation, timed out at 2.0 m under host load from an unrelated project's two dev servers. The timeout was not raised to hide it. |
| Polars 2.0 removals | **MERGED_AND_VERIFIED** | `read_csv_batched` and `pl.count()` replaced; the probe passes on both Polars generations; the code change is in `main`. |
| Gateway lock regeneration | **MERGED_AND_VERIFIED** | `gateway/requirements.lock` regenerated; a Docker-equivalent `--require-hashes` install resolves fastmcp 4.2.6 and httpx 0.29.0; `test_control` 2/2; `server.py` imports cleanly. |
| `ws` 8.23.0 / GHSA-37g9-w4hg-h9qr | **PUBLISHED_AND_RUNTIME_VERIFIED** | The lock resolves 8.23.0 with the registry's integrity hash; the advisory flipped to `fixed` on its own, not dismissed; the deployed site answers on the merged SHA and all ten anonymous endpoints still refuse. |
| Six Dependabot pull requests | **MERGED_AND_VERIFIED** | Every diff landed verbatim, the closure harness reads 27/27 out of the merged `main`, all six are closed with a comment naming the merge SHA, and their branches are preserved on the remote. |
| `traycer/*` archive tags | **IMPLEMENTED_AND_VERIFIED** | The work is in `main`; the two commits `amber-dolphin` held beyond `main` were re-landed by PR #137 one hour later. |
| `amber-dolphin.bundle` | **NOT_IMPLEMENTED** | No such file, ref or commit exists in this repository. |
| Preserved recovery and orphan refs | **IMPLEMENTED_AND_VERIFIED** | The 37 refs hold 205 distinct commits that `main` does not. 20 of those are not patch-equivalent to anything in `main`: 10 are real commits, each examined and found integrated, and 10 are stash snapshots carrying no source. The other 185 are patch-equivalent to `main`. |
| Stray parent `package-lock.json` | **IMPLEMENTED_AND_VERIFIED** | The warning it caused is gone, fixed at the config layer with a value Next.js already inferred. The file is left in place. |
| `qa-reconciliation-8f1dca6` | **NOT_IMPLEMENTED** | An empty directory. Nothing to recover. |
| `buildv3-parity` | **NOT_IMPLEMENTED** | Zero unique product code — every path under `src/`, `scripts/`, `tests/`, `supabase/`, `public/`, `security/`, `windows/` and `openapi/` also exists in `main`. Its 532 unique files under `references/` and 53 under `qa/` are visual source material and parity evidence, not product work. |
| `fix/e2e-transport-binding-and-closure` | **IMPLEMENTED_AND_VERIFIED** | The branch that carried the three fixes. All seven of its commits reached `main` through the squash in #162: 22 of the 25 files it touched are byte-identical on `main`, and the other three are files `main` has since moved past. `git cherry` reports the seven as not patch-equivalent, which is what a squash does — the tree comparison in §3.7 is the test that holds. |
| Stale `capture-matrix.json` | **PUBLISHED_AND_RUNTIME_VERIFIED** | Regenerated in full against the final head: 408 records, 0 non-200, 0 overflow, 0 page errors, 408/408 stylesheets byte-matched. The same tree is the one that was deployed. |
| Check-then-use race in the publish path | **IMPLEMENTED_AND_VERIFIED** | The read now goes through a descriptor; typecheck, lint and the 25 generated-project tests pass, and CodeQL records the finding as `fixed`. |
| `js/http-to-file-access` in the executor | **NOT_IMPLEMENTED** | A false positive: the receipt records the executor's response by definition, and the path is independently validated by `operationRoot`. |
| The other 25 open CodeQL alerts | **NOT_IMPLEMENTED** | Pre-existing (oldest 2026-09-29), 22 of the 25 in `qa/` and test files that are not shipped, no errors, and the required analysis check is green. Reported, not silently left. The two notes in the closure harness itself were removed by this report's merge and CodeQL recorded both as fixed, taking the count from 27 to 25. |
| Real provider E2E | **BLOCKED** | No authorised provider credentials are available in this environment. |
| Stripe real-payment verification | **BLOCKED** | No `STRIPE_SECRET_KEY` and no `STRIPE_WEBHOOK_SECRET`; live charges were not authorised. |
| Signed, trusted live model catalogue | **BLOCKED** | Returns 0 entries for a signed-out visitor because the read endpoints refuse an anonymous caller. That refusal is the correct behaviour and was not weakened — all ten anonymous read endpoints answer `401` in production. |
| Generated application execution, bridge pairing, deployment transitions | **BLOCKED** | These require a trusted executor and bridge service that is not available in this environment. |
| Production smoke on the published site | **PUBLISHED_AND_RUNTIME_VERIFIED** | 12 routes × 2 viewports on the published origin: 24/24 HTTP 200, 0 overflow, 0 page errors, 10/10 anonymous refusals honoured — run against every production deployment this phase produced up to this report's date, seven runs, all PASS, all seven artifacts committed. The console errors the browser reports are the anonymous refusals, and the verifier requires every one of them to be exactly that. The property that holds is stated in §6.0: every production deployment built from `main` since the verified merge carries the product source that was measured, and the verifier enforces it on every run rather than counting deployments. |
| The deployment inventory being the whole history | **IMPLEMENTED_AND_VERIFIED** | The pages are followed to the end of the cursor chain - 4 pages, 397 records, 0 duplicates, no cursor offered after the last - and the completeness decision is a tested program of its own, 25/25 against synthetic histories of more than fifty records and against malformed API responses. A stalled cursor, a skipped page, a first page that names a cursor, a response with no pagination metadata and an unreadable page each fail exactly one claim (§6.0.1). |
| The seventh deployment's evidence | **IMPLEMENTED_AND_VERIFIED** | The artifact was copied byte for byte out of the run that wrote it, its SHA-256 is `20eec828…`, the verifier checks that digest, and the original file is still on disk where the run left it (§6.0.4). |
| A live-verification workflow in CI | **NOT_IMPLEMENTED** | The repository holds no secrets and no variables, at the repository level and in all four environments, and the Vercel credential is a machine-local file in the operator's profile. A workflow without a credential would fail on every push; one that skipped the verification would report success without verifying anything. The live verifier is an operator-run command and the report says so (§6.3). The *decisions* it makes are tested in CI on every push. |

---

## 8. What was deliberately not done

- **No blanket `overflow-x: hidden`.** The three reported failures were
  transport failures; hiding overflow would have changed the product to
  silence a symptom that was never there.
- **No timeout was raised to make a flaky pass.** The `/work` timeout is
  reported as environmental with its isolated measurement.
- **No timing window was widened.** The cinematic launcher assertion failed
  once on runner load; it was left exactly as it was and passed on its own
  on the final head.
- **No approval gate was weakened.** The signed model catalogue still
  refuses an anonymous caller, because that refusal is the security
  boundary.
- **No CodeQL alert was dismissed.** The one alert that is a false positive
  is explained above and left visible, because dismissing an alert is not a
  code change and was not authorised.
- **No history was rewritten and nothing was deleted.** The preserved refs,
  the stash-shaped snapshots they hold, the archive tags, the sibling
  worktrees, the empty directory, the 798 MB scratch copy and the stray
  parent lockfile are all exactly as they were found. This repository has no
  `refs/stash` of its own — the ten stash snapshots are commits inside the
  preserved refs, and they are there. The branch's own pre-rebase head was
  kept reachable rather than force-pushed, and the six Dependabot branches
  that GitHub removed on close were pushed back at their **original
  commits**, not merely at a branch of the same name.
- **No credential was invented.** Provider, Stripe and executor paths are
  reported as blocked, with the missing credential named.
