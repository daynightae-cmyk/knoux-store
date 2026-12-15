# KNOUX STORE BUILD — SVG + CODE CONVERSION EXECUTION BRIEF

## Mission
Transform the supplied original visual references into high-fidelity, production-quality KNOUX Store Build screens and the appropriate reusable SVG/vector assets. This is an implementation task, not a planning-only task.

## Source of truth
- Read START_HERE.md and MANIFEST.csv first.
- Read every original PNG in references/ at full resolution. The contact sheet is navigation aid only; never use it as the implementation source.
- Verify source hashes against MANIFEST.sha256 before conversion.
- Preserve all originals unchanged. Never overwrite or recompress source references.
- The source RAR contains PNG references; it is expected that no ready-made SVG is supplied. SVG is an output of this conversion workflow, not a missing input.

## Critical distinction: SVG versus real application code
- Use SVG for vector-appropriate elements: model/provider orbit diagrams, constellation paths, node connectors, decorative geometry, custom diagrams and icons where appropriate.
- Implement the actual application UI in the project's existing React/TypeScript/CSS architecture: navigation, panels, text, tables, inputs, editors, responsive layout, overlays, status, accessibility and interaction.
- Do not turn a full screenshot into one giant SVG, a static background, an iframe, or a fake live screen.
- Keep all labels and body text as real selectable/localizable UI text.
- Use CSS for layout, typography, glass surfaces, glow, responsive behavior and transitions; use canvas/WebGL only if the existing architecture and actual interaction justify it.
- SVG must be semantic, scalable, optimized, maintainable and responsive; avoid base64 screenshot embedding, thousands of trace paths, unnecessary filters, and inaccessible text-as-path.
- All controls must be genuinely functional and connected to the existing application state/services. No decorative buttons pretending to work.

## Brand and fidelity constraints
- Preserve the official KNOUX logo asset exactly. Locate and reuse the existing approved logo in the repository; do not redraw, approximate, recolor, crop, or invent a replacement.
- Preserve the KNOUX Store navy/black/purple/cyan visual language and the actual design system where present.
- Match the correct screenshot's composition, hierarchy, proportions, spacing, typography, gradients, glow, borders, density, panel positions, and iconography.
- Target at least 90% visual parity for each applicable route, based on same-viewport screenshots and a documented comparison—not subjective claims.
- Do not mix unrelated Ya Rasool Allah or SmartOrganizer visuals into the Build product.

## Required execution sequence
1. Inspect repository reality before edits: project root, HEAD and branch, origin/main SHA, git status, untracked/ignored evidence, worktrees, active agents/processes, existing Build routes/components/assets, tests and runtime.
2. Do not reset, clean, checkout over, delete, force-push, rewrite history, or overwrite work owned by another agent. Preserve unique work and current visual assets. Ask before destructive operations.
3. Produce a reference-to-route matrix. Inspect the live route and source code; confirm which reference maps to which route. Where two variants exist, compare them and document the chosen baseline.
4. For every relevant reference, record its SHA-256, source filename, intended route/component, viewport, major layout regions, visual tokens, assets, and interaction states.
5. Implement the UI using existing components and tokens wherever possible. Create focused SVG components/files only for the vector-suitable parts. Do not rebuild screens or the application from zero.
6. Wire every visible action to a real handler and real backend/service state. Where an action cannot be supported, surface an honest disabled/unavailable state rather than faking success.
7. Capture before/after screenshots at identical viewport sizes. Measure per-route parity and fix the largest visual differences first.
8. Run existing targeted unit, typecheck, lint, integration and E2E tests; run production build and the app in the actual runtime. Do not claim that a build proves visual or runtime correctness.
9. Verify responsive layouts, RTL/LTR, supported themes, keyboard operation, visible focus, accessible names, loading/empty/error states and reduced-motion behavior.
10. Preserve and link all QA evidence. Commit/push/PR/merge/deploy only within the existing project workflow and only after verifying branch protection, CI and deployment state.

## Minimum deliverables
- Implemented React/TypeScript/CSS components and reusable SVG assets in the existing project structure.
- Reference-to-route matrix mapping every used PNG to its screen/component and output files.
- Source/output manifest preserving original PNG SHA-256 and listing generated SVG/code paths.
- Before/after screenshots at the same viewport for every modified route.
- Test/build/runtime evidence with actual command results.
- Exact changed-file list, commit SHA, PR/CI/merge/deployment status; clearly mark anything not completed.

## Completion rules
Never report DONE, PASS, VERIFIED, COMPLETE, RELEASED or 100% without the corresponding evidence. Distinguish implemented, partially implemented, unverified, blocked, committed, pushed, merged and deployed states. If a route misses 90% parity or a control is not functional, report PARTIAL and list the exact gap. Do not stop at a plan or mockup; execute the implementation safely and provide inspectable proof.
