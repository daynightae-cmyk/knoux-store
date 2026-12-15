# Cleanup report — 2026-12-15

Scope: `K:\Knoux Projects\KNOuX Store\Base` only. No other repository, worktree,
global tool, or process was touched.

**Nothing was deleted.** The reason is recorded below and it is a safety result,
not an omission: the brief's §6.1 safe list, applied literally with
`git clean -fX`, would have destroyed the owner's local secrets file and
1,295 reference files.

---

## 1. The safe list was printed, not executed

`git clean -ndX` (dry run, prints only, deletes nothing) reports **2,806 paths**:

| Group | Paths | What it is |
|---|---|---|
| `references/` | 1,295 | Generated QA captures under `references/*/qa/` (the directory also holds 537 **tracked** owner originals, which the dry run does not list) |
| `qa/` | 1,288 | `qa/build-parity/**` — the earlier visual evidence the `qa/visual-parity/README.md` explicitly says not to delete — plus generated run output |
| `e2e/` | 97 | Playwright per-run artifacts |
| `Production/` | 34 | Build output with a space in the name |
| `scripts/` | 10 | Generated scripts |
| `supabase/` | 3 | CLI scratch |
| `.abacusai-bot/`, `.autohand/`, `.manus/` | 3 | Other agents' tool directories |
| `.measure-*.mjs` | many | One-off measurement scripts left by earlier agents |

**`git clean -fX` was not run.** Two entries in that list are prohibited by §6.2
("Never delete: … `.env*` … anything under `qa/visual-parity/` or other evidence
folders"):

- `.env.local` (2,245 bytes) — real local configuration and secrets.
- `qa/build-parity/**` and `references/*/qa/**` — the owner's visual evidence.

`AGENTS.md` also states: *"Never use git reset --hard, git clean, stash-drop or
force-push as shortcuts."* A blanket `git clean -fX` is exactly that.

### Items that may be reclaimed, on the owner's word

| Path | Size | Regenerable | Recommendation |
|---|---|---|---|
| `.next/` | 919.8 MB | Yes — `npm run build` | Stale build from the default dist dir; the live build is `.next-verify`. **The single biggest reclaimable item on the volume.** |
| `.next-verify/` | 218.7 MB | Yes | Live build of the current head. Needed until the gate finishes; reclaimable after. |
| `*.tsbuildinfo` (12 files) | 2.1 MB | Yes | Typecheck cache. |
| `e2e/.artifacts-*` | varies | Yes | Per-run Playwright output. |

Free space on `K:` during this session: **1.80 GB → 1.57 GB**. A production build
writes ~220 MB, so headroom is the binding constraint on this volume (risk R2 in
`docs/studio-v2-progress.md`).

---

## 2. Untracked work — triaged, not deleted (§5.3)

693 untracked files were present when this session resumed. They were **committed**
in one honest commit, `dfc9f09`, not quarantined and not removed:

| Group | Files | Size | Decision |
|---|---|---|---|
| `qa/visual-parity/**` | 643 | 2.2 MB | Committed. Regenerable capture manifests (`run.json`, `capture.json`, `assets.json`) written by the maintained harness. |
| `qa/forensic-audit-20261215/**` | 41 | 3.6 MB | Committed. The forensic audit's own evidence: desktop and mobile route screenshots, `results.json`, and the capture script. |
| `qa/fau-visual/**` | 7 | < 0.1 MB | Committed. Free AI Universe visual metrics. |
| `docs/FORENSIC_REPOSITORY_AUDIT_20261215_AR.md` | 1 | 31 KB | Committed. |
| `docs/free-ai-universe/FORENSIC_EXTERNAL_EVIDENCE_20261215.md` | 1 | 4 KB | Committed. |
| `qa/visual-parity/axe-probe.mjs` | 1 | 6 KB | Committed. The harness used to measure axe violations against the live build. |
| `.manus/mcp-results/mcp-run-*.json` | 1 | 1 KB | **Ignored, not committed.** Third-party tool cache; it changes on every external call and belongs to the tool, not to this repository. Added to `.gitignore`. |

The 679.8 MB figure reported for `qa/visual-parity/` is the **tracked** portion
(537 reference files and the curated capture PNGs that the repository already
carries). The untracked remainder was 2.2 MB.

---

## 3. Misleading or stale items — listed, not removed (§6.4)

| Item | Why it is misleading | Evidence | Proposed action |
|---|---|---|---|
| `docs/studio-v2-progress.md` referenced a phase plan for work that had not started | It did not exist before this session; the brief requires it as the handoff file | — | Created, with an explicit "Phase 1–9 not started" line |
| The brief's §6.1 safe list includes `.env*` territory | `git clean -ndX` lists `.env.local`; running §6.1 literally would delete local secrets | `git clean -ndX` output above | Never run `git clean -fX` here; clean by explicit path list only |
| `qa/build-parity/**` is git-ignored but is the owner's earlier evidence | `qa/visual-parity/README.md`: *"Do not rename, move, overwrite or delete that earlier evidence."* | `git check-ignore` output above | Keep ignored and keep on disk; never sweep it |
| `references/*/qa/**` is git-ignored while `references/**` originals are tracked | A blanket ignore of `references/` would hide owner originals from git | `git ls-files references` → 537 tracked files | Leave the ignore rules as they are; do not widen them |
| `docs/FORENSIC_REPOSITORY_AUDIT_20261215_AR.md` was untracked | A report with no repository history reads as unsourced | `git status` before `dfc9f09` | Committed alongside its screenshots |
| Stale `.next/` build (919.8 MB) | It is a build from an older head and is mistaken for the live output | `.next/BUILD_ID` vs `.next-verify/BUILD_ID` timestamps | Reclaim on the owner's word (§6.1 permits it); not reclaimed here |

---

## 4. Processes (§6.5)

Started and stopped by this session:

| Action | PID | Command |
|---|---|---|
| Started | 18332 | `next start -p 3450 -H 127.0.0.1` (pre-merge reference server) |
| Started | 10208 | `next start -p 3451` (visual capture server) |
| Started | 3696 | `next dev --webpack --port 3411` (the Base preview named in `AGENTS.md`) |
| Started | 2812 / 17164 | Full desktop Playwright gate and the server it owns on port 3469 |
| Stopped | 6316 | A leftover `next start` from a previous, interrupted gate run of this same session on port 3466. It belonged to this session and was holding the port the gate needed. |

Left running, not touched: the `YaRasoolAllah` server on port 3000, the `vite`
dev server on 3199, the `opencode` desktop-commander bridges, and the
`nvidia-mcp` helpers. None of them belong to `knoux-store`.

---

## 5. Preserved, deliberately

- 11 registered git worktrees, including `.worktrees/free-ai-universe-isolated` — the owner override says to keep it until every unique item is compared and retained.
- `stash@{0}` — `wip-marketplace-controls-agent-work-2`, an earlier agent's in-progress work. Never dropped, never applied.
- The unmerged branches `fix/auth-callback-public-origin`, `recover/catalog-on-main`, `recovery/software-universe-bafc4ba`.
- The 693 untracked files, now committed rather than discarded.
