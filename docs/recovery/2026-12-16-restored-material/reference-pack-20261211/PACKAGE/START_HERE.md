# KNOUX STORE BUILD — CLEAN REFERENCE PACK V5

**Updated:** 11 December 2026  
**Active visual references:** 15 unique images — exactly one per mapped route.

## Start here (implementation agents)

1. Read `AGENT_VISUAL_REFERENCE_PROMPT.md` first. It defines the strict one-image-per-route rule.
2. Read `REFERENCE_MATRIX_V5.md` for the route-to-filename mapping.
3. Open only the one active PNG assigned to the route being implemented.
4. Read `MANIFEST_V5.csv` and `MANIFEST_V5.sha256` for verified file identity.

## Active directory

`references/` contains only the 15 active reference images. Do not search for alternates elsewhere.

## Preserved history

- `_reference_archive/references_original_38_v4/` keeps all 38 original V4 PNGs byte-for-byte.
- `REFERENCE_MATRIX_V4.md`, `MANIFEST.csv`, and `MANIFEST.sha256` are retained as V4 provenance records.
- `REFERENCE_SELECTION_REPORT.md` records the curation and verification result.

V4 was a 38-image source set with multiple alternatives per route. V5 is the implementation-facing, one-image-per-route set and supersedes V4 for route selection.

## Engineering rules

PNG files are source references. Implement the live UI with actual React/TypeScript/CSS, real data and controls. SVG is a decomposition output for reusable vector geometry, not a replacement for the real application and not a flattened screenshot.

Keep the official KNOUX logo and wordmark unchanged. Do not mix unrelated Ya Rasool Allah, SmartOrganizer, WordPress or other product designs into Build.
