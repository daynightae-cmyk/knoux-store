# Visual Parity QA

This folder is separate from the existing, untracked `qa/build-parity/**` evidence. Do not rename, move, overwrite or delete that earlier evidence.

## Phase 0 inventory

From the repository root:

```powershell
node qa/visual-parity/inventory.mjs
```

The generator reads the real `src/app/**/page.tsx` router and the owner manifests, computes SHA-256 over the referenced files present in this checkout, and writes:
- `docs/visual-parity/REFERENCE_MANIFEST.json`
- `docs/visual-parity/ROUTE_MATRIX.md`
- `qa/visual-parity/inventory-summary.json`

The generated status is mapping status only. It is not visual parity, test success or runtime verification.

## Production capture

The production capture harness rebuilds by default, starts its own Next production server on a free loopback port, verifies server ownership, and shuts down only the server it started. It refuses to reuse an occupied port.

Example, Build Batch 1 reference-backed routes at the canonical viewport and phone viewport, in both motion modes:

```powershell
node qa/visual-parity/capture.mjs --routes /build,/build#workspace,/build/providers,/build/ai/models,/build/ai/router,/build/deployments,/build/terminal,/build/powershell,/build/pipeline,/build/platform --viewports 1440x900,390x844 --motion both
```

The harness always runs a fresh `npm run build` before starting its owned production server. It intentionally has no skip-build mode, so a stale `.next` directory cannot silently become evidence.

By default, outputs are written to:

```text
qa/visual-parity/<HEAD>/<run-id>/<route>/<width>x<height>/<normal|reduced>/<state>/
  page-full.png
  page-viewport.png
  sections/
  capture.json
  assets.json
```

For a large capture matrix, set `KNOUX_VISUAL_PARITY_OUTPUT_ROOT` to a dedicated evidence directory on a volume with sufficient free space. The harness writes `<HEAD>/<run-id>/` beneath that directory and records absolute capture paths in `run.json`; it does not delete or reuse previous runs. Example:

```powershell
$env:KNOUX_VISUAL_PARITY_OUTPUT_ROOT = 'D:\KNOUX_VISUAL_PARITY_CAPTURES'
node qa/visual-parity/capture.mjs --routes /build/providers --viewports 1440x900 --motion reduced
```

The harness records the final URL, response status, exact HEAD, build ID, owned server PID/port, viewport/DPR, motion preference, named state, scroll position, page and document width metrics, console errors, request failures, named-section crops, and SHA-256 for loaded image responses. It also records explicit visual anchors and falls back to the first page `h1` (`page-title`) plus the `main` region when a page has no authored anchors. `/build/providers` is captured in both `constellation` and `catalog` states; the catalog state is entered through the real `Open the provider catalog` control, not DOM mutation.

Dynamic route templates are expanded from the production build's prerender manifest where real params exist. A template without a real generated param is recorded as `BLOCKED_NO_REAL_PARAM`; the harness does not invent a slug.

## Image comparison

Compare a reference image with a captured page screenshot. Supply the named visual anchor and the coordinates of that anchor measured in both images so the harness can align them before calculating pixel metrics:

```powershell
node qa/visual-parity/compare.mjs --reference references/owner-curation-20261124/originals/knoux_provider_constellation_dashboard.png --capture <evidence-root>/<HEAD>/<run-id>/build__providers/1672x941/reduced/constellation/page-viewport.png --out <evidence-root>/<HEAD>/<run-id>/comparisons/constellation --anchor page-title --reference-anchor 478,107 --capture-anchor 463,56
```

Outputs:
- `overlay.png`
- `side-by-side.png`
- `diff.png`
- `metrics.json` with aligned dimensions, anchor delta, mean absolute RGB error and changed-pixel percentage at the documented threshold.

The metric is a reproducible sRGB pixel delta, not perceptual proof. Reference and capture must show the same state and compatible viewport. Any intentional deviation belongs in DECISIONS.md.

## Safety and evidence rules

- Original references and `references/visual-library/originals/**` are read-only.
- Do not use the dev server for evidence.
- Never present generated imagery as an owner reference.
- Never fill no-reference/blocked views with fabricated product state.
- Capture and compare at the same route state; save the actual source SHA.
- A build or passing E2E suite alone does not prove visual parity.
