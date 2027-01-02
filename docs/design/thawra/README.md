# ثورة الصفحات — 14 صفحة: ووردبريس + الأقسام العامة + الحلول (APPROVED)

> **المرحلة:** التصميم فقط · **status:** `DESIGNED` · **مش IMPLEMENTED** · **APPROVED** (owner sign-off كامل 2027-01-01)
> **المكان:** `docs/design/thawra/` · **الفرع:** `design/thawra-wp-remaining-2` (PR #248) من `origin/main @ ef35f0f2`

## التحديث — الموجة الرابعة: الحلول (`/solutions`) (2027-01-01)

صفحة رقم 14 وهي الأخيرة في الحزمة: **طاولة المهام** — 8 حلول من `solutions.ts` على طاولة واحدة، مع درج مهام (8 تاجات)، وخريطة بـ 3 أعمدة CORE + فروع OPTIONAL قابلة للفتح، ودوسية يمين فيها الوصف والخطوة الأولى والمراجع المرتبطة.

| الصفحة | المكان | لحظة التوقيع |
| --- | --- | --- |
| **الحلول** `/solutions` | طاولة المهام — درج أسفل بـ 8 مهام، خريطة CORE/OPTIONAL، دوسية يمين | اختار مهمة من الدرج → تتغيّر المحاور والفروع؛ افتح فرع OPTIONAL → يبين في الدرج مع المراجع المسجّلة وغير المسجّلة |

- **الأدلة:** 4 story frames + 3 mobile frames + states (error/empty/reduced-motion) + shadow-test.png + `data/snap-solutions.json` — انظر `tools/capture-thawra-wave4.mjs` و`_evidence/audit.json → wave4`.
- **نتيجة audit الموجة الرابعة:** 0 console errors · 0 نص <12px · 0 escaped · zero scroll على 1440×900 و390×844.
- **البيانات حقيقية:** 8 حلول من `solutions.ts`، 4 مجموعات من `solutionGroups`، 85 مرجعًا مسجّلًا من `entityById` (33 كيان فريد)، 21 مرجعًا غير مسجّل ومعلن عنه صراحة (`+N غير مسجّل`).
- **إصلاحات مؤثرة:** الميلان 3D على لوح خلفي زخرفي (`pointer-events:none` فقط) — الفورم والتاجات والأزرار نفسها لا تميل.
- **CTA:** `/contact?requestType=solution&items=<encodeURIComponent(title)>` يطابق بالضبط `options.solution` في صفحة 13.

## التحديث — الموجة التالتة: الأقسام العامة (2027-01-01)

ست صفحات للأقسام العامة كمّلت الحزمة (13 صفحة إجمالًا) بنفس القوانين الخمسة:

| الصفحة | المكان | لحظة التوقيع |
| --- | --- | --- |
| **الويب** `/web` | مكتبة المخططات — رف مخططات ملفوفة | اختار نظام يتفرد المخطط على أربع طبقات، وكل طبقة تفتح تفصيلها |
| **النمو** `/growth` | البيت الزجاجي — صفوف زجاج وأعمدة قنوات | اختار هدف فتتعلّم القنوات المرشّحة بالدهبي، واسقي قناة فتطلع موديولاتها على الساق |
| **المختبر** `/labs` | حجرة المختبر — جرسّتان زجاجيتان على طاولة | ارفع الجرسة أو نزّلها — التجربة مش منتج ومكتوب ده على كل جرسة |
| **المؤسسة** `/about` | قاعة الأجنحة — حلقة ثلاثية الأبعاد بثمانية أجنحة | لفّ الحلقة بإيدك (أو بالأسهم) فيطلع الجناح الأمامي وبيانه؛ وتاب «الأعداد الصادقة» فيه 12 رقم قابل للعد |
| **الأعمال** `/work` | أرشيف الملفات — غلاف دوسية على طاولة القراءة | افتح الغلاف تتكشّف أوراق الدليل (المصدر/الملاحظة/القدرات/الحدود)، واقفله ترجع للرفّ |
| **تواصل** `/contact` | مكتب البرقيات — برقية من سبعة أنواع | املأ البرقية **واختمها** — الختمة تجهّز `mailto:` بس، **مفيش إرسال من الصفحة** |

- **الأدلة:** كل صفحة فيها 4 story frames (1440×900) + 3 mobile frames (390×844) + states (error/empty/reduced-motion) + shadow-test.png + `data/snap-*.json` — انظر `tools/capture-thawra-wave3.mjs` و`_evidence/audit.json → wave3`.
- **نتيجة audit الموجة التالتة:** 0 console errors · 0 نص <12px · 0 escaped · zero scroll على 1440×900 و390×844 للست صفحات، وحالات error/empty من غير أي أخطاء.
- **البيانات حقيقية:** web/growth/labs/work من `src/data/services.ts` · `src/data/growth.ts` · `src/data/software.ts`؛ about من `src/lib/entities.ts` + عدّادات `src/data/*`؛ contact من `RequestForm.tsx` + `contact/page.tsx` (نفس السلوك: reset عند تغيير النوع، الميزانية لـ 4 أنواع، القنوات لـ 3، برامج بتنزل كمصدر).
- **إصلاحات مؤثرة أثناء التحقق:** في 08–10 كانت `showClosed` بتلمس عنصر `bar` غير موجود فكانت حالات error/empty بترمي pageerror — اتصلحت وبقت error وempty بشكلين مختلفين (`m-error` / `m-idle`). في 13 كان الميلان على الفورم نفسه فبيحرّك زر الإرسال تحت المؤشر — الميلان اتنقل على لوح خلفي زخرفي وزاد العمق (9°/11°).
- **بريفيو محلي:** `node docs/design/thawra/tools/preview-server.mjs` → `http://127.0.0.1:4173/` (zero-dependency، GET/HEAD فقط).

## التحديث — الموجة التانية (2027-01-01)

أربع صفحات ووردبريس إضافية انضمّت للحزمة بنفس القوانين الخمسة:

| الصفحة | المكان | لحظة التوقيع |
| --- | --- | --- |
| **الأنماط** `/wordpress/patterns` | مكتب ورق دافئ — ورقة أوريجامي واحدة | اختيار نمط فيطوي الورقة لتخطيطه، و«افردها» يكشف خطوط الكتل |
| **المكوّنات** `/wordpress/blocks` | صندوق رمل — كتل Studio بتقع بجاذبية وتراص | ارمِ كتلة فتهبط وتتراص، أو هزّ الصندوق فتتبعثر |
| **المواقع الأولية** `/wordpress/starter-sites` | كتاب مجسمات ورقي | اقلب الصفحة فيقوم موقع المجال واقفًا من الورق |
| **الباقات** `/wordpress/solutions` | طاولة تجهيز حقائب | حط الخدمات في الحقيبة، ولما اللستة تكتمل اقفل السحّاب فتسافر |

- **الأدلة:** كل صفحة فيها 4 story frames (1440×900) + 3 mobile frames (390×844) + states + shadow-test.png — انظر `tools/capture-thawra-wave2.mjs` و`_evidence/audit.json → wave2`.
- **نتيجة الـ audit للموجة التانية:** 0 console errors · 0 نص <12px · 0 escaped · zero scroll على 1440×900 و 390×844 للصفحات الأربعة.
- **البيانات حقيقية:** patterns من WordPress.org Patterns API (snapshot 2026-12-31)، components من `ComposerDocument.tsx`، starter-sites وbundles من `wordPressGoals`/`wordPressServices`/`starterSiteVerticals` في `src/data/wordpress.ts` — و«0 منشور من KNOuX» ثابت في كل صفحة.
- **إصلاح مؤثر أثناء التحقق:** في `06_starter_sites_popup` كان عنصر البوب-أب عليه class خاطئ (`pop-in` بدل `pop`) فالمجسم ما كان بيطلع من الورق أبدًا — اتصلح واتأكدت بلقطة قصة حقيقية.


## الملخص

ثلاث صفحات اتحولت من «صفحة» لـ **مكان**، لكل واحدة **لحظة توقيع** و**يد قبل العين** و**موبايل مصمم من جديد**:

| الصفحة | المكان | لحظة التوقيع |
| --- | --- | --- |
| **القوالب** `/wordpress/themes` | شارع الفتارين ليلًا — كل قالب محل على أسفلت مبلل | سحب المشي + طرق الزجاج للدخول |
| **الإضافات** `/wordpress/plugins` | جهاز توصيلات — موقعك في النص والمقابيس حوله | سحب الكابل من المقبس لموقعك |
| **الإبداع** `/creative` | ورشة منحوتة — منحوتة واحدة وضوء واحد | لفّ الضوء على القوس |

## الهيكل

```
docs/design/thawra/
├── README.md                      ← أنت هنا
├── IDEAS.md                       ← ثلاث أفكار لكل صفحة قبل الرسم
├── DATA_TRUTH.md                  ← كل رقم جا من مصدر حقيقي
├── DECISIONS.md                   ← القرارات مع المبررات والبدائل
├── MANIFEST.json                  ← كل ملف + evidence
├── SIGNOFF.md                     ← checklist قبول
├── _assets/mascot/                ← canonical mascot PNGs (مقطوطة من phase-1)
├── _evidence/audit.json           ← audit report (0 errors, 0 small text, 0 escaped)
├── tools/                         ← build scripts (capture, fetch, normalize)
├── 01_themes_street/
│   ├── index.html                 ← prototype تفاعلي (1440×900 + 390×844)
│   ├── data/themes.json           ← snapshot WordPress.org (12:56 UTC)
│   ├── assets/shops/              ← 12 publisher screenshots
│   ├── story/                     ← 4 frames (arrival, touch, enter, old-shop)
│   ├── mobile/                    ← 3 frames (alley, interior, old-shop)
│   ├── states/                    ← error, empty, reduced-motion
│   └── shadow-test.png            ← اختبار الظل (distinct silhouette)
├── 02_plugins_patchbay/
│   ├── index.html
│   ├── data/plugins.json          ← snapshot WordPress.org (12:06 UTC)
│   ├── assets/plugins/            ← 12 publisher icons
│   ├── story/                     ← 4 frames (arrival, cable, connected, legacy)
│   ├── mobile/                    ← 3 frames (rack, connected, scrolled)
│   ├── states/                    ← error, empty, reduced-motion
│   └── shadow-test.png
└── 03_creativity_shadow/
    ├── index.html
    ├── data/disciplines.json      ← snapshot src/data/services.ts
    ├── story/                     ← 4 frames (arrival, turn, campaign, motion)
    ├── mobile/                    ← 3 frames (wall, motion, presentation)
    ├── states/                    ← error, reduced-motion
    └── shadow-test.png
```

## الفتح والبناء

### الفتح المباشر (من غير server)

افتح أي `index.html` في المتصفح — كل الـ snapshots inline في الـ HTML، والـ assets محلية:

```
docs/design/thawra/01_themes_street/index.html
docs/design/thawra/02_plugins_patchbay/index.html
docs/design/thawra/03_creativity_shadow/index.html
```

### إعادة البناء (لو عايز snapshots جديدة)

```bash
# 1. جيب snapshot جديدة للقوالب (12:56 UTC → وقتك)
node docs/design/thawra/tools/fetch-theme-snapshot.mjs
node docs/design/thawra/tools/inline-snapshot.mjs \
  docs/design/thawra/01_themes_street/index.html \
  docs/design/thawra/01_themes_street/data/themes.json

# 2. plugins snapshot ثابتة (من 12:06 UTC، مفيش fetch script)

# 3. recreate evidence (story frames + mobile + states + shadow-test + audit)
node docs/design/thawra/tools/capture-thawra.mjs
```

## الأدلة

### Audit Report (`_evidence/audit.json`)

```
== themes ==
desktop: scroll 1440x900 zeroScroll=true | small<12px 0 | escaped 0 | images 16/27 | errors 0
mobile : scroll 390x844 zeroScroll=true | small<12px 0 | escaped 0 | images 13/27 | errors 0

== plugins ==
desktop: scroll 1440x900 zeroScroll=true | small<12px 0 | escaped 0 | images 14/14 | errors 0
mobile : scroll 390x844 zeroScroll=true | small<12px 0 | escaped 0 | images 14/14 | errors 0

== creativity ==
desktop: scroll 1440x900 zeroScroll=true | small<12px 0 | escaped 0 | images 2/2 | errors 0
mobile : scroll 390x844 zeroScroll=true | small<12px 0 | escaped 0 | images 2/2 | errors 0
```

- **0 console errors** (desktop + mobile)
- **0 text < 12px** (desktop + mobile)
- **0 escaped elements** (horizontal overflow)
- **zero scroll** عند 1440×900 و 390×844
- **images:** themes 16/27 (lazy-loaded off-screen) · plugins 14/14 · creativity 2/2

### Story Frames

كل صفحة فيها 4 إطارات قصة (1440×900):
1. **arrival** — أول ما تفتح الصفحة
2. **touch / cable / turn** — لحظة التوقيع (يد قبل العين)
3. **enter / connected / campaign** — النتيجة
4. **old-shop / legacy / motion** — حالة إضافية مهمة

### Mobile Frames

كل صفحة فيها 3 إطارات موبايل (390×844):
1. **alley / rack / wall** — أول ما تفتح
2. **interior / connected / motion** — بعد تفاعل
3. **old-shop / scrolled / presentation** — حالة إضافية

### Shadow Test

`shadow-test.png` — الصفحة كلها محوّلة لظل أسود على أبيض:
- **القوالب:** street of shopfronts (awnings + windows + signs)
- **الإضافات:** patch bay (two columns of jacks + central hub)
- **الإبداع:** spotlight wall with prism sculpture

الثلاثة **متمايزين تمامًا** — مفيش تكرار تخطيط.

## البيانات الحقيقية

### القوالب (themes)

- **fetchedAt:** 2026-12-31T12:56:59.380Z
- **total:** 9,146 · **pages:** 763 · **items:** 12
- **endpoint:** `https://api.wordpress.org/themes/info/1.2/?action=query_themes&...&request[browse]=popular`
- **screenshots:** 12 publisher screenshots (real, من WordPress.org)
- **last_updated:** من snapshot (مثال: GeneratePress 2025-12-01 · Astra 2026-12-30)
- **نور الواجهة:** محسوب من `last_updated`: `max(0.06, min(1, 1 - ageDays / 600))`

### الإضافات (plugins)

- **fetchedAt:** 2026-12-31T12:06:20.184Z
- **total:** 81,124 · **pages:** 6,761 · **items:** 12
- **endpoint:** `https://api.wordpress.org/plugins/info/1.2/` (query_plugins)
- **icons:** 12 publisher icons (real, من WordPress.org)
- **activeInstalls:** من snapshot (مثال: Elementor 10,000,000 · Classic Editor 8,000,000)
- **tested:** من snapshot (أعلى 7.2 · Classic Editor 7.0.9)
- **cable width:** محسوب من `activeInstalls`: `max(2.6, 2 + 6 * (log10(installs) - 6))`

### الإبداع (creative disciplines)

- **source:** `src/data/services.ts → creativeDisciplines` (8 entries, lines ~232-338)
- **sourceRef:** `origin/main @ 023769ea572e823928a6b6cd181e86f75914d71a`
- **copiedAt:** 2026-12-31T13:05:00.000Z
- **العناوين العربية:** draft copy مقترحة (المصدر مفيش فيه حقل عربي — محتاج owner sign-off)
- **الظلال:** ثمانية مضلعات بنفس عدد النقاط (96) — morph بين الظلال حسب زاوية الضوء

## KNOX (الشخصية)

- **الـ lines:** منسوخة حرفيًا من `persona-ar-EG.json` (على فرع `main` / PR #245)
- **الأسطر:** `pages.wordpress.enter/act` · `pages.creative.enter/act` · `serious.server_error`
- **القواعد:** مفيش هزار في الأخطاء/الدفع/الحذف (persona.rules.noJokesIn)
- **الشكل:** canonical mascot PNGs (`m-idle.png`, `m-error.png`) — مفيش redraw

## القواعد المتحققة

- ✅ **مكان، مش صفحة** (القانون 1)
- ✅ **لحظة توقيع واحدة** لكل صفحة (القانون 2)
- ✅ **اليد قبل العين** (القانون 3)
- ✅ **اختبار الظل:** متمايزين تمامًا (القانون 4)
- ✅ **نموذج تفاعلي + 4 إطارات قصة + موبايل مصمم من جديد** (القانون 5)
- ✅ **لا أرقام مختلقة** — كل رقم من snapshot حقيقية
- ✅ **KNOX شكله لا يتغير** — canonical mascot PNGs
- ✅ **مفيش أخطاء كونسول** (0 errors desktop + mobile)
- ✅ **مفيش نص < 12px** (0 small text)
- ✅ **zero scroll** عند 1440×900 و 390×844
- ✅ **reduced motion** respected (0.001ms transitions)
- ✅ **touch + keyboard + screen reader** (aria-label, aria-valuetext, focus-visible)

## الحالة والموافقة

**status:** `DESIGNED` (مش `APPROVED` ولا `IMPLEMENTED`)

**الخطوة الجاية:** owner sign-off → PR → review → approval → implementation (لو الموافقة تمت)

**المستندات المطلوبة للموافقة:**
- `README.md` (ده)
- `IDEAS.md` (الأفكار قبل الرسم)
- `DATA_TRUTH.md` (كل رقم جا من مصدر حقيقي)
- `DECISIONS.md` (القرارات مع المبررات)
- `MANIFEST.json` (كل ملف + evidence)
- `SIGNOFF.md` (checklist قبول)
- `story/` + `mobile/` + `states/` + `shadow-test.png` (الأدلة)

---

**الفرع:** `design/thawra-wp-remaining-2` (PR #248) · **current_main_sha / pr_base_sha:** `ef35f0f22f9a08d17799d2c0fc86e17f40b3fabf` · **design_reference_sha:** `4350ace8919c4034a6c737c02562a807e619c84d` · **last_verified_at:** 2027-01-01
