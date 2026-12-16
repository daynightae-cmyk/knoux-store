# KNOuX Store — VISUAL_R2 Repair Report

Date: 2026-12-16  
Canonical checkout: `K:\Knoux Projects\KNOuX Store\Base`  
Branch: local `main`  
Live preview used for evidence: `http://127.0.0.1:3200` (existing Next.js process for this checkout; port 3000 belongs to another project and was not stopped).

## WP-V1 — Arabic font and RTL document baseline

**Status: PASS**

- Findings: `F-T09-003`, `R-012`.
- Replaced the Arial-only body stack with self-hosted `IBM Plex Sans Arabic` (`arabic` subset, weights 400/500/600/700, `display: swap`, preload enabled).
- Added `lang="ar" dir="rtl"` and the font CSS variable at the server-rendered root.
- Aligned the first-visit/server language snapshots with Arabic so hydration does not restore English/LTR; explicit stored language choices remain supported.
- Evidence before: `qa/visual-parity/2026-12-16-_build/before/base.png`.
- Evidence after: `qa/visual-parity/2026-12-16-_build/after/base.png`.
- Runtime evidence at 1672×941: six Arabic font responses returned HTTP 200; loaded `IBM Plex Sans Arabic` faces were observed; computed body family begins with `IBM Plex Sans Arabic`; `lang=ar`, `dir=rtl`; zero console/page errors.
- Layout check at 1672×941: `scrollHeight=innerHeight=941`, `scrollWidth=innerWidth=1672`; the complete shared sidebar and cosmic canvas are visible in the after capture.
- `npm run typecheck`: exit 0.
- ESLint on the changed TS/TSX files: exit 0.
