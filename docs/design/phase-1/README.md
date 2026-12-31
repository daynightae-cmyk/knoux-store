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
| `render-mascot.mjs` | يرندر **KnouxMascot الحقيقي** من كود main (SSR بـreact-dom/server + typescript من node_modules المستودع، بلا أي تعديل على الكود) لكل pose → `01_mascot/_assets/poses/*.png` + نسخ شفافة `poses-transparent/*.png` | `node docs/design/phase-1/tools/render-mascot.mjs` |
| `capture.mjs` | يلتقط HTML اللوحات → PNG بالمقاس الدقيق (Playwright من node_modules المستودع) — كل job يقبل `wait` ms اختياري | `node docs/design/phase-1/tools/capture.mjs '<jobs-json>'` |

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

### 04_foundry — The Foundry 2.0 (`/products`)
- `products--foundry-2.0--1672x941--ar--default` — مشهد FoundryFallback الحقيقي (RTL مِرآة، pour=1 → heat .18 · cool 1) + 7 سبائك medium (logo حقيقي + اسم + كود + حلقة ذهبية للنشط · متقطع للمرشّح) + لوحة تفاصيل SW-01 من `software.ts` + دوك الصب كامل داخل 941 + زر «سجل التدقيق» فوق الطية + الرصيف الذهبي 64×81 (inline-start).
- `products--foundry-2.0--390x844--ar--default` — نسخة الموبايل: المشهد 366px، بطاقة تفاصيل مدمجة، شريط الصب يسار مع رصيف الروبوت يمين — لا قصّ ولا تغطية لعنصر تفاعلي.
- `products--foundry-2.0--1672x941--ar--ledger-open` — حالة الدرج المفتوح: 16 صفًا حقيقيًا (`softwareLedgerRows()`) بتصنيفاتها وأسسها وحالة النشر (9 YES / 7 NO) + شرائح عدّ محسوبة + ملاحظة السجل الحرفية.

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

### 03_public_website — WordPress (D7 owner 2026-12-31)
- `wordpress--living-city--1672x941` / `--390x844` (W-101/W-102) — مرجع تصميم/بيانات المحور (6 قوالب + 6 إضافات من الاستجابة الحيّة · 0 إصدارات KNOuX). **ليس بديلًا للبوابة المحفوظة.**
- `wordpress--arrival-polish--1672x941--ar--motion` (W-201) — البوابة المحفوظة: 8 نقاط موشن/ضوء فوق لقطة إنتاج حقيقية (knoux.store/wordpress) بقياسات DOM حقيقية من preserved-geometry.json.
- `wordpress--studio-polish--1672x941--ar--motion` (W-202) — الستوديو المحفوظ (dialog[open]): 8 نقاط موشن/ضوء فوق لقطة إنتاج حقيقية بقياسات studio-regions.json.

### 03_public_website — ورشة التركيب The Assembly Workshop (`/wordpress/patterns` — عالم 02)
- `wordpress--patterns-assembly--1672x941` (A-101) — المشهد: 30 كتلة حقيقية للنمط 1776690 (group 14 · paragraph 9 · heading 5 · buttons 1 · button 1) تسبح ثم تلتحم في 7 بلاطات bento + نبضات لحام ذهبية + «فكّكه» + لوحة النمط المختار + 12 نمطًا محمّلًا + 0 KNOuX + دوك (سطح مكتب/لوحي/هاتف).
- `wordpress--patterns-assembly--390x844` (A-102) — نسخة الموبايل: مشهد 370×176 مضغوط، بطاقة النمط، 5 من 12 صفًا، دوك، الرصيف خارج منطقة التفاعل.

### 03_public_website — معرض القوالب The Theme Explorer (`/wordpress/themes` — WP-01)
- `wordpress--themes-explorer--1672x941` (T-101) — 12 لقطة مؤلف رسمية حقيقية من WordPress.org، شبكة 4×3 + لوحة Inkfold المختار؛ قيم API مؤرخة، فلاتر/بحث/ترتيب، صفر إصدارات KNOuX، header + WP rail + صفحة الدليل.
- `wordpress--themes-explorer--390x844` (T-102) — تجربة موبايل محرّرة: بطاقة مختار + أدوات بحث/فلاتر + 2×3 يقرأ 6 من 12؛ الرقم الكلي وصفحات الدليل وصفر KNOuX واضحة، والرصيف لا يغطي الأزرار أو الحالة.
- لقطات القوالب الأصلية (12 × 1200×900) موجودة في `03_public_website/_assets/themes/`. الـAPI snapshot وقت الالتقاط `2026-12-31T11:24:40.425Z`; يختلف total عن كاش الإنتاج بتصميم صادق، موضح في `DATA_TRUTH.md` §6c-ter.

### 03_public_website — شبكة الإضافات Plugin Intelligence (`/wordpress/plugins` — WP-02)
- `wordpress--plugins-intelligence--1672x941` (P-101) — شبكة 12 إضافة حقيقية بأيقونات الناشرين الرسمية + لوحة Elementor؛ تثبيتات نشطة/تقييمات/مراجعات/إصدارات/توافق WordPress.org، ومؤشر تقييم 90/100 من القيمة الخام، 939,691,517 تنزيلًا، 81,124 إجمالي/6,761 صفحة، و0 إضافات KNOuX.
- `wordpress--plugins-intelligence--390x844` (P-102) — اختيار Elementor + 2×3 وحدات؛ كل بطاقة تعرض install band والتقييم والإصدار وأدنى WP، بوضوح 6 من 12 محمّلة. Network metaphor للبحث فقط — لا يوحي باعتماد تقني بين الإضافات.
- 12 أيقونة أصلية GIF/PNG/SVG من `ps.w.org` في `03_public_website/_assets/plugins/`. API snapshot `2026-12-31T12:06:20.184Z`؛ الحقول وطريقة تحويل rating وحقائق كل إضافة موثقة في `DATA_TRUTH.md` §6c-quater.
