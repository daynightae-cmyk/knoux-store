# BUILD-SCREEN-COVERAGE — مصفوفة تغطية شاشات KNOuX BUILD

> يُحدَّث باستمرار مع كل وحدة عمل. الحالة تتبع القوانين: DISCOVERED → DESIGNED → IMPLEMENTED → VERIFIED → INTEGRATED.
> لا حالة ترتقي بدون دليل فعلي (screenshot + اختبار + SHA).
> **updated:** 2027-01-01

## كيفية القراءة

- **DISCOVERED:** المسار موجود في `BUILD-ROUTE-INVENTORY.md`.
- **DESIGNED:** له قرار تصميم مكتوب (فلسفة workspace الاحترافية — مش استعارات ثورة الصفحات).
- **IMPLEMENTED:** الكود اتعدل فعلًا.
- **VERIFIED:** screenshot قبل/بعد + تفاعل حقيقي + 0 console errors + responsive.
- **INTEGRATED:** commit + push + دمج محلي في main + دفع origin/main (أو PR مدموج).

## GROUP 01 — WORKSPACE

| المسار | الحالة | الدليل |
|---|---|---|
| `/build` (`BuildEntry` → `DevWorkspaceHome` / `HeroBuild` مع `?intro=1`) | IMPLEMENTED — رجع landing الـ hub الأصلي المتوافق مع R3Shell بدل `HeroBuildV2` المكسور (المكوّن اتحذف) | tsc+eslint+color guard exit 0 |
| `/build#workspace` / `#code` / `#registry` modes | DISCOVERED | — |
| `/build/engineering` | DISCOVERED | — |
| `/build/pipeline` | DISCOVERED | — |
| `/build/apps` (+4 products) | DISCOVERED | — |
| `/build/v2` | IMPLEMENTED — `BuildDashboardV2` ببيانات `queryTemplates()` الحقيقية (18 قالب) وتصفير Sonar/colors | tsc+eslint+color guard exit 0 |
| R3Shell views (build/preview/code/registry) | DISCOVERED | — |

## GROUP 02 — OPERATIONS

| المسار | الحالة | الدليل |
|---|---|---|
| `/build/services` | DISCOVERED | — |
| `/build/deployments` | DISCOVERED | — |
| `/build/docs` | DISCOVERED | — |
| `/build/terminal` | DISCOVERED | — |
| `/build/powershell` | DISCOVERED | — |

## GROUP 03 — AI ECOSYSTEM

| المسار | الحالة | الدليل |
|---|---|---|
| `/build/providers` | DISCOVERED | — |
| `/build/free-ai-universe` | DISCOVERED | — |
| `/build/ai/models` | DISCOVERED | — |
| `/build/ai/router` | DISCOVERED | — |
| `/build/ai/control` | DISCOVERED | — |
| `/build/ai/arena` | DISCOVERED | — |
| `/build/ai/senshial` | DISCOVERED | — |
| `/build/ai/usage` | DISCOVERED | — |
| `/build/proof-lab` (+new/runs/[id]) | DISCOVERED | — |

## GROUP 04 — PLATFORM

| المسار | الحالة | الدليل |
|---|---|---|
| `/build/settings` | DISCOVERED | — |
| `/build/market` (+catalog/library/studio/skills/remix/templates/[slug]) | DISCOVERED | — |
| `/build/agents` (+studio/workflows/[slug]) | DISCOVERED | — |
| `/build/hub` | DISCOVERED | — |

## المحميات (لا تُمس)

| المنطقة | الحماية |
|---|---|
| الصفحة العامة `/` | baseline screenshot محفوظ — أي تعديل مشترك يتقارن به |
| الـ header العام | unchanged |
| الفيلم التعريفي | unchanged |
