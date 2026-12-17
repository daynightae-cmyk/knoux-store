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

## Canonical execution — local main only (owner update 2026-12-16)

- Canonical working root: `K:\Knoux Projects\KNOuX Store\Base`. The only coding checkout and branch is this existing checkout on local `main`.
- Do not create, switch to, or continue coding on feature, integration, recovery, detached, or other branches; do not create additional worktrees, clones, or project copies.
- Existing remote PR branches may be used only as delivery transport when repository protection requires a PR. Reuse the already-existing PR/ref; do not move day-to-day implementation into that ref or create another coding branch. Return to local `main`.
- At task start, inspect the real Preview and its owning process, then perform a bounded task-scoped Git preflight: root, remote, local branch/HEAD, fetched `origin/main`, tracked and untracked changes, relevant stashes/worktrees, active agents touching the target, and relevant PR/CI state.
- This is not an exhaustive startup lock. Do not freeze safe, non-conflicting work because unrelated historical branches, sessions, artifacts, or worktrees remain. Preserve and ledger them; continue work that does not overlap.
- Treat every dirty, untracked, stashed, detached, or worktree-only contribution as valuable until content and ancestry comparisons prove otherwise. Never overwrite or copy an older isolated implementation over newer `main` source.
- Keep the existing Build, Market, Proof Lab, Providers, and Free AI Universe implementations and their unique evidence. Do not delete old worktrees or raw evidence as part of this policy update.
- Parallel agents may collaborate only with explicit, disjoint file ownership. Do not allow concurrent edits to the same files or duplicate work. Do not impose a repository-wide one-agent limit.
- Stage exact reviewed paths only. Never use `git add -A`, `git reset --hard`, destructive `git clean`, mass restore, force-push, stash drop, branch/worktree deletion, reflog expiry, or object pruning as a shortcut.
- Run the relevant real tests and capture exit codes. Commit on local `main`; push to `origin/main` when allowed. If protection requires a PR, use the smallest existing PR transport, wait for required checks, merge, fetch, and verify the remote SHA.
- Cleanup only after the merged SHA and retained unique content are verified. Remove only task-specific regenerable caches/build outputs not used by a running process; preserve evidence, screenshots, raw captures, user files, and unresolved contributions.
- Keep approval gates for destructive operations, credentials, paid services, deployments, migrations, and external side effects. Remove workflow friction, not security controls.
- Keep facts honest: no mock success, no invented state, and no PASS/merged/production claims without direct evidence.
- Preview processes owned by other projects or agents must not be stopped merely to free a port. Inspect ownership before any restart.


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
