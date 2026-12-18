# Recovery record — restored KNOUX material and local evidence (2026-12-16)

This directory is the Git-tracked proof of a read-only forensic pass over every
KNOUX Store candidate path, plus the compact parts of the recovered material that
are safe and useful to version. The bulky payloads stay on disk and are covered by
SHA-256 manifests in `restored-manifests/`.

Canonical repository: `K:\Knoux Projects\KNOuX Store\Base`
Canonical integration branch: `main`

State at the time of this record:

| Fact | Value |
|---|---|
| Local `main` | `16e2a128e3e429ce888bdb537c8d3fe4c9c94327` |
| `origin/main` | `2328883bd18c3bae9b2c553d73ca4c74b0ae1240` |
| Divergence | 169 ahead, 0 behind |
| Delivery PR | #221 `deliver/r2-repair-integration`, head `16e2a12` |
| Absorbed PR | #220 `integration/studio-v2-base`, head `d09724a` |
| Preserved design PR | #202 `feat/engineering-golden-redesign`, head `4d77191` (3 commits not in `main`) |

## 1. What was recovered, and whether it was already in Base

Every restored folder was hashed file-by-file (SHA-256) and compared against a
complete content index of the Base working tree (57,539 files / 48,586 distinct
contents). Transfer integrity was checked separately against the original
manifests: zero bad or missing hashes.

| Material | Files | Bytes | Matched in Base | Verdict |
|---|---:|---:|---:|---|
| `labs/KNOUX-PROOF-LAB` | 10,623 | 196,398,959 | 0 of 153 source files | **UNIQUE, never merged** |
| `labs/references/KNOuX-Proof-Lab-ref` | 2 | 3,156,010 | 0 | **UNIQUE** |
| `forensics/KNOUX_DUAL_PROJECT_FORENSIC_EXTRACTION_2026-12-11` | 8 | 2,924,071 | 0 | **UNIQUE** |
| `references/KNOUX_BUILD_REFERENCE_RECOVERY_20261211` | 109 | 149,410,799 | 37 files / 17 contents | **PARTIAL — 72 files unique** |
| `finance/KNOUX_Ahmed_Al_Hamidi_Invoice_2026` | 7 | 1,836,063 | 0 | **UNIQUE** |

Proof Lab composition: 10,329 of the 10,623 files are `node_modules`; 294 sit
outside it; after excluding `node_modules/`, `var/`, `dist/` and `*.map`, 153
source files remain. No path or blob from the standalone project exists anywhere
in the repository's Git objects, branches, PRs or `main`.

The Store's own Proof Lab (`src/app/build/proof-lab`, `src/lib/proof-lab`,
`src/app/api/build/proof-lab`) is a **different implementation**. The standalone
project is a Fastify + React + PostgreSQL application (`knoux-proof-lab` v0.3.0).
It is archived here as a reference implementation; it is **not** wired into the
Store app and its tests were **not executed** during this recovery.

## 2. Other candidate paths

| Path | Files | Finding |
|---|---:|---|
| `_merge-snapshot-20261215-0415` | 229 | Recovery snapshot: `refs.bundle` (306,381,110 bytes), per-worktree patches, stash patch. Preserved on disk; no import needed. The stash content is already in `main` (its target `MarketplaceControls` signature matches the current `section` prop implementation). |
| _merge-snapshot.../worktrees/11-Providers-QA/untracked | 177 | 169 file blobs already exist in origin/main; 8 blobs have no exact remote match. All 8 paths exist in current Base: 3 are byte-identical to current main and 5 are older/alternate versions beside newer current implementations. Historical snapshot retained; no overwrite/import. |
| `_merge-snapshot.../worktrees/01-Base/untracked/docs` | 3 | Historical reports; copied to `historical-reports/`. |
| `.worktrees/build-preview-workspace` | — | Branch fully merged (`0 ahead / 0 behind`); only policy-text edits. |
| .worktrees/free-ai-universe-isolated | — | Branch head is an ancestor of current local main. Five distinct policy/handoff texts are archived. Of 49 qa/fau-visual files, 42 screenshots match Base local QA; all 7 metrics blobs are already in origin/main and are not unique. |
| `.worktrees/pristine-base-check` | — | Detached `6d810ec`, ancestor of `main`; one policy edit. |
| `refwork/free-ai-universe-baseline-20261213` | 3 PNG | Unique screenshots; copied to `references/free-ai-universe-baseline-20261213/`. |
| `D:\Temp\opencode\proof-data` | 9 JSON | Unique Proof Lab v0.3.0 data snapshot; copied to `proof-lab-proof-data/`. |
| `D:\Temp\opencode\generated-proof-79dc28d7` | 8 | Generated static-app output, operation state `cancelled`. Repro-buildable; not imported. |
| `C:\Users\...\manus-video-editor` cache | 1,921 | Third-party ManusCut addon cache. The `proof-*` names are Hyperframes template **directories**, not KNOUX source. Not imported. |
| `C:\Users\...\Downloads\KNOUX-v0.2.2-REPAIR__KNOUX-PROOF-LAB-v0.2.2.zip` | 1 | Historical v0.2.2 package; the restored tree is the newer v0.3.0 implementation. Preserved on disk. |

## 3. What this commit versions

- `proof-lab-standalone-v0.3.0.zip` - 123 files, 357,639 bytes: server and web
  source, database migrations/seed/data, scripts, fixtures and tests, plus the
  v0.2 specification files. No `.env`, no `private/`, no `var/`, no
  `node_modules`, no `dist`, no build archives.
  Round-trip verified: 123/123 entries, 0 mismatches against
  `proof-lab-standalone-v0.3.0.sha256.txt`.
  It is stored as an archive, not as an extracted tree, on purpose: the Store's
  `tsc --noEmit` includes `**/*.ts` and `eslint .` runs across the repository,
  so a foreign TypeScript tree under `docs/` would be judged by the Store's
  gates instead of being preserved as reference material.
- `proof-lab-proof-data/` - the 9 unique v0.3.0 JSON snapshots (models, tasks,
  runs, results, passports, dashboard, chain, verify, meta).
- `reference-pack-20261211/` - the text part of the V5 reference pack: manifests,
  reference matrices, execution briefs and the curation script.
- `local-evidence/` - the R2 repair report, T12-T15 evidence files, the audit
  backup patches and the Manus MCP result, all byte-identical copies.
- `historical-reports/` - cleanup, studio-v2 progress and UI audit reports from
  the 2026-12-15 snapshot.
- `restored-manifests/` - the five original SHA-256 manifests for the restored
  folders (1,362 KB), so the on-disk payloads remain verifiable from Git.
- `forensics-2026-12-11.sha256.txt` and `finance-2026-12-16.sha256.txt` - hashes
  only, for material deliberately withheld (see below).
- `references/proof-lab-standalone/` - the two unique Proof Lab reference images.
- `references/free-ai-universe-baseline-20261213/` - the three unique Free AI
  Universe baseline screenshots.
- `worktree-residue/` - the five distinct policy/handoff texts from the three
  extra worktrees, archived with hashes. The seven `metrics.json` candidates
  are **not** archived as unique: their exact Git blobs already exist in
  `origin/main`, and the 42 screenshot files have byte-identical counterparts
  in Base local QA.
- `CLEANUP-LEDGER.md` - sizes, ownership and regeneration path for every
  cleanup candidate. Proposal only: **nothing in it has been deleted**.

## 4. What was deliberately NOT committed, and why

The repository is **public**. These items are preserved on disk with verified
SHA-256 manifests, not published:

| Item | Reason |
|---|---|
| `KNOUX-PROOF-LAB/.env`, `var/keys/`, `private/` | Real secrets and a private incident report. The report contains no secret values, but it is marked PRIVATE and names credential files. Rotation is still **pending owner action**. |
| `forensics/.../` 8 documents | Private chat/agent transcripts, including authored user messages. Hashes are in `forensics-2026-12-11.sha256.txt`. |
| `finance/.../` invoice | Personal and financial data (name, email, phone, paid invoice). Hashes are in `finance-2026-12-16.sha256.txt`. |
| Reference originals (30 manifest entries) and contact sheets | Design originals; large binaries. The 2026-12-16 dedupe moved the surviving copies into `refwork/references`, Base, or the worktree archive; the 109-entry manifest audit reports 0 uncovered image hashes. The 16 text entries are tracked under `reference-pack-20261211/`. See `CLEANUP-LEDGER.md` §5. |
| `.odt` and `.zip` historical packages | Binary duplicates of the extracted text specs; preserved on disk and covered by the Proof Lab manifest. |
| `node_modules`, `dist`, `var/evidence`, Playwright output | Regenerable build output. |

## 5. How to verify

```powershell
# 1. Restored folders against their manifests
Get-Content docs/recovery/2026-12-16-restored-material/restored-manifests/KNOUX_PROOF_LAB.sha256.txt |
  ForEach-Object { ... }   # compare SHA-256 per path; result recorded as 10,623/10,623 OK

# 2. The archived source zip
Expand-Archive docs/recovery/2026-12-16-restored-material/proof-lab-standalone-v0.3.0.zip -DestinationPath $env:TEMP\kpl
Get-Content docs/recovery/2026-12-16-restored-material/proof-lab-standalone-v0.3.0.sha256.txt

# 3. The withheld material
Get-FileHash <path> -Algorithm SHA256   # compare with the .sha256.txt files above
```

Verification already performed during this recovery: all five restored manifests
matched with **zero bad or missing hashes**; the source zip round-tripped with
**zero mismatches**; the archived reference images and Proof Lab references match
their recorded hashes.

## 6. Security follow-up (owner action, not performed here)

`private/SECURITY-INCIDENT-REPORT.md` records that a private signing key and
environment files were exposed in the v0.2.2 archive and that `kpl-2026-01` is
registered as `REVOKED`. The rotation checklist is still open: provider keys named
in the exposed environment files and any cloud tokens derived from them must be
revoked/rotated by the owner. No secret value is reproduced in this repository.

## 7. Scope boundary

- This record does **not** claim the standalone Proof Lab runs. Its tests require
  a disposable PostgreSQL instance and were not executed.
- This record does **not** change the Store's Proof Lab, Free AI Universe, auth,
  commerce or visual code.
- `PR #202` remains preserved and open: three commits (`4d77191`, `d1ac907`,
  `e165dde`) are not in `main`. It is not merged here because it is `DIRTY` and
  carries a separate visual scope.

## 8. Verification log (2026-12-16)

| Check | Command basis | Result |
|---|---|---|
| Base full-tree index | The original PowerShell exclusion expression was over-escaped inside single quotes; this is a full filesystem index and includes dependency/build folders such as node_modules and .next. Those paths must be filtered by path during comparisons. | 57,539 files, 48,586 distinct contents |
| origin/main exact-blob audit | Candidate files compared by raw Git blob SHA-1 against all blobs reachable from the remote main ref. | 2,897 distinct blobs |
| Restored transfer integrity | the five original manifests vs the moved folders | 5/5 manifests, zero bad or missing hashes |
| Standalone archive round-trip | `Compress-Archive` then `Expand-Archive`, per-file SHA-256 | 123/123 files, 0 mismatches |
| Secret scan of staged material | patterns for `sk-…`, private-key headers, `AKIA…`, `ghp_…`, JWT-shaped strings | 0 hits |
| `.gitignore` reachability | `git check-ignore -v` per new path | images re-included by two explicit exceptions; **not** a blanket un-ignore |
| Withheld material | hashes only | `forensics-2026-12-11.sha256.txt`, `finance-2026-12-16.sha256.txt` |

The index is a superset of the tracked tree: a file that is **not** found in it
is absent from Base on disk, which makes every `UNIQUE` verdict conservative. A
**match**, however, may point at local untracked QA output rather than at a Git
blob; the `origin/main` blob audit exists to separate those two cases, and it is
why the seven worktree `metrics.json` files were reclassified as non-unique.

Two exception lines were added to `.gitignore` for exactly these folders:

```
!/references/proof-lab-standalone/*.png
!/references/free-ai-universe-baseline-20261213/*.png
```
