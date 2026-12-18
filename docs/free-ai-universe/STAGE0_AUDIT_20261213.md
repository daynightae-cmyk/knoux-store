> ARCHIVED HISTORICAL RECORD — 2026-12-14. This file describes the previous isolated-worktree workflow and is evidence only; it is not a current instruction. All active work runs from Base on the shared branch. Follow AGENTS.md and the updated ISOLATED_WORKSPACE_HANDOFF.md.

# Stage 0 — Isolated Forensic Baseline

Date: 2026-12-13

## Isolation
- Execution root: `K:\Knoux Projects\KNOuX Store\.worktrees\free-ai-universe-isolated`
- Branch: `feat/free-ai-universe-isolated`
- Initial feature HEAD: `062acb8ef649b04b2f4c067927304987832a0fca`
- Existing worktrees were inventoried. No worktree was opened or edited outside the isolated root.
- Reserved listeners remain untouched: 3000 PID 14720 and 3400 PID 18668.
- Dedicated preview target: 3411.

## Repository and preservation
- The isolated worktree is clean before feature edits.
- `node_modules` is a junction/shared dependency tree; no install or package mutation was performed.
- Existing worktrees and branches remain present.
- Existing Provider OS, provider catalog, model registry and vault architecture were identified and preserved.
- No secret value or credential was read or copied.

## Architecture findings
- Canonical pages: `/build/providers`, `/build/ai/models`.
- Canonical APIs: `/api/build/ai/providers`, `/api/build/ai/models`, `/api/build/provider-os`.
- Provider OS requires authentication for workspace persistence.
- Canonical model API distinguishes STATIC, CACHED_LIVE and LIVE projections; `catalog.free=null` means unknown.
- No exact Jomine 2.0 identifier was found in the preparation source scan. It remains unverified and is not assumed to mean Gemini.

## Reference evidence
- All five owner-approved images are present at 1672x941.
- `REFERENCE_COPY_VERIFICATION.json` records all five copies as verified.
- Reference data is design-only. No screenshot metric or provider/free label is treated as production fact.

## Stage 0 gate
- Baseline documented.
- Existing port ownership was not altered.
- Feature implementation can proceed on the isolated branch.
