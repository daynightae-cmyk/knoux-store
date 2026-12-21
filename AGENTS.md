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


## Owner-wide visual rules — all screens, agents, prompts and evidence (owner instruction, 2026-12-13)

These are owner-mandated acceptance rules for every KNOUX Store screen, every visual agent, every screen-specific prompt and every visual-QA capture. They are fixed reference-identity requirements, not a ban on creative implementation choices; they must not block unrelated backend, infrastructure or maintenance work.

1. **The shared Build sidebar must be visible in every screen screenshot.** Desktop evidence includes the complete existing sidebar and brand/navigation context. At smaller widths, keep the current responsive navigation visibly represented as a compact rail or open drawer. Do not redesign or duplicate the shared sidebar. Reserve its actual width before laying out content. No page content may overflow beneath it, collide with it or be clipped at either horizontal edge.
2. **Give panels and cards real breathing room.** Independent panels must not touch, overlap, merge visually or look compressed. On desktop, target at least 16px between major panels/cards, 12–16px between stacked right-column sections and 18–24px internal panel padding; use the established spacing scale and adjust responsively. In dense right columns, use explicit grid/flex gaps, `min-width: 0`, safe wrapping and a clear hierarchy. Never shrink text until it becomes unreadable.
3. **Keep the existing cosmic canvas visible.** The outer page/canvas must not become one large opaque card or boxed wrapper. Do not add a full-screen glass rectangle, full-page opaque gradient or enclosing panel that masks the stars/nebula. Only individual content surfaces may use glass/panel backgrounds; preserve visible negative space around them.
4. **Use references as foreground composition guidance, not replacement backgrounds.** Never set an entire screenshot/reference image as the page background or use its opaque background to cover the existing KNOUX canvas. Rebuild/use only the relevant foreground composition over the existing section background. A local reference background belongs only inside the component where it is genuinely part of the design.
5. **Make violet-and-gold edge atmosphere unmistakably visible.** Around outer page edges and key panels, provide intentional violet nebula/smoke and warm gold/amber flame-like light, embers or luminous trails. Keep it perceptible at target screenshot size without obscuring labels, controls or data. Use approved KNOUX tokens and opacity derivatives; keep effects behind content, layered and premium rather than random neon. Prefer static gradients/pseudo-elements, avoid expensive WebGL/animated filter stacks/uncontrolled particles, and respect `prefers-reduced-motion`.
6. **Screen evidence must prove these rules.** Every desktop before/after screenshot and reference comparison includes the full sidebar, visible cosmic canvas, uncluttered spacing and edge atmosphere. Capture the full viewport; do not crop away a failing edge or the sidebar. At minimum compare 1670/1672×941 and one responsive viewport. Any failure is a visual defect to fix, not a reason to waive the rule.
7. **Reference content is not product truth.** Do not copy fictional names, URLs, branches, commits, counts, model labels, provider statuses, tests, connection states, timestamps or other sample facts into live UI. Every displayed state must come from the actual repository, registry, API or runtime.

Every screen-specific prompt must repeat these seven rules in its acceptance section and name the exact approved reference file. Preserve the existing shared shell and approved Home areas unless the owner explicitly authorizes a structural change.

## Visual quality guidance

- Preserve the established KNOUX identity, shared navigation and working page structure unless the task explicitly calls for changing them.
- Use approved references as visual guidance; do not copy fictional data or replace the product's global canvas blindly.
- Aim for clear hierarchy, readable content, responsive layouts, useful spacing and polished visual details. Choose the visual treatment that best fits the specific screen rather than enforcing one composition everywhere.
- Capture representative desktop and mobile evidence when visual work is in scope. Do not block unrelated implementation on screenshot format or decorative effects.
- Treat reference content as design input, never as proof of live product data.

## Canonical repository execution — existing local main only (owner instruction, 2026-12-16)

- Inspect the relevant live preview/runtime and task-scoped Git state before editing. Keep inspection proportional; unrelated historical branches, sessions and worktrees are not startup blockers.
- Canonical coding checkout: `K:\Knoux Projects\KNOuX Store\Base`, on the existing local `main`. Do not create or switch coding work to another branch, worktree, clone or project copy.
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

## Owner delegation (2026-12-19)

Owner FINAL ORDER: the executing agent is the owner's fully authorized executor for
delivery runs in this repository. Within the canonical checkout it may create and
switch a delivery branch (for example `audit-fix/2026-12-19`), commit, push branches,
open and update pull requests, resolve merge conflicts, fix CI and tests, merge pull
requests through the repository's allowed GitHub method, sync local `main` with
`origin/main`, and verify the resulting SHA — without asking the owner or waiting
for owner approval. This dated delegation supersedes conflicting procedural
restrictions above (including the single-local-main branch restriction in the
2026-12-16 section) for those delegated runs. All product, security, data-integrity
and testing safeguards remain in force: never force-push shared branches, never
disable or weaken required checks or protections to manufacture a pass, never commit
secrets or `.env.local`, and never claim success without direct evidence.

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
