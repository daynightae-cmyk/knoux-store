# KNOUX STORE BUILD — PNG → SVG → React/TypeScript/CSS EXECUTION BRIEF V4

## The pipeline is explicit
**PNG is the source reference. SVG is the vector decomposition/output stage. React/TypeScript/CSS is the actual application UI implementation.** The absence of SVG files in Downloads.rar is expected; do not search for missing SVG inputs.

## 1. Preserve and identify sources
- Curated 38-image source folder: C:\Users\day night\Downloads\KNOUX_BUILD_REFERENCE_RECOVERY_20261211\PACKAGE\references\
- Read REFERENCE_MATRIX_V4.md, MANIFEST.csv and MANIFEST.sha256.
- Inspect originals at full resolution, not just the contact sheet.
- Verify SHA-256 before conversion and record source path, provenance, dimensions and target route.
- Never alter, overwrite, crop or recompress source PNG files.

## 2. Decompose each reference
Record composition, focal point, shell/navigation/rail geometry, content zones, panel hierarchy, background, lighting, type, spacing, interactive states, responsive behavior and directionality. Compare variants before choosing a canonical reference.

## 3. Convert only vector-suitable geometry to SVG
Good SVG candidates:
- Orbital rings, constellation paths, nodes, connectors and trajectories.
- Provider/model routing graphs and selected-route geometry.
- One Platform architecture maps.
- Deployment stage/pipeline connectors (labels and states stay live HTML).
- Code Constellation connector paths and bespoke diagrams.
- Small custom icons only where an approved reusable asset does not already exist.

SVG must be responsive, use a deliberate viewBox, named layers, reusable React components where state changes geometry, accessible semantics, reduced-motion support and restrained filters/animation. Avoid thousands of auto-traced paths, screenshot base64, huge SVGs and text converted to paths.

## 4. Keep the real UI in React/TypeScript/CSS
Implement navigation, panels, layout, text, tables, forms, editors, terminal output, state, runtime controls, loading/error/empty states and interactions in the existing application architecture. CSS owns typography, grid/layout, spacing, glass, palette, depth and transitions.

**Forbidden:** one giant screenshot SVG, a screenshot background masquerading as a working application, embedding a screenshot as base64, or a vector-only UI with dead buttons. This is a real product implementation task.

## 5. Preserve KNOUX brand identity
Reuse the approved corporate KNOUX logo asset already in the repository. Never redraw, approximate, trace, crop, recolor or substitute it. Brand-reveal images guide atmosphere only.

## 6. Route-by-route live work
1. Open http://localhost:3000/build and capture the current baseline before editing.
2. Inspect the actual route and its matching full-resolution reference.
3. Implement improvements in existing Runtime components, not an isolated prototype.
4. Open the live preview after each logical change and compare reference/before/after at identical viewport sizes.
5. Target at least 90% documented visual composition parity per applicable route.
6. Test every control and its real application state; do not invent provider, model, release or usage data.

## 7. Source-to-output traceability
Maintain visual-reference-map.json containing referenceId, sourcePath, sourceOrigin, sourceSha256, sourceDimensions, targetRoute, targetComponent, vectorOutputs, uiOutputs, runtimeEvidence, tests and status.

Every generated SVG and every materially updated screen must map to one or more source references. Preserve originals unchanged.

## 8. Verification and release
Test typecheck, lint, unit/E2E, accessibility, CSS/assets audit, production build and actual production runtime after the final code change. Preserve branches, worktrees, untracked evidence and other agents' changes. Use explicit Git staging; commit, push, open PR, wait for CI, merge, deploy to the correct Vercel project and verify Production. Do not infer visual/runtime completion from a screenshot, SVG export or green build alone.
