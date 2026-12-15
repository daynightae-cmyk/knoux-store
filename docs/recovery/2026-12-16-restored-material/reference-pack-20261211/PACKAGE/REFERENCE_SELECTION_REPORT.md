# Reference Selection & Preservation Report — V5

**Execution result:** VERIFIED  
**Date:** 11 December 2026

## Before curation — measured source state

- Source directory: `references/`
- PNG files: 38
- Total source size: 65,381,002 bytes
- V4 manifest rows: 38
- V4 filename/size/SHA-256 mismatches: 0
- Files not listed in the V4 manifest: 0
- Exact duplicate SHA-256 groups: 0
- Nested directories: 0

All 38 source images were unique by exact SHA-256. The issue was competing and alternate visual references for the same routes, not byte-identical duplicate files.

## After curation — verified V5 state

- Active route mappings: 15
- Active PNG files in `references/`: 15
- Unique active SHA-256 values: 15
- Active filename-to-route assignments: 15 unique routes
- Reused active images: 0
- Original V4 images preserved: 38
- Non-selected originals preserved outside the active directory: 23
- V5 manifest rows: 15
- V5 SHA-256 manifest lines: 15
- Active and archived image hash mismatches: 0

All selected PNGs were copied byte-for-byte from their corresponding archived V4 originals. The archive was rechecked against the original V4 manifest after the folder switch.

## Archive location

`_reference_archive/references_original_38_v4/`

All 38 original files remain available byte-for-byte. No source image was permanently deleted.

## Canonical agent files

- `AGENT_VISUAL_REFERENCE_PROMPT.md` — exact agent instructions and one-image-per-route rules.
- `REFERENCE_MATRIX_V5.md` — canonical route mapping.
- `MANIFEST_V5.csv` — route, active filename, original filename, dimensions, size and SHA-256.
- `MANIFEST_V5.sha256` — integrity list for the 15 active PNGs.
- `START_HERE.md` — agent entry point.
- `REFERENCE_MATRIX_V4.md`, `MANIFEST.csv`, `MANIFEST.sha256` — preserved V4 provenance records.
- `_reference_archive/curate-references-v5.ps1` — reproducible curation script.

## Final active mapping

| Route | Active reference |
|---|---|
| `/build` | `01-build-command-stage.png` |
| `/build/platform` | `02-platform-command-hub.png` |
| `/build/engineering` | `03-engineering-workspace.png` |
| `/build/terminal` | `04-terminal-workspace.png` |
| `/build/powershell` | `05-powershell-runtime.png` |
| `/build/providers` | `06-providers-orbit-router.png` |
| `/build/ai/router` | `07-ai-routing-engine.png` |
| `/build/ai/models` | `08-model-orbit-selector.png` |
| `/build/deployments` | `09-deployments-center.png` |
| `/build/settings` | `10-build-settings.png` |
| `/build/apps` | `11-app-generation-workspace.png` |
| `/build/services` | `12-services-platform-map.png` |
| `/build/docs` | `13-docs-knowledge-center.png` |
| `/build/pipeline` | `14-build-pipeline-orchestration.png` |
| `/build/ai/arena` | `15-agent-intelligence-control.png` |

**Final assertion:** the active `references/` directory contains only 15 selected PNGs, each assigned once to one route. The other 23 originals are preserved outside that active directory. All count, route uniqueness and SHA-256 checks passed.
