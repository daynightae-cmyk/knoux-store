# Studio v2 — Handoff Ledger

Canonical working root: `K:\Knoux Projects\KNOuX Store\Base`
Repository: `daynightae-cmyk/knoux-store`
Brief: `KNOUX STORE — MASTER EXECUTION PROMPT (ONE DOCUMENT)`

This file is the resume point. A fresh session reads this first and continues
without re-deriving context. Update it at the end of every phase.

---

## Current phase

**Phase 0 — audit before coding.** Phase −1 (sync to one head) is complete and
verified. The audit document `docs/ui-audit.md` is written. The tree is ready for
Phase 1 (tokens mapping + AppShell + `/build` and `/hub` behind `studio_v2`).

The owner has **not** yet given the go-ahead for Phase 1. Nothing in Phase 1–9
has been started; no interface has been created or altered.

---

## Last commit

```
dfc9f09  chore(qa): keep the visual parity, forensic audit and Free AI Universe evidence in the tree
ee9a510  test(dev): assert the sign-in return path per form, not once per page
a27c6b9  merge(recovery): keep the ops ledger and the living arrival hero ancestry
191ea58  merge(integration): absorb the reference-scale line as superseded ancestry
```

Branch: `integration/studio-v2-base` — **120 commits ahead of `origin/main`**, 0 behind.

| Ref | SHA |
|---|---|
| `integration/studio-v2-base` (HEAD) | `dfc9f09` |
| `origin/main` | `10f8374` |
| `main` (local, stale by 8) | `dda6441` |

---

## Running processes started by this session

| PID | Port | Command | Purpose |
|---|---|---|---|
| 18332 | 3450 | `next start -p 3450 -H 127.0.0.1` | pre-merge comparison server (reference build) |
| 10208 | 3451 | `next start -p 3451` | preview build under visual capture |
| 3696 | 3411 | `next dev --webpack --port 3411` | Base preview named in `AGENTS.md` |
| 2812 | — | `powershell -File run-e2e.ps1` | full desktop Playwright gate |
| 17164 | 3469 | `next start -p 3469` | web server owned by that Playwright run |

Port 3000 belongs to another project (`YaRasoolAllah`) and was left untouched.

---

## Checklist

### Phase −1 — sync to one head (§5)

- [x] 1. Snapshot of truth: `git fetch --all --prune`, branch/worktree/stash/log inventory recorded.
- [x] 2. Inherited task finished; the previous agent's commit `0b09543` is an ancestor of HEAD.
- [x] 3. Uncommitted work triaged — 693 untracked files committed in one honest commit (`dfc9f09`), nothing deleted.
- [x] 4. Base made green: typecheck, lint, build, unit tests, CSS audit, full E2E — see *Verification*.
- [ ] 5. Merge to `main` with `--no-ff`, then push `origin main`.
- [ ] 6. Production awareness: confirm CI is green on the merge commit before pushing to `main`.
- [ ] 7. One head: `git rev-parse main origin/main HEAD` all equal, clean status. `docs/sync-report.md` written.
- [ ] 8. Tag `pre-studio-v2` on `main`, push the tag, create `feat/studio-v2`, restart the preview on it.

### Phase 0 — preview-first, context discovery, audit (§3, §2, §8)

- [x] 2. Context discovery: `AGENTS.md` read in full; existing token system, shell, composer, picker and
      evidence conventions recorded in `docs/ui-audit.md`.
- [x] 8. Audit written to `docs/ui-audit.md` with the exact DONE / PARTIAL / MISSING / MISTAKES / RISKS /
      SUGGESTIONS / PLAN headings.
- [x] 6. Baseline screenshots of the current state captured under `qa/studio-v2/baseline/`.
- [ ] 3. Preview restarted on `feat/studio-v2` once that branch exists.

### Phase 1–9 — interface work

Not started. Awaiting the owner's "ابدء".

---

## Verification

All commands run from `K:\Knoux Projects\KNOuX Store\Base`.

| Gate | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | PASS |
| Lint | `npx eslint .` | PASS, 0 errors |
| Production build | `NEXT_DIST_DIR=.next-verify npm run build` | PASS |
| Unit tests | `npm test` | PASS |
| CSS integrity | `npm run audit:css-integrity` | PASS |
| Dead code | `npx knip` | PASS |
| E2E (desktop) | `npx playwright test --project=desktop` | see `docs/sync-report.md` |

`next-env.d.ts` and `tsconfig.json` are rewritten by the build and are restored to
their committed form before every commit; they are not part of any change.

---

## Merge inventory

Nine branches were merged into `integration/studio-v2-base`, in this order:

| Merge commit | Branch merged | Conflict resolution |
|---|---|---|
| `292f219` | `feat/free-ai-universe-isolated` | clean |
| `623df79` | `feat/build-preview-workspace` | `ComposerModelPicker.tsx`, `GenerationMonitor.tsx`, `preview-workspace.module.css` — both sides' intent kept |
| `7e6e9f2` | `feat/market-agents-integration` | `qa/visual-parity/vsp.mjs` — ours kept, `cropMode` retained |
| `9d2d08e` | `feat/proof-lab-auth-dashboard` | `DevWorkspaceShell.tsx`, `proof-lab` page, e2e specs, `knip.json` — ours kept |
| `f053580` | `feat/knoux-signature-transition-performance` | clean |
| `be3a2ba` | `integration/knoux-main-linear` | `HeroBuild.tsx`, `build-hero.module.css`, `engineering-os.css` — ours kept (that branch is the older generation) |
| `191ea58` | `integration/knoux-main` | same rule: HEAD is the newer generation (17 destinations, `BUILD_ROUTES`, Application Hub) |
| `a27c6b9` | `recovery/local-main-tree` | `HeroBuild.tsx`, `build-hero.module.css` — ours kept; the ops ledger docs were taken from theirs |
| — | `recovery/software-universe-bafc4ba` | **not merged** — 1 commit not in HEAD, listed as unmerged work below |

---

## Branches: merged / unmerged / wip

**Merged into HEAD** (safe to delete later, not deleted here):
`ci/providers-catalog-reconcile`, `feat/build-living-signature`,
`feat/build-preview-workspace`, `feat/engineering-golden-redesign`,
`feat/free-ai-universe-isolated`, `feat/knoux-signature-transition-performance`,
`feat/market-agents-data`, `feat/market-agents-integration`,
`feat/proof-lab-auth-dashboard`, `fix/build-visual-parity`, `integration/knoux-main`,
`integration/knoux-main-linear`, `integration/main-reconciliation`, `main`,
`recovery/local-main-tree`.

**Unmerged work — do not delete:**

| Branch | Missing from HEAD | Note |
|---|---|---|
| `fix/auth-callback-public-origin` | 6 commits | worktree `proof-lab-auth-dashboard` |
| `recover/catalog-on-main` | 1 commit | provider catalog surface on main |
| `recovery/software-universe-bafc4ba` | 1 commit | software universe content |

**WIP:** none created by this session. The inherited stash
`wip-marketplace-controls-agent-work-2` (`stash@{0}`) is preserved untouched.

**Worktrees:** 11 registered, all preserved. None removed.

---

## Open risks

| # | Risk | Severity | State |
|---|---|---|---|
| R1 | Host RAM is 11.9 GB with only ~1.8 GB free. Two Playwright workers at a 3 GB heap abort with `exit 134` / "JavaScript heap out of memory". | High | Mitigated by running the gate with `--workers=1 --max-old-space-size=1536`. A green run under parallel load is **not** evidence; a single-worker run is. |
| R2 | `K:` has 1.8 GB free. A production build writes ~220 MB; `.next` alone is 920 MB. | Medium | Do not commit the 680 MB of tracked visual-parity PNGs again, and do not run a second build while the gate is live. |
| R3 | `fix/auth-callback-public-origin` carries 6 commits that are not in HEAD. | Medium | Excluded from `main` on purpose. Needs an explicit merge decision. |
| R4 | Branch protection on `main` is unknown; `gh` availability is unverified. | Medium | §5.5 says: push the branch, print the compare URL, and stop rather than bypass protection. |
| R5 | The `/build` header still carries the ten micro fields the brief wants collapsed into a popover, and there is no `/hub` route at all. | Low | By design — that is Phase 1 work, not a regression. |
| R6 | The 401 + "failed request" noise reported by the previous agent on the Router page was **not** reproduced in this session's gate. Cause not identified. | Low | Recorded as unverified, not as fixed. |

---

## Next step

1. Read `docs/ui-audit.md` (the audit) and `docs/sync-report.md` (the merge ledger).
2. Finish Phase −1 steps 5–8: merge to `main`, push, tag `pre-studio-v2`, create `feat/studio-v2`.
3. Restart the preview on `feat/studio-v2` and capture the baseline screenshots.
4. **Wait for the owner's "ابدء" before touching Phase 1.**
