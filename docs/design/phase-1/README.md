# KNOuX Store — Phase 1: Visual Design Package

> **تصميم فقط — التطبيق لم يتغير.** كل ما في هذا المجلد `DESIGNED` (بانتظار اعتماد المالك في `SIGNOFF.md`).
> لا يُعد أي ملف هنا تنفيذًا (IMPLEMENTED / VERIFIED). التنفيذ مرحلة ثانية بعد الاعتماد.

- **المصدر:** `main` @ `614fa948dfcf195f5dd73b020dc54fb45140ba88` (دمج PR #243 — عوالم + المسبك).
- **اللقطات المرجعية «قبل»:** `docs/worlds/before/` (54 صورة — محلية، مستثناة من Git) + `D:\Temp\opencode\knoux-build-audit\out\` (151 لقطة تدقيق).
- **البريفيو الحي:** `http://127.0.0.1:3311` (خادم `next start` قائم — لا يُوقَف من هذه المرحلة).

## البنية

```
docs/design/phase-1/
  README.md            هذا الملف
  MANIFEST.json        سجل كل لوحة/أصل: id · path · section · route · viewport · lang · state · status
  COVERAGE.md          كل Route → اللوحات → الحالة (BOARDED / NOT_STARTED / …)
  DATA_TRUTH.md        كل رقم/اسم/حالة → مصدره في الكود/البريفيو
  DECISIONS.md         أسئلة المالك المفتوحة (لا تُحسم من طرف الوكيل)
  SIGNOFF.md           اعتماد المالك لكل محور (PENDING)
  00_foundations/      لوحات الأساسات (HTML + PNG)
  01_mascot/           لوحات التميمة + _assets/ (رندرات حقيقية للشكل + أصول persona)
  tools/               أدوات التوليد (تعمل من جذر المستودع، قراءة فقط على الكود)
```

> المجلدات 02-homepage · 03-public-website · 04-foundry · 05-build-core · 06-market · 07-ai-providers ·
> 08-agents · 09-proof-lab · 10-command · 11-store · 12-signal · 13-support · 14-accounts
> تُنشأ مع بدء كل محور (COVERAGE.md يتتبعها الآن كـ NOT_STARTED).

## تسمية اللوحات

`<section>--<route-slug>--<viewport>--<lang>--<state>.png` — مثال: `mascot--presence-map--1672x941--ar--default.png`.

## لماذا HTML + PNG؟

كل لوحة تُبنى كـHTML حقيقي (RTL، خطوط الغلاف الحقيقية IBM Plex Sans Arabic / Space Grotesk / JetBrains Mono،
الألوان من tokens المحسوبة من البريفيو) ثم تُلتقط عند المقاس الدقيق بـPlaywright — فتكون قابلة للمراجعة
كصورة (PNG) وقابلة للتفتيش/التعديل (HTML). هذا هو البديل المكافئ لـFigma داخل المستودع.

## الأدوات (tools/)

| الأداة | الدور | التشغيل (من جذر Base) |
| --- | --- | --- |
| `probe.mjs` | يقرأ tokens المحسوبة من البريفيو الحي + لقطات الرصيف الحالي + إحصاءات persona | `node docs/design/phase-1/tools/probe.mjs` |
| `render-mascot.mjs` | يرندر **KnouxMascot الحقيقي** من كود main (SSR بـreact-dom/server + typescript من node_modules المستودع، بلا أي تعديل على الكود) لكل pose → `01_mascot/_assets/poses/*.png` | `node docs/design/phase-1/tools/render-mascot.mjs` |
| `capture.mjs` | يلتقط HTML اللوحات → PNG بالمقاس الدقيق (Playwright من node_modules المستودع) | `node docs/design/phase-1/tools/capture.mjs '<jobs-json>'` |

> الأدوات تستخدم Playwright/react/typescript الموجودة أصلًا في `node_modules` — **بلا تثبيت أي حزمة جديدة**.

## اللوحات المُنجزة (BOARDED — DESIGNED) حتى 2026-12-31

### 00_foundations
- `foundations--master` — الألوان (9 tokens + سلّم النص) · الخطوط الأربعة · المسافات وأبعاد R3 · EdgeSmoke والارتفاع · الحركة وحالات الصدق.

### 01_mascot (الشكل خط أحمر ❄️ — التصميم = Presence / States / Copy فقط)
- `mascot--identity-sheet` — تشريح الشكل الكانوني من الكود + قواعد عدم إعادة التصميم.
- `mascot--state-machine` — آلة الحالات (Entrance → Idle → Listening → Thinking → Bubble · Drag · Minimized · Muted · Error · Exit) + الـposes التسعة + قواعد الصوت الحقيقية.
- `mascot--expression-sheet` — 9 poses + سلم anger 0→3 من رندرات حقيقية.
- `mascot--presence-map` — أين/كيف تجلس في: الصفحات العامة · ووردبريس (إلغاء الاستثناء) · Build (MascotRuntime) · الخطوط الحمراء · القواعد المشتركة.
- `mascot--safe-zones` (390×844) — مناطق الأمان على الموبايل بالأرقام.
- `mascot--copy-sheet` — سطور حرفية من persona JSON v3 (282 سطرًا / 17 حالة) + القواعد الحقيقية + سياسة اللغة.

## حقائق مهمة موثّقة (التفصيل في DATA_TRUTH.md)

- **الشكل الكانوني:** `KnouxMascot.tsx` (موجود في main) — أُعيد رندره من الكود نفسه في 12 لقطة (9 poses + سلم anger). **لم يُعد تصميمه**.
- **الواقع الحالي على الصفحات العامة:** `[data-knoux-sentinel]` @1440 RTL = دبوس Sentinel القديم (64×80) — لقطة `01_mascot/_assets/sentinel-pin-current.png`. التوحيد على الروبوت الذهبي عبر `KnouxMascotRoot.tsx` ما زال WIP في `2ce0b366` (غير مدموج في main) — هدف التصميم.
- **persona JSON v3 (ar-EG):** موجود في `2ce0b366` فقط (غير مدموج في main) — يُشار إليه كمصدر الصوت المعتمد حسب أمر المالك.
- **الشكل الأصلي للوحة التميمة:** الاستثناء `pathname === '/wordpress'` موجود في WIP root ويُلغى وقت التنفيذ (موثق في DATA_TRUTH).
- **R3:** header 56 · footer 28 · sidebar 248 · rail 72 · gap clamp(16px,1.1vw,20px) · pad clamp(12px,1.2vw,20px).

## الخط التالي (حسب COVERAGE.md)

1. Foundations الإضافية: Gradient Library · Iconography · Components (Buttons/Inputs/Nav/Cards/Panels/Drawers/Modals/Empty-Error-Loading) — أنظمة، في `06_design-system`.
2. Mascot Motion Sheet (آخر لوحة تميمة).
3. Public Website (Homepage → Foundry 2.0 → WordPress → Web → Creative → Solutions → Growth → Labs → About/Work → Contact) مع «قبل/بعد».
4. Build (D1→D5) بحلول §7 · Command · Store · Signal · Support · Accounts.
5. Design System الكامل + Responsive/RTL Matrix + Sign-off → ثم تنتظر المرحلة الثانية (Coding).
