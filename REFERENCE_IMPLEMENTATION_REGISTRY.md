# KNOuX Store — Reference Implementation Registry

**Source of truth:** `references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md`
**Visual library:** `references/visual-library/originals/`
**Owner-provided references:** `references/wordpress-20261123/`, `references/owner-cosmic-expansion-20261124/`, `references/owner-curation-20261124/originals/`
**Canonical repo:** `daynightae-cmyk/knoux-store`
**Main SHA at registry creation:** `61237d97887f1205431f0372a1d6eeebbfc442ae`

## Status Legend
- DISCOVERED — reference located, not yet inspected
- INSPECTED — visually inspected, mapped to scope
- MAPPED — reference-to-implementation traceability recorded
- IMPLEMENTED — code exists in the application
- VERIFIED — runtime verified, tests pass, integrated into main
- BLOCKED — genuine blocker preventing progress

---

## 16 Visual Library References

| ID | Reference | Source Path | Status | Primary Scope | Implementation | Verified | Main Commit |
|----|-----------|-------------|--------|---------------|----------------|----------|-------------|
| 01 | vanta-digital-atelier | references/visual-library/originals/01-vanta-digital-atelier/ | VERIFIED | Creative / Digital Atelier / Material Lab | `src/components/creative/AtelierLab.tsx` + `src/app/creative/page.tsx` | Yes | 61237d9 |
| 02 | science-lab-sdf-dot-matrix | references/visual-library/originals/02-science-lab-sdf-dot-matrix/ | DISCOVERED | Labs / Research / Experiment Chamber | — | No | — |
| 03 | marlow-vance-digital-marketer | references/visual-library/originals/03-marlow-vance-digital-marketer/ | DISCOVERED | Work / Case Studies / Service Presentation | `src/components/CaseFileArchive.tsx` | Partial | — |
| 04 | 3d-mind-map | references/visual-library/originals/04-3d-mind-map/ | DISCOVERED | Project Map / Systems Relationship Explorer | — | No | — |
| 05 | neural-bloom | references/visual-library/originals/05-neural-bloom/ | DISCOVERED | Labs AI / Intelligence / Capability field | — | No | — |
| 06 | cinematic-organizational-handoff | references/visual-library/originals/06-cinematic-organizational-handoff/ | DISCOVERED | Solutions / Service Process / Handoff Flow | `src/components/` SolutionsMissionPath | Partial | — |
| 07 | futuristic-3d-portfolio | references/visual-library/originals/07-futuristic-3d-portfolio/ | DISCOVERED | Developer / About — information architecture | `src/app/about/page.tsx` | Partial | — |
| 08 | detailed-solar-system | references/visual-library/originals/08-detailed-solar-system/ | DISCOVERED | Products / Software Universe / spatial hierarchy only | `src/components/ProductUniverse.tsx` | Partial | — |
| 09 | landscape-editorial-process | references/visual-library/originals/09-landscape-editorial-process/ | DISCOVERED | Solutions / Method / How We Work | `src/app/solutions/page.tsx` | Partial | — |
| 10 | golden-mind-lattice | references/visual-library/originals/10-golden-mind-lattice/ | DISCOVERED | Engineering / Architecture Map / Project Cortex | `src/app/engineering/` | Partial | — |
| 11 | pale-blue-dot | references/visual-library/originals/11-pale-blue-dot/ | DISCOVERED | Entry Gate mechanics only | `src/app/page.tsx` | Partial | — |
| 12 | ours-cosmic-scale | references/visual-library/originals/12-ours-cosmic-scale/ | DISCOVERED | About / Origin / Manifesto transition mechanics | `src/app/about/page.tsx` | Partial | — |
| 13 | stunning-3d-interactive-portfolio | references/visual-library/originals/13-stunning-3d-interactive-portfolio/ | DISCOVERED | Verified Work media browser / Creative archive | — | No | — |
| 14 | atul-verma-3d-profile | references/visual-library/originals/14-atul-verma-3d-profile/ | DISCOVERED | Developer / Founder identity block | `src/app/about/page.tsx` | Partial | — |
| 15 | ushop-product-cinematic | references/visual-library/originals/15-ushop-product-cinematic/ | DISCOVERED | Product Detail / object staging | `src/app/products/[slug]/page.tsx` | Partial | — |
| 16 | cinematic-3d-scroll-experience | references/visual-library/originals/16-cinematic-3d-scroll-experience/ | DISCOVERED | Single Project / Case Study immersive preview | — | No | — |

---

## Owner-Provided Reference Directories

### references/wordpress-20261123/
- 10 images (01.png–10.png) + manifest.json
- Source: ChatGPT Image captures Nov 23, 2026
- Status: INSPECTED
- Scope: WordPress ecosystem design references

### references/owner-cosmic-expansion-20261124/
- 10 images (01–10) + manifest.json
- Routes mapped: /web, /products, /, /about, /solutions, /products/[slug], /about#about-founder, /about, /login
- Status: INSPECTED
- Scope: Cosmic expansion UI design references

### references/owner-curation-20261124/originals/
- 26 images + import-manifest.json
- Status: INSPECTED
- Scope: KNOuX brand, growth, WordPress, build, provider references

---

## NSIS Onboarding Pack (historical authority)

| Original | Role | Primary Scope | Status |
|----------|------|---------------|--------|
| 82226 | Device Link | Installer artwork | Applied |
| 82231 | Welcome — orbital navigation | NSIS welcome | Applied to /build |
| 82230 | Engineering Environment banner | /build/engineering banner | Applied |
| 82229 | Portrait brand / splash | /build entry gate | Applied |
| 82228 | Universal Provider Engine | /build/providers | Applied |
| 82227 / 82236 | One Platform | /build/platform | Applied |
| 82234 | Local Engineering Runtime | /build/terminal | Applied |
| 82235 | Uninstall / Manage | /build/settings | Applied |
| 82232 | Live Release Center | /build/deployments | Applied |
| 82226 + 82229 | Splash + QR | /build/settings | Applied |

---

## Cross-Reference Authorities (outside 16-reference set)

| Authority | Source | Scope | Status |
|-----------|--------|-------|--------|
| Particle Hero | particle-attractor-authoritative.html | KNOuX DEV Particle Hero only | Applied |
| Product Machine | product-machine-agent-os.html | KNOuX DEV Product Machine only | Applied |
| Pale Blue Dot | ref 11 above | Entry Gate mechanics only | Applied |

---

## Current Next Visual Mission (per master map)

**Mission:** KNOuX CREATIVE — DIGITAL ATELIER V2
**Allowlist:** 01-vanta-digital-atelier only
**IGNORE ALL OTHER VISUAL REFERENCES FOR THIS MISSION**

---

## Registry Notes

- No reference may silently disappear from this inventory.
- A reference is VERIFIED only when implementation exists, runtime verified, tests pass, and integrated into main.
- The registry is a tracking mechanism, not the final deliverable.
