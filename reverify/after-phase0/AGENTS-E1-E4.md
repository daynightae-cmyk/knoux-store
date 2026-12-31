# Phase 0 — Agents zone (E1–E4) implementation evidence
Date: 2026-12-23 (local main, no push)
Preview: dev 127.0.0.1:3342 (PID 3512, pre-existing, untouched)

## Contracts implemented
- E1 `/build/agents`: directory rewritten — Arabic, responsive grid
  `repeat(auto-fill, minmax(min(280px,100%),1fr))`, compact uniform cards
  (no overflow-hidden clipping; summaries shortened in text), search + role
  `<select>` + live counter «عرض X من 20» + clear button + pager
  (`useSyncExternalStore` viewport-aware page size, 12 max), KNOuX nebula +
  golden mesh hero art (robot image removed), stats with local-count tooltip,
  `SectionMasthead` sub-nav translated with `aria-current`.
- E2 `/build/agents/[slug]`: Arabic profile — role map from
  `src/lib/market-agents/roles.ts`, capabilities via
  `src/lib/market-agents/capabilities.ts` (160 registry labels), registry
  values humanised (task types, artifacts, tools, provider categories,
  approvers), `<bdi dir="ltr">` for identifiers/versions, numbers isolated,
  honest disabled run CTA («التشغيل يتطلب runtime/جلسة مشغّل غير متصلة»),
  working client copy-JSON button (`CopyAgentJson.tsx`, clipboard verified).
- E3 `/build/agents/studio`: Arabic, compact stat cards, honest disabled
  compose CTA + «ما المطلوب لتفعيل التأليف؟» card, provider surface.
- E4 `/build/agents/workflows`: client DAG view — 3 cards/page + «عرض الكل»,
  RTL-aware node rows derived from `dependsOn`, gate badges, honest
  «لا شيء يُنفَّذ من هذه الصفحة», pager, translated labels.

## Evidence (this run)
- `reverify/after-phase0/agents-geo.json` — 14 viewports directory geometry:
  clipped=0, tiny=0, scrollers=0, overlaps=0, hOv=false, errs=[], failed=[].
- `reverify/after-phase0/agents-surfaces-1672.json` and `agents-surfaces-390.json`
  — 20/20 profiles HTTP 200, clipped=0 (official metric: HTML/BODY excluded per
  visual-r3.css:333-338 phantom-line-box lock), snake_case=0, consoleErrors=0,
  badResponses=0, copy-JSON verified (`copied:true` mobile, clipboard JSON
  verified desktop via copy-json-check).
- `typecheck` EXIT=0, `lint` EXIT=0 (re-run after final CSS).

## Notes
- Mobile profiles/studio/workflows scroll inside their region (fixed shell
  cannot hold long records); directory fits one viewport without scrolling.
- `copied:false` in surfaces-final6 is a harness attribute-timing artifact;
  direct clipboard verification passed (state=ready, label=تم النسخ, JSON len 1684).
