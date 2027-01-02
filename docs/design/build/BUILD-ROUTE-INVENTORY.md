# BUILD-ROUTE-INVENTORY — سجل مسارات KNOuX BUILD الحقيقي

> مستخرَج من الكود الفعلي (`src/app/build/**/page.tsx` + `src/lib/build/routes.ts` + `DevWorkspaceShell.tsx`) — مش من القوائم ولا افتراضات.
> **source of truth:** checkout محلي على فرع `design/thawra-wp-remaining-2`
> **generatedAt:** 2027-01-01

## القاعدة

الـ sidebar (`DEV_DESTINATIONS`) فيه 17 وجهة من الطبقة الأولى فقط. السجل هنا بيمسّك **كل** المسارات الفعلية بما فيها المتداخلة والمعتمدة على query/hash.

## A. المسارات المستقلة (route files موجودة فعليًا)

| # | المسار | المكوّن | المجموعة | ملاحظات |
|---|---|---|---|---|
| 1 | `/build` | `BuildEntry` (Gate + `DevWorkspaceHome`، و`HeroBuild` مع `?intro=1`) | Workspace | R3 hub stage — single viewport, sidebar ظاهر |
| 2 | `/build/engineering` | `EngineeringConsole` | Workspace | `?area=` يغيّر المنطقة (console افتراضيًا) |
| 3 | `/build/pipeline` | `BuildPipelinePage` | Workspace | |
| 4 | `/build/apps` | `AppsPage` | Workspace | `?product=knoux-one\|kforge\|knoux-repair\|knoux-smartorganizer` |
| 5 | `/build/services` | `ServicesPage` | Operations | |
| 6 | `/build/deployments` | `DeploymentsPage` | Operations | |
| 7 | `/build/docs` | `DocsPage` | Operations | Suspense-wrapped |
| 8 | `/build/terminal` | `TerminalPage` | Operations | |
| 9 | `/build/powershell` | `PowerShellPage` | Operations | |
| 10 | `/build/providers` | `ProviderStage` | AI | يستقبل redirect من `/build/ai/providers` مع query |
| 11 | `/build/free-ai-universe` | `FreeAiUniverse` | AI | |
| 12 | `/build/ai/models` | `AiModelsPage` | AI | |
| 13 | `/build/ai/router` | `AiRouterPage` | AI | يقرأ adapters حقيقيين من `getRegisteredAdapters()` |
| 14 | `/build/ai/control` | `AiControlPage` | AI | مش في الـ sidebar الأولي — متداخل تحت ai |
| 15 | `/build/ai/arena` | `AiArenaPage` | AI | متداخل |
| 16 | `/build/ai/senshial` | `AiSenshialPage` | AI | متداخل |
| 17 | `/build/ai/usage` | `AiUsagePage` | AI | متداخل |
| 18 | `/build/proof-lab` | — | Platform | |
| 19 | `/build/proof-lab/new` | — | Platform | متداخل |
| 20 | `/build/proof-lab/runs` | — | Platform | متداخل |
| 21 | `/build/proof-lab/runs/[id]` | — | Platform | متداخل ديناميكي |
| 22 | `/build/settings` | `SettingsPage` | Platform | |
| 23 | `/build/market` | page inline (Image/Link) | Platform | |
| 24 | `/build/market/catalog` | — | Platform | |
| 25 | `/build/market/library` | — | Platform | |
| 26 | `/build/market/studio` | — | Platform | |
| 27 | `/build/market/skills` | — | Platform | |
| 28 | `/build/market/remix` | — | Platform | |
| 29 | `/build/market/templates/[slug]` | — | Platform | ديناميكي |
| 30 | `/build/agents` | page inline (Image/Link) | Platform | |
| 31 | `/build/agents/studio` | — | Platform | |
| 32 | `/build/agents/workflows` | — | Platform | |
| 33 | `/build/agents/[slug]` | — | Platform | ديناميكي — agent profile |
| 34 | `/build/hub` | `BuildHub` | Platform | Project Hub (مش في الـ sidebar) |
| 35 | `/build/v2` | `BuildDashboardV2` | Workspace | 18 قالب حقيقي من `queryTemplates()` + بحث/فلترة/معاينة |

## B. الوجهات المعتمدة على query/hash

| المسار | التغير | الأثر |
|---|---|---|
| `/build` | `#workspace` | Preview workspace mode |
| `/build` | `#code` | Code workspace mode |
| `/build` | `#registry` | Product registry mode |
| `/build` | `?intro=1` | يعرض `HeroBuild` التعريفي بدل الـ hub |
| `/build` | `?gate=1` | إعادة تشغيل بوابة الدخول (one-shot) |
| `/build/engineering` | `?area=<console\|...>` | تبديل المنطقة الداخلية |
| `/build/apps` | `?product=<slug>` | تفاصيل المنتج |
| `/build/ai/providers` | redirect + query | يحوّل لـ `/build/providers` مع الحفاظ على الـ query |

## C. Views داخل R3Shell (workspace modes)

R3Shell بيعرّف 4 views حالية على `/build`: `build` · `preview` · `code` · `registry` — دي modes مش مسارات، ومذكورة هنا لأنها وجهات عمل داخلية.

## D. الحالات (states) المطلوب تغطيتها

كل مسار لازم يتعرض فيه: حالة عاديّة + حالة خطأ حقيقي (مفيش تلفيق نجاح) + responsive (1920/1440/1280/tablet/390/360).

---
**الإجمالي: 35 مسارًا فعليًا + 4 workspace modes + وجهات query-driven.** الرقم طالع من الكود، مش مفروض.
