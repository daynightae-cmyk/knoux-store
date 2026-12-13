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


## Owner-wide visual rules — ALL screens, agents and prompts (2026-12-13)

These are owner-mandated acceptance rules for every KNOUX Store screen, every agent/worktree implementing a screen, every screen-specific prompt, and every visual QA screenshot. They are not optional styling suggestions.

1. **The shared Build sidebar must be visible in every screen screenshot.** Desktop evidence must show the complete existing sidebar, including its brand/navigation context; never crop it out, hide it for a cleaner composition, place content over it, or replace it with a page-specific sidebar. At smaller widths, keep the existing responsive navigation visibly represented (compact rail or open drawer in the evidence). Do not redesign or duplicate the shared sidebar. Reserve its actual width before laying out page content. No page content may overflow beneath it, collide with it, or be clipped at either horizontal edge.

2. **Give panels and cards real breathing room.** Independent panels must not touch, overlap, merge visually, or look compressed. On desktop, target at least 16px between major panels/cards, 12–16px between stacked right-column sections, and 18–24px internal panel padding; use the established spacing scale and adjust responsively. In dense right columns (including registries, filters, inspector panels and status cards), use explicit grid/flex gaps, min-width: 0, safe wrapping and clear section hierarchy. Never solve crowding by shrinking text until it becomes unreadable.

3. **Keep the existing cosmic canvas visible.** Preserve the current section/page background and the surrounding cosmic/nebula atmosphere. The outer page/canvas must not become one large opaque card or boxed wrapper. Do not add a full-screen glass rectangle, full-page opaque gradient, or enclosing panel that masks the stars/nebula. Only individual content surfaces may use glass/panel backgrounds; maintain visible negative space between and around them.

4. **Use references as foreground composition guidance, not replacement page backgrounds.** Never set an entire screenshot/reference image as the page background or use its opaque background to cover the existing KNOUX canvas. Rebuild/use only the relevant foreground composition (panels, cards, devices, illustrations, light trails and decorative details) over the existing section background. When a reference contains a local background that is genuinely part of one component, confine that treatment to that component's own region; do not replace the global canvas. Preserve the current background already implemented for the section.

5. **Make the violet-and-gold edge atmosphere unmistakably visible.** Around the outer edges of the page content and key panels, provide intentional, visible violet nebula/smoke and warm gold/amber flame-like light, embers or luminous trails. It must be perceptible at the target screenshot size without obscuring labels, controls or data. Use the approved KNOUX violet/gold tokens and opacity derivatives; keep the effects behind content, clipped/contained to appropriate edges, layered and premium rather than random neon. Static layered gradients/pseudo-elements are preferred. Do not introduce expensive WebGL, animated filter stacks or uncontrolled particle systems. Respect prefers-reduced-motion.

6. **Screen evidence must prove these rules.** Every desktop before/after screenshot and reference comparison must include the full sidebar, visible cosmic canvas, uncluttered panel spacing and the edge atmosphere. Capture the entire viewport; do not crop away failed edges or the sidebar. At minimum compare 1670/1672×941 and a responsive viewport. Any failure is a visual defect to fix, not a reason to waive the rule.

7. **Reference content is not product truth.** Use reference images for composition, layout and art direction only. Do not copy fictional names, URLs, branches, commits, counts, model labels, provider statuses, tests, connection states, timestamps or other sample facts into the live UI. Every displayed state must come from the actual repository, registry, API or runtime.

### Mandatory instruction for every future screen prompt
Every screen-specific prompt must repeat these seven rules in its own acceptance section and name the exact approved reference file. A prompt that omits the persistent sidebar, cosmic background, breathing room, violet/gold edge atmosphere, or foreground-only reference rule is incomplete. Preserve all existing work and the established shared shell; screen-specific work must not silently redesign shared navigation or global geometry.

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
