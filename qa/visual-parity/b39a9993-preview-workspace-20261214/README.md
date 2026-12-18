# Visual QA evidence — Build PREVIEW workspace (Screen 04)

- Captured: 2026-12-14
- Source SHA (screen commit): `b39a9993b60387dc69e13d3cf5cbf3da084d5c47` (`feat/build-preview-workspace`)
- Base branch SHA: `6d810ec1a19c806e6ca09c7af1f4ed4efe1a9d77` (`feat/engineering-golden-redesign`)
- Route under test: `http://127.0.0.1:3400/build#workspace` (PREVIEW view)
- Server: `npm run dev -- --port 3400` from `K:\Knoux Projects\KNOuX Store\Base`
- Harness: `Base/tests/fixtures/preview-shot.mjs` (waits for `#build-workspace`, marks the
  first-run guide seen unless `--tour`, supports `--lang=`, `--click=`, `--full`)
- Functional harness: `Base/tests/fixtures/ws-functional.mjs` → 33/33 assertions
- Reference: `K:\Knoux Projects\the last ref\واجهة KNOUX المستقبلية لمعاينة المشروع.png`

## Files

| File | Viewport | Dir | State |
| --- | --- | --- | --- |
| `ws-final2-1672.png` | 1672×941 | LTR | idle, real same-origin runtime in canvas, evidence band in frame, full sidebar |
| `ws-v5-1672.png` | 1672×941 | LTR | earlier iteration with honest empty-runtime browser console |
| `ws-instr-open.png` | 1672×941 | LTR | studio instruments disclosure open: code→preview receipts, 6 studio states, canvas sub-disclosure, halo measurements |
| `ws-tour-final.png` | 1672×941 | LTR | first-run 4-step tour on a clean profile |
| `ws-rtl-1672c.png` | 1672×941 | RTL | Arabic: mirrored shell/sidebar, translated strip + evidence register, bidi-isolated numeric readouts |
| `ws-r-1920.png` | 1920×1080 | LTR | tall desktop, stepper + provider stream visible |
| `ws-r-1440.png` | 1440×900 | LTR | contained frame |
| `ws-r-1280.png` | 1280×800 | LTR | short desktop, containment holds |
| `ws-r-1024.png` | 1024×768 | LTR | tablet-landscape boundary of the contained frame |
| `ws-m-768.png` | 768×1024 | LTR | compact panel switcher active |
| `ws-m-390.png` | 390×844 | LTR | phone, preview panel |
| `ws-m-320.png` | 320×720 | LTR | narrowest supported width, no horizontal overflow |
| `ws-bottom-390.png` | 390×844 | LTR | scrolled to the end of the evidence register; last card clears the fixed shell chrome |

## Measured containment (viewport-probe.mjs, after the final CSS change)

| Viewport | document scrollHeight/clientHeight | `#main-content` scroll/client | evidence band bottom | receipt cards |
| --- | --- | --- | --- | --- |
| 1672×941 | 941 / 941 | 888 / 888 | 854 | 7 |
| 1440×900 | 900 / 900 | 847 / 847 | 813 | 7 |
| 1280×800 | 800 / 800 | 723 / 723 | 689 | 7 |
| 1920×1080 | 1080 / 1080 | 1027 / 1027 | 993 | 7 |

## Mobile clearance (bottom-probe.mjs)

| Viewport | last receipt card bottom | fixed chrome top | covered | compact row right edge | overflow |
| --- | --- | --- | --- | --- | --- |
| 390×844 | 602 | 778 | false | 370 / 390 | false |
| 320×720 | 478 | 654 | false | 300 / 320 | false |
| 768×1024 | 787 | 932 | false | 740 / 768 | false |

## Honest states visible in this run

Evidence register: `NOT STARTED`, `NOT GENERATED`, `UNCONNECTED`, `NOT MEASURED` ×3, `BLOCKED`.
Runtime: same-origin deployment document only (no project runtime exists in this checkout).
Marketplace: no `docs/marketplace/` contract in this checkout, so skill/connector availability is
reported through the real component, never simulated.
