# HANDOFF_STATE — KNOuX Build Visual Revolution (R3)

Generated: 2026-12-20 (local only — **no push**)
Branch: `main`
Code commit: `f43aac62fdaa0cc7359d21b5f19f7233873e5a47` (on top of `bdec7d7fa8ebff213fb36788cee84f6bc2521c5c`)
Working tree: clean (after this handoff commit)

## What landed in `f43aac6`

| Area | Files | State |
|---|---|---|
| Palette reconciliation | `src/app/globals.css`, `src/lib/universePalette.ts`, `tests/design-tokens.test.mjs` | Nine canonical `--knoux-1..9` tokens; `--brand=knoux-7`, `--gold=knoux-9`, `--text-2=knoux-8`; `--text-3` set to concrete `rgb(150 133 188)` (≥ 4.5:1 on all six canonical surfaces); canvas mirror updated; colour guard PASS |
| Unified Living Sigil | `dev/LivingSigil.tsx`, `dev/living-sigil-state.ts`, `dev/living-sigil.module.css`, `dev/BuildBootSequence.tsx`, `dev/RuntimeHero.tsx` | One state machine (dormant→awakening→initializing→processing→waiting→success→error→cancelled) rendered in five contexts; boot, runtime header and transition no longer use a second signature vocabulary |
| Sigil Warp (no loading card) | `dev/BuildRouteTransition.tsx`, `r3/visual-r3.css` | Centred loading card removed; content-region trail + charging anchor; keeps `data-route-transition`, `data-route-count`, `is-active`, `aria-hidden`, `pointer-events:none`, reduced-motion no-op |
| Lumen Flow | `r3/LumenFlow.tsx`, `r3/BuildStudio.tsx`, `r3/build-studio.module.css` | `LumenConduit` SVG overlay bound to `usePreviewBinding`; packets travel in the tube while a real run is active; on `preview.ready` they converge on the preview entrance and ignite the frame; `NeonTubeRail.tsx` removed |
| Model Discovery restructure | `ai/AiModelsPage.tsx`, `ai/model-discovery.module.css` | Compact header (h1 + stat chips + one amber `data-primary-cta`), paginated card grid sized from the measured grid box, refusals in a disclosure |
| `/build/engineering` | `dev/EngineeringConsole.tsx`, `dev/EngineeringWorkspace.tsx`, `dev/engineering-workspace.module.css`, `surfaces/PreviewSurface.tsx`, `r3/usePreviewBinding.ts` | Duplicate BuildStage banner removed (single R3 header, single h1); embedded preview compact-fit; no-runtime state compressed for short viewports; preview readiness is keyed (no reset effect) |
| Sentinel mascot (code, not image) | `identity/KnouxMascot.tsx`, `identity/knoux-mascot.module.css`, `r3/SentinelCompanion.tsx` | Pure SVG + CSS, seven moods (idle/focus/happy/excited/angry/sleep/fly), pointer tilt, click burst; mounted in the sidebar brand (mood = `deriveLivingSigilState`) and in the Studio empty frame (mood = real binding phase) |
| Site-start Splash | `identity/KnouxSplash.tsx`, `identity/knoux-splash.module.css`, `src/app/layout.tsx` | Armed pre-paint by an inline script; once per tab (`knoux-site-splash`); never on `/build` (Build keeps its own arrival); reduced-motion never arms; `pointer-events:none`, `aria-hidden`, no focusables; Escape/Enter/Space/first pointer releases; ~2.3s total |
| Shell | `r3/R3Shell.tsx`, `r3/visual-r3.css` | Header title is the single `h1`; drawer nav rows ≥ 44px and drawer scrolls; header/body/footer unchanged otherwise |
| Audit harness | `qa/visual-parity/audit-r3.mjs` | Rule 6 (duplicate-nav) keeps only innermost nav hosts so a wrapper + `<nav>` with the same tabs is one set |

## Verification evidence (run on this checkout)

| Gate | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run audit:colors` | PASS (478 files, 16 canonical RGB declarations) |
| `npm run audit:logical-css` | PASS (103 stylesheets) |
| `npm run build` | PASS (143/143 static pages) |
| `npm run audit:css-integrity` | PASS (68 documents, 27 stylesheets, 15 route families) |
| `npm test` | **1440 / 1440 pass** |
| `npx playwright test e2e/build-living-signature.spec.ts e2e/build-visual-power.spec.ts --project=desktop` | **18 / 18 pass** |
| Visual audit `d01-hub` @ 1672×941, 1366×768, 390×844 | **0 violations** |
| Visual audit `d12-models` @ 1672×941, 1366×768, 390×844 | **0 violations** |
| Visual audit `d02-engineering` @ 1672×941, 1366×768 | **0 violations** |

### Visual audit — remaining debt (1672×941, one viewport, `qa/visual-parity/r3-audit-dest/_results.json`)

15 destinations were audited once at 1672×941 before the mascot glyph fix and the engineering fix: **597 violations** total —
`tiny-font 284, out-of-frame 139, silent-clip 114, overlap 42, cta-hidden 13, panel-gap 5`.
- 2 per screen were the mascot's 9px/10px SVG `<text>` glyphs — **fixed** in `f43aac6` (now vector marks, smallest glyph 13px).
- `cta-hidden` is `no primary CTA found` on 13 destinations: only `d01-hub`, `d12-models` (and the Studio composer) declare `data-primary-cta`. Each destination needs its one real primary action marked.
- The rest is per-destination layout debt, largest: `d17-agents` 285 (200 tiny-font on a marketing page), `d11-free-ai-universe` 67, `d04-apps` 43, `d14-proof-lab` 37, `d13-model-routing` 27, `d03-pipeline` 26, `d05-services` 26.
- `d02-engineering` at 390×844 still reports 18 violations (legacy mobile layout of the engineering workspace: stations list + collapsed preview panel + footer crowding).
- The remaining viewports (1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 360×800) were **not** audited for the 15 destinations in this round.

## Local server

Production server: `npx next start -p 3337 -H 127.0.0.1` from this checkout (restart after any rebuild; the server does not hot-reload).

## Not done / next

1. Mark the one primary action (`data-primary-cta`, amber) on `d03`–`d17` and clear `cta-hidden`.
2. Work the per-destination audit lists above (start with `d17`, `d11`, `d04`) and re-run the audit at all nine viewports.
3. Mobile layout of `/build/engineering` (390×844, 360×800).
4. Full e2e suite (`npm run test:e2e`) — only the two Build signature/visual-power specs were re-run in this round.
5. Remote untouched: **no push, no PR**.
