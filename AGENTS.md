## Base44 dev environment

- **Run:** `docker compose -f docker-compose.base44.yml up -d` — starts the Next.js 16 dev server (Turbopack) on port 3000 from the cloned source with live reload.
- **No external credentials required to boot.** Supabase public credentials (URL + publishable key) are hardcoded as defaults in `src/lib/supabase/config.ts`. Optional integrations (contact webhook, EXA, domain registrars) degrade gracefully when unset.
- **Dev-only security header relaxation:** `src/lib/security/headers.ts` opens `frame-ancestors` to `*` and omits `X-Frame-Options` in development so the Base44 preview iframe (a different origin) can embed the app. Production keeps the strict `SAMEORIGIN` policy.
- **allowedDevOrigins:** `next.config.mjs` adds `3000-$BASE44_PUBLIC_HOST_SUFFIX` to `allowedDevOrigins` so Next.js allows the preview origin's dev asset/HMR requests. `BASE44_PUBLIC_HOST_SUFFIX` is passed via compose `environment:`.
- **Node 24** required (`.nvmrc`). The compose uses `node:24` base image with bind-mounted source; `node_modules` and `.next` are anonymous volumes to avoid host/platform conflicts.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Owner-directed feature: KNOUX FREE AI UNIVERSE

For any task implementing, modifying, reviewing, testing or activating the KNOUX FREE AI UNIVERSE section, read these project-owned instructions before editing:

1. `docs/free-ai-universe/README.md`
2. `docs/free-ai-universe/MASTER_EXECUTION_BRIEF.md`
3. `docs/free-ai-universe/ARCHITECTURE_AND_DATA_MAP.md`
4. `docs/free-ai-universe/IMPLEMENTATION_STAGES.md`
5. `docs/free-ai-universe/REFERENCE_MANIFEST.json` and every approved image under `docs/free-ai-universe/references/`.

**Execution ownership is unified:** one agent must deliver each complete vertical slice with its data/schema, server/API behavior, visual design, frontend interaction, real integration, responsive states and tests together. Do not split backend/coding and visual/UI into separate agents or leave a backend-only handoff.

Preserve the existing KNOuX Store shell, canonical AI registry, Provider Catalog, Provider OS, encrypted credential vault, routing/runtime, authentication, all untracked work, previews, worktrees and reference evidence. Extend existing architecture; never create a competing provider/model registry, vault or application shell.

The five images are owner-approved design references only. Their visible provider counts, free labels, quota values, countries, locations, user details and activity are NOT production facts. Never copy them into live data. Verify every free-plan claim and geographic fact from real evidence. Treat the exact Jomine 2.0 identity/integration as unverified until found in current source and deployment; do not guess that it is Gemini.

Start from the real Preview and perform the preservation/Git audit described in the master brief. Do not claim PASS, working, live, free, 24/7 or production-ready without the relevant test/runtime evidence.


## Isolated execution lock — KNOUX FREE AI UNIVERSE

This repository is the isolated feature worktree. Before any feature work, read the root `ISOLATED_WORKSPACE_HANDOFF.md` and `QWENWORK_NEW_PROJECT_AND_TASK.md`, then all files under `docs/free-ai-universe/`.

The only authorized working root is:
`K:\Knoux Projects\KNOuX Store\.worktrees\free-ai-universe-isolated`

The only authorized feature branch is:
`feat/free-ai-universe-isolated`

Do not edit or run builds from:
- `K:\Knoux Projects\KNOuX Store\Base`
- `K:\Knoux Projects\KNOuX Store\.worktrees\market-agents-integration`
- `K:\Knoux Projects\KNOuX Store\Providers-QA`
- any other worktree.

Port 3000 and port 3400 belong to existing work. Use only port 3411 for this feature Preview. Never stop/restart an existing task, scheduled task or preview.

The node_modules directory is a junction to Base for space conservation. Do not run npm install/ci, mutate shared dependencies or update package files. Use installed dependencies only; report any unavoidable new dependency before changing it.

Do not modify Qwen Work global model/provider/security preferences. This feature runs in its own Qwen Work personal project with exactly this working directory. Use This computer and task-level Default Permissions. Never register the Store parent or other worktrees as additional working directories.

One agent owns the complete implementation. Every feature slice includes design, frontend, backend, data, API wiring, responsive behavior and tests together. No separate backend/UI agent split.

Do not merge, cherry-pick or copy source files into Base while the existing Market/Agents task or PR #205 is active. Later integrate only after its merge is verified, using a separate PR and regression checks.
