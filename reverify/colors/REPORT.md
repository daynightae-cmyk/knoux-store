# تقرير تنفيذ المرحلة 0.1 — نظام الألوان التسعة «The Living Identity»

التاريخ: 2026-12-23 · المستودع: `K:\Knoux Projects\KNOuX Store\Base` · الفرع: `main` المحلي · HEAD عند البدء: `1026d4f5`

## 1. الملخص

دمج عقد الألوان الكانوني (04_COLOR_SYSTEM) في `src/app/globals.css` وتوحيد كل الكانفس
(CSS + TS + JSON) على اللوحة التسعة. نتيجة بوابة المالك: **من 85 مخالفة (قبل) إلى 1 (بعد)**،
والمخالفة المتبقية هي `line: '#1c1a24'` المقفلة رياضيًا باختبار design-tokens (موثقة أدناه).

## 2. الأدلة الفعلية (أوامر + exit codes)

| البوابة | النتيجة | الدليل |
|---|---|---|
| owner color-audit | FAIL — 1 violation (كانت 85) | `reverify/colors/_logs/owner-audit-post.log` (47 سطرًا) |
| `npm run audit:colors` | PASS exit 0 — «488 CSS/TSX files; 56 canonical RGB token declarations» | سجل الجلسة |
| `npm run audit:css-integrity` | PASS exit 0 — 68 emitted docs, 28 HTTP-200 byte-matched, head `1026d4f5` | سجل الجلسة |
| `npm run audit:logical-css` | PASS exit 0 — 105 stylesheets | سجل الجلسة |
| `npm test` | منفصلة في التقرير النهائي بعد اكتمالها | — |
| typecheck / lint / build | منفصلة في التقرير النهائي | — |

## 3. المخالفة المتبقية الوحيدة — توثيق صادق

`src/lib/universePalette.ts:27: off-palette #1c1a24`

- `#1c1a24` ليست من الـ 98 ramp stop (تحقق `.Contains('1c1a24')` = False على palette-tailwind.css).
- لكنها **مقفلة رياضيًا** في `tests/design-tokens.test.mjs`: لون الخط = مزيج 0.92·خلفية + 0.08·أبيض
  على `#080611`. تعديلها يتطلب كسر اختبار المالك المقفل أو تعديل ملفات المالك — الاثنان خارج النطاق.
- **القرار:** بقاء القيمة كما هي وتوثيقها. بوابة المالك نفسها تصنفها `off-palette=1` فقط
  (وكل التصنيفات الأخرى: anchor=37, ramp=35, exception=17, brand-mark=41).
- retired `var(--cyan) references: 0` — نص من سجل المالك نفسه.

## 4. ما نُفّذ فعليًا

### 4.1 `globals.css` — `:root`
- 44 ramp stop من عائلات 1/7/8/9 أُدرجت بصيغة `rgb(R G B)` الكانونية، **مولدة آليًا** بـ
  `reverify/colors/_gen-ramp.mjs` من `palette-tailwind.css` مع تحقق تطابق حرفي ضد
  `knoux-color-system.css` → `VERIFY OK — 44 stops verbatim`.
- `--surface-0..5` الستة الكانونية (استبدال `--surface-2: var(--bg-2)` القديمة)؛
  `--surface-3: var(--knoux-5)`، `--bg-2: var(--knoux-3)`.
- نص 4 مستويات على الرامب المحايد: `--text-1..4 = knoux-1-50/200/300/400`.
- `--violet-soft: var(--knoux-8)` مباشرة (فك الاقتران بـ `--text-2` الذي تغيّر معناه)،
  `--violet-dim: var(--knoux-7-300)`، `--ok: var(--knoux-8)`، `--line-strong` 35%→32%.
- حذف `--cyan` نهائيًا. إضافة أدوات العقد: `--knoux-line`, `--knoux-line-strong`,
  `--glow-7`, `--focus-ring`.
- فحص التكرار: صفر توكن مكرر في `:root`.
- الملاحظة الوحيدة: `--err #f87171` استثناء موثق (اللوحة التسعة بلا أحمر) — موجود في سجل المالك `exception`.

### 4.2 استبدال `var(--cyan)` (58 مرجعًا في 12 ملفًا بعد إصلاح 2 سابقًا)
خريطة العقد §10: تعبئة/حدود/وهج → `var(--brand)`؛ نص/روابط/كود/focus → `var(--violet)` أو
`var(--violet-soft)`؛ حالة نجاح → `var(--ok)`؛ `--info → var(--violet)`.
ملفات: WordPressStudio (21)، provider-stage (11)، market-agents (4)، SentinelSpotlight (3)،
proof-lab (1)، free-ai-universe، preview-workspace، channel-workbench، SentinelGuide،
SolutionsMissionPath، engineering-workspace (تصريح ميت `--cyan: inherit` حُذف)،
provider-stage (تصريح ميت حُذف).

**اكتشاف إضافي في market-agents:** 5 triplets رقمية بألوان شاردة (blueviolet/gold/cyan/pink)
كانت مخفية عن البوابات — استُبدلت بأربع درجات من اللوحة (138,92,243 / 229,166,59 /
206,179,250 / 195,181,252). كذلك صُحح تصادم تسمية `--mg-accent` (كانت مستخدمة أصلًا كـ
triplet) إلى `--mg-signal`.

### 4.3 TS hex (أقرب stop Euclidean)
- `universePalette.ts`: text/platinum→`#f5f4f7`، silver/muted→`#d6d5dd`، dim/connector→`#b6b4c2`،
  violetDeep→`#c3b5fc`، UNIVERSE_DUST.violet→rgba(165,139,248,…)، graphite→`#0d0a1b` (على اللوحة)،
  `line: '#1c1a24'` بقية (القفل أعلاه). `violet/violetSoft #ceb3fa` على اللوحة أصلًا (knoux-8-300).
- `systemsField.ts`: 13 قيمة INK/inline → stops اللوحة.
- `product-anatomy-layout.ts`: 7 قيم.
- `web/starter.ts`: 11 قيمة (`#9c6bff→#8a5cf3`، الأسود/الأبيض الصرف للنص التقني →
  `#080611`/`#f5f4f7` من اللوحة نفسها).

### 4.4 قوالب السوق
12 قالب JSON في `src/lib/market-agents/registry/templates/`: `#9c6bff → #8a5cf3`، ثم
`node scripts/build-market-registry.mjs` (exit 0؛ templates=18 agents=20 workflows=8 assets=47).
`registry.generated.ts` لم يُحرر يدويًا.

## 5. الأدلة البصرية before/after

- `reverify/colors/before/` — 6 لقطات 1672×941، Chromium حقيقي GPU (ANGLE D3D11)، زائر عائد
  (seed `knoux_seen=1`) قبل أي تعديل.
- `reverify/colors/after/` — نفس الـ 6 مسارات بعد التنفيذ.
- حكم بصري مباشر (بعين المنفّذ): اختفاء السيان من شريط حالة providers وWordPress وfree-ai؛
  النصوص صارت المحايد `#f5f4f7`؛ لا انكسار تخطيط ولا فقدان تباين ظاهر.
- ملاحظة نطاق صادقة: 7 ملفات CSS مكوّنية حُررت قبل لقطات before في مرحلة استبدال السيان
  المبكرة (knoux-awakening-dialogue، studio، dev-cinematic، dev-workspace،
  engineering-workspace، runtime-hero + free-ai-universe سطر 296) — لقطات before للصفحات
  الرئيسية غير متأثرة بها لأن التعديلات كانت على حالات/صفحات لم تُلتقط.

## 6. طريقة التراجع

`git revert <commit الألوان>` أو استعادة `globals.css` والملفات الـ 16 من HEAD السابق
`1026d4f5`. لقطات before محفوظة كمرجع.

## 7. الحالة النهائية

- IMPLEMENTED + VERIFIED للبنود: 1–16 من العقد (anchors، أسطح، نص، ramp، تقاعد cyan،
  TS hex، قوالب، بوابات، بصرية).
- OPEN: مخالفة `#1c1a24` الوحيدة — تحتاج قرار مالك (تغيير القفل أو إضافة استثناء رسمي).
