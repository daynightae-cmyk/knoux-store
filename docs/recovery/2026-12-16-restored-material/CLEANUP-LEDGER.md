# Cleanup ledger — 2026-12-16 (executed)

**Status: executed.** The owner authorised immediate removal of paths whose content
was proven duplicate or regenerable. Nothing was deleted on the strength of its
name alone. Every removal below has a SHA-256 manifest in
`D:\Temp\opencode\kstore-forensics\cleanup-20261216\`.

Canonical checkout: `K:\Knoux Projects\KNOuX Store\Base`
Branch: `main` at `a564fb1` — tree identical to `origin/main` `a9c20ad`.
Production `https://knoux.store/api/version` reported `a9c20ad` before and after
the cleanup; `/`, `/store`, `/build`, `/proof-lab` returned HTTP 200.

## 1. Executed removals

| Path | Removed | Why it was safe | Evidence |
|---|---:|---|---|
| `Base/.audit-backups`, `.manus`, `evidence`, `repair` | 28 files, 0.15 MB | Byte-identical copies of `local-evidence/` already on `origin/main` | `duplicate-untracked-dirs.sha256.txt` |
| `Base/e2e/.artifacts/web-i18n-ar-desktop.png` | 1 file, 1.5 MB | Copied out first; SHA-256 matched (`8811af4b…`) | `e2e-web-i18n-ar-desktop.png` |
| `.worktrees/build-preview-workspace` | 1,278.8 MB | `0` unique commits; policy files already archived; ignored payload archived first | `build-preview-workspace-ignored.sha256.txt` |
| `.worktrees/free-ai-universe-isolated` | 306.9 MB | `0` unique commits; 42/42 FAU PNGs byte-identical to `Base/qa/fau-visual` | hash check recorded in the worktree manifests |
| `.worktrees/pristine-base-check` | 273.5 MB | Detached at ancestor `6d810ec`; no unique commits | worktree manifests |
| `_restored…/labs/KNOUX-PROOF-LAB/**/node_modules` | 10,329 files, 148.7 MB | Regenerable from the three preserved `package-lock.json` files | `proof-lab-node-modules.sha256.txt`, `proof-lab-lockfiles.sha256.txt` |
| `_merge-snapshot-20261215-0415/refs.bundle` | 292.2 MB | `git bundle verify` passed; 196/196 heads confirmed present in the local object store | `refs-bundle-heads.txt` |
| `knoux-store-backup-2026-12-15-studio-v2.bundle` | 288.8 MB | Same 196-head snapshot; 196/196 head objects present locally | `root-backup-bundle-heads.txt` |
| `Base/bridge/node_modules` | 592 files, 88.3 MB | Regenerable from `bridge/package-lock.json`; no process referenced it | `regenerable-caches.sha256.txt` |
| `Base/windows/obj` | 25 files, 11.6 MB | MSBuild intermediate output; source and `.csproj` preserved | `regenerable-caches.sha256.txt` |
| `refwork` duplicate files | 79 files, 46.0 MB | Content already in Base Git or duplicated inside `refwork`; 362 files / 294.7 MB remain | `refwork-duplicates.sha256.txt`, `preservation-set-duplicates.sha256.txt` |
| `_restored…/references` duplicate files | 103 of 109 files, 64.5 MB | Content in Base Git, `refwork`, or the worktree archive; 6 files / 5.1 MB remain | `restored-references-internal-dups.sha256.txt`, `preservation-set-duplicates.sha256.txt` |
| `_restored…/worktree-ignored` internal duplicates | 32 files, 19.4 MB | Same content repeated at other archived paths; 245 files / 146.7 MB remain | `preservation-set-duplicates.sha256.txt` |
| Empty `Base/e2e/.artifacts`, `.worktrees`, `GeneratedProjects` | 0 files | Empty directories only | — |

Measured free space on `K:`: **5.21 GB → 7.90 GB (+2.69 GB)**. The worktree
archive added 166.1 MB back, so the free-space delta is smaller than the raw
sum of removed trees.

## 2. What remains, and why

| Path | Size | Reason to keep |
|---|---:|---|
| `Base/.next` | 809.6 MB | **In use.** `BUILD_ID=NmVj5cyOwn61wMktlToqN`; PID `20328` serves the KNOUX app on port `3200`; `.next/dev/lock` is held, so deletion would break a live preview |
| `Base/.next-verify` | 146.4 MB | Served by `3205` (PID `20756`) and `3621` (PID `17108`) |
| `Base/node_modules` | 696.4 MB | Used by the running previews; shared target of the former worktree junctions |
| `Base/qa` | 1,017.4 MB | Visual QA evidence: `visual-parity` 677.5 MB, `build-parity` 177.1 MB, `production` 108.2 MB, `fau-visual` 33.1 MB |
| `Base/references` | 898.5 MB | Design/reference evidence used by the product |
| `refwork` | 294.7 MB / 362 files | Unique visual QA evidence after tracked-Git and cross-set dedupe |
| `_restored…/worktree-ignored` | 146.7 MB / 245 files | The only archive of the deleted worktree ignored payload (Base copies at the same paths differed) |
| `_restored…/labs` | 41.6 MB | Proof Lab source; separate application, not in Base |
| `_restored…/forensics` | 2.8 MB | Private incident transcripts; must not enter Git |
| `_restored…/finance` | 1.8 MB | Personal/financial invoice; must not enter Git |
| `_restored…/references` | 5.1 MB / 6 files | Remaining unique contact sheets and internal preview images |
| Root `*.png` assets | 74.2 MB / 49 files | Unique design assets not present in Base |
| `.qoder-input-images` | 23.3 MB / 15 files | Unique input assets |
| `_merge-snapshot-20261215-0415` | 0.7 MB | Ref/worktree inventory and status snapshots |

## 3. Git ref audit

- Local repository: 557 refs, 63 tags.
- The two bundles each carried the same 196 heads:
  - 52 reachable from `main`;
  - 144 not reachable from `main`, each backed by a live local ref;
  - 0 heads without a local ref or local object.
- Of those 196 refs: 15 matched `origin`, 176 were absent from `origin`, and 5
  pointed at older local commits than their `origin` counterpart. All 5 mismatches
  are expected (local `main` is the squashed-merge reconciliation; the other four
  branches are behind their remote heads).
- **No ref was deleted.** Every unique ref carries commits not in `main`; merged
  refs are already reachable from `main`, so deleting them would free no
  measurable space and would only remove recovery paths. The bundle files were
  removed only after every head object was confirmed in the local object store.

## 4. Worktree junction safety

`build-preview-workspace/node_modules` and `pristine-base-check/node_modules` were
junctions to `Base/node_modules`. Each junction was removed with `cmd /c rmdir`
before `git worktree remove --force`; the Base dependency tree stayed at 38,813
files. `git worktree list --porcelain` now lists only the canonical Base checkout.

## 5. Reference-pack preservation audit

`restored-manifests/KNOUX_BUILD_REFERENCE_RECOVERY_20261211.sha256.txt` contains
109 entries:

- 16 text/metadata entries are tracked in Git under
  `docs/recovery/2026-12-16-restored-material/reference-pack-20261211/`;
- all 30 `originals/` PNG hashes are present in Base or in the retained
  `refwork` / worktree-archive sets — **0 image hashes uncovered**;
- the remaining 6 files in `_restored…/references` are unique contact sheets and
  internal preview images.

The audit is why the 03:00 UTC bundle snapshot could be deleted without losing a
reference image.

## 6. Deferred and open

- `Base/.next` (809.6 MB) can be freed only after the port `3200` preview is
  intentionally stopped; re-check `.next/dev/lock` before any future attempt.
- `.next-verify` and `node_modules` stay while ports `3205` and `3621` serve.
- PR #202 remains open with three unique commits (`e165dde`, `d1ac907`,
  `4d77191`); it is stale and `DIRTY`, so it must not be merged wholesale.
- Owner security actions remain: remove the Desktop Commander connector from
  ChatGPT, unlink device `bfc99b9e-3da2-4f25-b6d5-f1a36e23be41`, rotate exposed
  credentials, enable 2FA.
- No branch, worktree, stash, reflog, or object pruning was performed.

## 7. Regeneration commands

```powershell
# Base dependencies (when previews are stopped)
npm ci

# Next.js build / verify output
npm run build
npm run verify

# Proof Lab dependencies
npm ci --prefix _restored-from-K-root-20261216/labs/KNOUX-PROOF-LAB
npm ci --prefix _restored-from-K-root-20261216/labs/KNOUX-PROOF-LAB/app/server
npm ci --prefix _restored-from-K-root-20261216/labs/KNOUX-PROOF-LAB/app/web

# Bridge helper
npm ci --prefix bridge

# Windows helper
dotnet build windows/KnouxBuild.Desktop.csproj
```
