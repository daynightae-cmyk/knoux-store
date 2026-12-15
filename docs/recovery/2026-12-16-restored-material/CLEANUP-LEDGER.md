# Cleanup ledger — 2026-12-16

**Status: proposal only. Nothing on this page has been deleted.**

Disk pressure at the time of writing: `K:` 5.2 GB free of 48 GB, `C:` 8.2 GB,
`D:` 4.9 GB. That is why cleanup matters, but every path below is either
regenerable, already preserved in Git, or explicitly withheld for owner review.

Rule applied: a path may only be removed after its unique content has been
compared, preserved (or proven reproducible), and the merge it belongs to has
been verified on `origin/main`. No bulk delete command is proposed.

## A. Regenerable build output (safe after the running Preview/build stops)

| Path | Files | Size | How to regenerate |
|---|---:|---:|---|
| `Base/.next` | 4,451 | 801.6 MB | `npm run build` / `next dev` |
| `Base/.next-verify` | 2,888 | 146.2 MB | `npm run verify` |
| `Base/node_modules` | 38,813 | 696.4 MB | `npm ci` |
| `_restored-from-K-root-20261216/labs/KNOUX-PROOF-LAB/**/node_modules` | 10,329 | ~180 MB | `npm ci` inside `app/server` and `app/web` |

Do not remove `.next` while a dev server is running from `Base`; check the
owning process first.

## B. Extra worktrees (1,859.2 MB)

| Worktree | Size | Branch state | Unique content |
|---|---:|---|---|
| `.worktrees/build-preview-workspace` | 1,278.8 MB | merged, `0 ahead / 0 behind` | 2 policy files → archived |
| .worktrees/free-ai-universe-isolated | 306.9 MB | merged, 0 ahead / 0 behind | 3 policy/handoff files plus shared QWEN prompt archived; 42 screenshots match Base local QA; all 7 metrics blobs already exist in origin/main and are not unique |
| `.worktrees/pristine-base-check` | 273.5 MB | detached `6d810ec`, ancestor of `main` | 1 policy file → archived |

Unique contents are preserved under `worktree-residue/` with hashes. Removal
would be `git worktree remove <path> --force` plus `git worktree prune`, and
requires owner approval because it discards the modified working trees.

## C. Recovery archives on disk

| Path | Files | Size | Assessment | Proposal |
|---|---:|---:|---|---|
| `_merge-snapshot-20261215-0415` | 229 | 292.9 MB | `refs.bundle` (292.2 MB) is a backup of every branch ref; all branches are also on `origin` | Verify with `git bundle verify` and compare refs, then owner decides whether to keep the bundle as a second copy |
| `_restored-from-K-root-20261216` | 10,750 | 337.3 MB | Holds withholding material: 37 unique reference images (50 MB), the paid invoice (1.8 MB), 8 forensic transcripts (2.8 MB), the Proof Lab source (archived in Git as a 357 KB zip) | **Keep.** Only the Proof Lab `node_modules` and `.odt`/`.zip` binaries inside it are removable, and they are a small share |
| `refwork` | 441 | 340.7 MB | Ad-hoc visual QA evidence across 13 folders; the 3 Free AI Universe baseline captures are now in Git | Per-folder review before any removal; not covered by this proposal |
| `D:\Temp\opencode\kstore-restore-20261216` | 12 | 2.7 MB | Original manifests + verification copies | Keep until the merge and production check are closed |
| `D:\Temp\opencode\kstore-preserve` | 315 | 5.3 MB | Staging copy of the archived material | Removable **after** the repository copy is verified identical |
| `D:\Temp\opencode\kstore-forensics` | 3 | 6.5 MB | Content index (57,539 files) and scan results | Keep as audit evidence |
| `C:\Users\day night\Downloads\KNOUX-v0.2.2-REPAIR__KNOUX-PROOF-LAB-v0.2.2.zip` | 1 | 56.6 MB | Historical v0.2.2 package; the incident report says its `.env` and signing key were exposed | Keep for incident reference; never extract into the repository |

## D. Never delete without a replacement

- `_restored-from-K-root-20261216/finance` — personal/financial data.
- `_restored-from-K-root-20261216/forensics` — private transcripts.
- `_restored-from-K-root-20261216/labs/KNOUX-PROOF-LAB/.env`, `var/keys`, `private/` — secrets and the incident report; rotation is still pending.
- `_restored-from-K-root-20261216/references/.../originals` and `PACKAGE/_reference_archive` — 37 unique images (50 MB) not in Git.
- `_merge-snapshot-20261215-0415/refs.bundle` — until `git bundle verify` passes and every ref is confirmed on `origin`.

## E. Expected recovery if approved

| Step | Frees |
|---|---:|
| Remove the three worktrees | ~1.86 GB |
| Remove `Base/.next` and `.next-verify` | ~0.95 GB |
| Remove `Base/node_modules` (reinstall before next build) | ~0.70 GB |
| Remove `_merge-snapshot/refs.bundle` after verification | ~0.29 GB |

Total upper bound ≈ **3.8 GB** on `K:`. No step in this ledger has been executed.
