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

**Shared execution ownership:** Agents may collaborate directly in the same Base checkout and current branch. Delegate independent design, UI, backend, data, API, visual QA and test tasks as useful. Coordinate file ownership to avoid conflicting writes; an integration owner verifies the complete result.

Preserve the existing KNOuX Store shell, canonical AI registry, Provider Catalog, Provider OS, encrypted credential vault, routing/runtime, authentication, all untracked work, previews, worktrees and reference evidence. Extend existing architecture; never create a competing provider/model registry, vault or application shell.

The five images are owner-approved design references only. Their visible provider counts, free labels, quota values, countries, locations, user details and activity are NOT production facts. Never copy them into live data. Verify every free-plan claim and geographic fact from real evidence. Treat the exact Jomine 2.0 identity/integration as unverified until found in current source and deployment; do not guess that it is Gemini.

Start from the real Preview and perform the preservation/Git audit described in the master brief. Do not claim PASS, working, live, free, 24/7 or production-ready without the relevant test/runtime evidence.


## Visual quality guidance

- Preserve the established KNOUX identity, shared navigation and working page structure unless the task explicitly calls for changing them.
- Use approved references as visual guidance; do not copy fictional data or replace the product's global canvas blindly.
- Aim for clear hierarchy, readable content, responsive layouts, useful spacing and polished visual details. Choose the visual treatment that best fits the specific screen rather than enforcing one composition everywhere.
- Capture representative desktop and mobile evidence when visual work is in scope. Do not block unrelated implementation on screenshot format or decorative effects.
- Treat reference content as design input, never as proof of live product data.

## Flexible execution and preservation policy

- Inspect the relevant live preview/runtime and task-scoped Git state before editing. Keep inspection proportional; unrelated historical branches, sessions and worktrees are not startup blockers.
- Use the existing checkout/branch by default. Create or use a separate branch/worktree when it materially improves isolation, parallel work or safe delivery; do not create duplicates or abandon unique work.
- Parallel agents may collaborate when file ownership and integration are coordinated. Prevent conflicting writes, not parallelism itself.
- Preserve dirty, untracked, stashed, detached and worktree-only contributions until their contents and ancestry are checked. Never overwrite unique work or replace newer source with an older implementation.
- Preserve the existing application shell, canonical AI registry, Provider Catalog, Provider OS, encrypted credential vault, routing/runtime and authentication. Extend existing architecture rather than creating competing systems.
- Stage only reviewed paths. Do not use destructive cleanup, hard resets, force pushes, mass restores, branch/worktree deletion or object pruning as shortcuts.
- Run relevant tests and report actual exit codes. Commit and push through the safest available route; use a PR when repository policy requires it. Verify the resulting remote commit and CI before claiming delivery.
- Retain essential safeguards for secrets, authentication, data integrity, destructive database changes, deployments, paid services and irreversible external actions.
- Remove redundant process gates and task-irrelevant acceptance checks when they do not protect correctness, security or data. Visual requirements must not block unrelated backend, infrastructure or maintenance work.
- Clean only task-specific regenerable outputs after successful verification. Preserve evidence, user files and unresolved contributions.
- Keep status factual: no mock success, invented state, or PASS/merged/production claims without direct evidence.
- Inspect process ownership before restarting or stopping any preview/server.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
## VISUAL_R3 — permanent constitution (owner instruction, 2026-12-16)

This section supersedes the rejected VISUAL_R2 visual PASS claims for the two
primary screens: Project Hub and Build Studio / Preview on `/build`.

- **C1 — Zero scroll, zero silent clipping.** No page, section or major panel
  scrolls. Distribute with `grid`, `fr`, `clamp()` and container queries. Under
  pressure: 3→2→1 columns, reduced padding, tabs/rail/drawer for secondary
  surfaces, and pagination for lists. Never delete a primary element and never
  shrink text below 12px. `overflow:hidden` is never used to hide live content.
- **C2 — Violet/gold edge smoke on every page and section.** Implemented by
  `src/components/build/r3/EdgeSmoke.tsx`: pre-composed static gradients, one
  static turbulence grain at ≤12% opacity, `contain:paint`, `pointer-events:none`,
  optional 24–40s transform/opacity drift, fully stopped under reduced motion.
  Panels use a 1px brand border, 24px/80px brand shadows and a 10% inset text
  highlight; the primary panel adds a 30% gold touch.
- **C3 — Reference composition ≥98% (composition, not pixels).** Each screen has
  a region map in `qa/visual-parity/region-maps/`. Every live region carries
  `data-region`. Score = mean IoU of matching regions; SSIM is measured on a
  418×235 blurred copy. Missing reference bitmaps are reported Unverified —
  never silently substituted or scored as a PASS.
- **C4 — Data truth.** All numbers and names in references are decorative. The
  live UI reads the adapter, Git, activity, receipts and registries. Zero states
  are shown honestly; no invented file, stage, sha, progress or success.
- **C5 — Sigil Warp between surfaces.** Header, sidebar, footer and background
  remain mounted; only the content region changes. Exit 120ms fade+98%, enter
  160ms 102%→100%, one violet→gold light path in the reading direction, 220–
  320ms total when warm. A real load keeps a panel-sized skeleton with a small
  label beside the Sigil. The "SECTION N / KNOuX" box is removed. Reduced motion
  is a 120ms fade only.
- **C6 — The seven owner laws above remain in force.** Visible shared sidebar,
  ≥16px panel gaps, cosmic canvas, reference as foreground guidance only,
  visible edge glow, full-viewport evidence, reference facts are not truth.
- **C7 — No claim without measurement.** Every claim is `Verified` (measurement
  file attached) or `Unverified`. `PASS` means an empty violations list from
  `qa/visual-parity/audit-r3.mjs` on both screens at all eight sizes.

**Instrument.** `node qa/visual-parity/audit-r3.mjs <outDir>` writes screenshots
and `_results.json`; exit 0 is the only permitted visual PASS. The R2 report's
PASS for these two screens is void.
