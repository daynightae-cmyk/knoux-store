# P8 — Visual Recovery Evidence (stage 1)

Measured: production build on `http://127.0.0.1:3457` (`.next-verify`), Playwright 390×844 `isMobile`, HEAD `575e1956` + working-tree fixes.

Raw evidence: `p8-before.json` (before), `p8-after.json` (after), screenshots in `p8-before-shots/` and `p8-after-shots/`.

---

## 1) `/store` mobile 390px — horizontal overflow 16px — FIXED (root cause)

### Measurement (before)
- `scrollW=406`, `clientW=390`, `overflow=16` — reproduced live (`p8-before.json`, row `/store`).
- Only route of 33 mobile routes with horizontal overflow (matches the 2026-12-24 audit).

### Root cause (measured, not assumed)
`src/components/store/store.module.css` — `.store::before` (decorative violet glow):

```css
inset: 0 clamp(-4vw, -40px, -16px) auto;
```

- At 390px: clamp → `-15.6px` on both inline sides. The `.store` section is full-width
  (its `max-width:1360px` margin is 0 below 1361px), so the glow escapes the viewport
  by ~15.6px → genuine `scrollW≈406`.
- At 1440px desktop there is no overflow because the section's auto margins
  (`(1440-1360)/2 = 40px`) exactly absorb the 40px bleed — the glow ends at the
  viewport edge. This is why only mobile showed the defect.
- Secondary effect: mobile Chromium shrink-to-fit zoomed the page out
  (`window.innerWidth=406` vs `visualViewport.width=390`, `html.scrollLeft=-15`),
  which shifted every element (`main`, `footer`, canvases) uniformly — the shifted
  rects in the probe output are the symptom, not the cause.

### Fix
In the existing `@media (max-width: 820px)` block of `store.module.css`:

```css
.store::before { inset-inline: 0; }
```

Below 820px the section is full-bleed, so the glow stays inside the section. The
desktop composition (glow bleeding to the viewport edge at wide sizes) is untouched.
The radial gradients fade to `transparent` at 66–70% well before the edges, so the
visual change at mobile widths is negligible.

## 2) Mobile screenshots showing the mascot/ambient scene — root-caused, no code change

The audit's `mobile_store.png` (and several old mobile shots) showed the first-visit
intro film scene (Living Sentinel + Earth + rain) instead of route content.

- Fresh probe (`p8-before-shots/mobile_store.png`) captured the REAL route content
  (hero, catalogue panels, cart controls) after waiting for the intro to finish.
- Cause: capture timing during the first-visit intro film (`KnouxIntroV3` +
  `knoux-identity.iife.js` runtime plays the film on first visit, covering the
  viewport while it runs; `firstVisitOnly: true`, no skip/Escape by owner rule).
  The old crawl screenshotted routes while the film was still playing.
- No fixed canvas / ambient layer / z-index defect hides mobile content — verified
  by DOM measurement: content exists and is interactable under the film.
- Splash/Escape/reduced-motion: the V3 intro writes `knoux_seen` only when the film
  finishes; `?splash=off` bypasses it entirely; failures leave the site usable
  (documented owner rules in `KnouxIntroV3.tsx`).

## 3) Tap targets < 48px — footer nav fixed (stage 1)

Measured before: `/store` tapSmall=41, top offenders = footer-division links at
16×14px (`a "النمو"`, `a "البناء"`, …, 9px font).

Fix (`src/app/globals.css`, existing `@media(max-width:760px)` block):

```css
.footer-bottom nav{gap:0 20px}
.footer-bottom nav a{padding:17px 10px;margin:-17px -10px}
```

Hit box becomes ≥48px tall while the visual layout is pixel-identical
(padding + equal negative margin). Remaining per-route small controls
(`/products` 94, `/creative` 86, …) are stage-2 work.

## 4) Images without alt — verified decorative, correct as-is (no change)

Live inspection (`scripts/alt-diag.mjs`):

- `/products`: 0 images missing the alt attribute; 19 images with `alt=""`.
  All are product-art thumbnails inside buttons/links that carry visible text
  (`BUTTON.constellation__node "ONE"`, market buttons "KNOUX ONE", "Forge", …).
  `alt=""` is the correct pattern — a descriptive alt would duplicate the button
  label for screen readers.
- `/build`: 4 images with `alt=""` inside `A.libraryArt` links whose visible text
  names the template ("KNOUX 3D Artist Portfolio", …) → decorative, correct.
- Broken images: 0 on all routes.

## Status

| Item | Status |
|---|---|
| /store 390px overflow | FIXED — VERIFIED after-probe |
| Mascot-on-mobile mystery | ROOT-CAUSED (capture timing) — documented |
| Footer tap targets | FIXED — VERIFIED after-probe |
| Per-route tap targets (products/creative/…) | OPEN — stage 2 |
| Tiny text <11px on /products, /build/*, /wordpress/* | OPEN — stage 2 |
| alt="" images | VERIFIED correct (decorative) |
| Splash first-visit/skip/Escape/reduced-motion | VERIFIED by code review + live probe |
| Mobile hero kicker under fixed header (/store) | OPEN — stage 2 |

## After measurements (p8-after.json + store-after.mjs)

- `/store` mobile 390px: `scrollW=390, clientW=390, overflow=0` (was 406/390/16) ✅
- Clean content screenshot after the intro film reaches `home` state:
  `p8-after-shots/mobile_store_content.png` — full content visible, no clipping,
  mascot back in its corner dock.
- Footer nav link hit boxes on mobile: height **48px** each (was 14px), e.g.
  `{"سيجنال":47×48, "البرمجيات":53×48, "ووردپرس":50×48, "الويب":39×48, "النمو":36×48, "الإبداع":41×48}`.
- Tap-target counts after fix (`p8-after.json`): /store 39 (was 41), /products 91 (94),
  /creative 83 (86), /engineering 74 (77), /web 60 (63), /growth 60 (62),
  /build/free-ai-universe 60 (60). Remaining per-route controls are stage 2.
- Intro film state machine observed live: `film` → `home` after ~30s; host stays
  mounted as the corner mascot afterwards (explains old audit captures).
