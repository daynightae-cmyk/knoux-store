# DATA_TRUTH — ثورة الصفحات (أول ثلاث صفحات)

> كل رقم أو تاريخ في النماذج الثلاثة جا من مصدر حقيقي ومختوم، ومافيش أرقام
> مختلقة. اللقطات محفوظة في `data/` جوه كل مجلد صفحة، والالتزام واحد: لو
> اللقطة اتغيرت، البيانات تتبدل كلها من اللقطة نفسها — مفيش خلط.

## الشفافية العامة

| العنصر | الوضع |
| --- | --- |
| `current_main_sha` | `023769ea572e823928a6b6cd181e86f75914d71a` (origin/main وقت البناء) |
| `design_reference_sha` | نفس `origin/main` — الفرع `design/thawra-first-three` من `origin/main` مباشرة |
| `pr_base_sha` | `023769ea572e823928a6b6cd181e86f75914d71a` |
| `last_verified_at` | 2026-12-31T13:52Z (وقت كتابة المستند) |
| مصدر البيانات | snapshots حقيقية محفوظة في repo (`data/*.json`) |
| أرقام خارجية | لا — كل الأرقام من snapshots محفوظة |
| أختام زمنية | snapshot themes: 12:56 UTC · plugins: 12:06 UTC · disciplines: static source |

## §1 — القوالب (شارع الفتارين)

### اللقطة

- **Endpoint:** `https://api.wordpress.org/themes/info/1.2/?action=query_themes&request[page]=1&request[per_page]=12&request[browse]=popular&...` (12 fields)
- **fetchedAt:** 2026-12-31T12:56:59.380Z
- **total:** 9,146 theme · **pages:** 763
- **items:** 12 popular theme records
- **snapshot file:** `01_themes_street/data/themes.json`
- **screenshots:** `01_themes_street/assets/shops/*.jpg|png` (12 files, real publisher screenshots)
- **first-party:** 0 قالب من إنتاج KNOuX

### البيانات الحية

- **last_updated:** كل قالب بياخد `last_updated` من اللقطة؛ نور الواجهة محسوب:
  `light = max(0.06, min(1, 1 - ageDays / 600))`
  - `ageDays = max(0, (now - Date.parse(last_updated + 'T12:00:00Z')) / 86400000)`
  - الأمثلة: GeneratePress (آخر تحديث 2025-12-01) → نور 34٪ · Twenty Twenty-Five (2026-05-20) → نور 62٪ · Twenty Twenty-Four (2026-08-19) → نور 78٪
- **downloads:** `downloaded` من اللقطة (مثال: Astra 28,771,222 · Twenty Twenty-Five 11,741,502)
- **rating:** `rating` و `num_ratings` (معظم الـ popular themes تقييمها 0 — بيعرض «بدون تقييم بعد»)
- **requires:** `requires` (يتطلب WordPress)
- **version:** `version`
- **author:** `author.display_name` أو `author`
- **description:** `description` (مقتطف 180 حرف)

### CTA الطلب

- **الـ href:** `/contact?requestType=wordpress&items=WordPress%20site%3B%20theme%3A%20<name>%3B%20source%3A%20<sourceUrl>%3B%20domain%20and%20hosting%20review%3B%20maintenance`
- **source:** `src/components/wordpress/journeys/ThemeExplorer.tsx:90-93` (origin/main)
- **الوضوح:** الطلب بيتسجل في KNOuX كطلب WordPress — مفيش تركيب مباشر من هنا

### مصدر الـ persona lines

- **Asset:** `docs/design/phase-1/01_mascot/_assets/persona-ar-EG.json` (على فرع `main` و PR #245)
- **السطر الافتتاحي:** «نورت الحي» — من `pages.wordpress.enter`
- **أسطر التفاعل:** «بتقلب في القوالب زي اللي بينقي شقة» · «القالب ده واجهته بحري» · «آخر تحديث مهم، زي تاريخ الصلاحية» · «ماتحكمش من الصورة بس» · «دوّر براحتك، الدليل واسع» · «اللي من دليل WordPress.org مكتوب عليه، مش هننسبه لنفسنا»
- **سطر الخطأ:** «العطل من عندنا مش من عندك، جرّب بعد شوية» — من `serious.server_error`
- **الالتزام:** لا هزار في أخطاء/دفع/حذف (persona.rules.noJokesIn)

## §2 — الإضافات (جهاز التوصيلات)

### اللقطة

- **Endpoint:** `https://api.wordpress.org/plugins/info/1.2/` (query_plugins)
- **fetchedAt:** 2026-12-31T12:06:20.184Z
- **total:** 81,124 plugin · **pages:** 6,761
- **items:** 12 plugin records (rank 1-12)
- **snapshot files:** `02_plugins_patchbay/data/plugins.json` (normalised) + `plugins.raw.json` (raw evidence)
- **icons:** `02_plugins_patchbay/assets/plugins/*` (12 files, real publisher icons from WordPress.org)
- **first-party:** 0 إضافة من إنتاج KNOuX

### البيانات الحية

- **active_installs:** من اللقطة (مثال: Elementor 10,000,000 · Classic Editor 8,000,000)
- **cable width:** `max(2.6, 2 + 6 * (log10(installs) - 6))` — سُمك الكابل من التنصيبات
  - 10M → ~8px · 8M → ~7.45px · 7M → ~7.17px · 5M → ~6.56px · 4M → ~6.16px
- **socket color:** `tested` مقارن بأعلى `tested` في اللقطة (7.2):
  - `tested == max` → مقبس ذهبي (11 plugin)
  - `tested < max` → مقبس نحاسي (Classic Editor فقط: 7.0.9)
- **rating:** `rating` و `ratingCount` (مثال: Elementor 90/100 من 7,347 تقييم)
- **requires / tested:** `requires` · `tested`
- **last_updated:** `lastUpdated` (مثال: Elementor 2026-12-30 11:40am GMT)

### CTA التوافق

- **legend:** «مُختبر 7.2» · «آخر اختبار 7.0.9» — محسوبة من اللقطة
- **readout:** كل مقبس عند الـ focus بيعرض التفاصيل الحقيقية: الإصدار · التقييم · التنصيبات · المُختبر · يتطلب · آخر تحديث

### مصدر الـ persona lines

- **السطر الافتتاحي:** «إضافة واحدة صح أحسن من أربعين زحمة» — من `pages.wordpress.enter`
- **أسطر التفاعل:** «بص على صاحب الإضافة قبل ما تناسبه» · «ركّبت واحدة؟ الحي نور» · «إضافتين بيعملوا نفس الشغلانة؟ خناقة مضمونة» · «قبل ما تركّب أي حاجة، باك أب يا حبيبي»
- **سطر الخطأ:** «العطل من عندنا مش من عندك، جرّب بعد شوية» — من `serious.server_error`

## §3 — الإبداع (منحوتة الظلال)

### اللقطة

- **المصدر:** `src/data/services.ts → creativeDisciplines` (8 entries, lines ~232-338)
- **sourceRef:** `origin/main @ 023769ea572e823928a6b6cd181e86f75914d71a`
- **copiedAt:** 2026-12-31T13:05:00.000Z
- **snapshot file:** `03_creativity_shadow/data/disciplines.json`
- **الالتزام:** `code`, `slug`, `title`, `shortName`, `subtitle` منسوخة حرفيًا من المصدر
- **first-party:** 8 تخصصات حقيقية

### البيانات الحية

- **العناوين العربية:** draft copy مقترحة — المصدر مفيش فيه حقل عربي، وعلشان كده محتاج owner sign-off
- **المصدر:** `المصدر: creativeDisciplines في src/data/services.ts · 8 تخصصات` (معروض في الـ plaque)
- **الظلال:** ثمانية مضلعات بنفس عدد النقاط (96) — morph بين الظلال حسب زاوية الضوء
  - كل ظل بيمثل تخصص من التخصصات الثمانية: الهوية البصرية · هندسة الواجهة · الإخراج الفني · إبداعات الحملات · محتوى السوشيال · الحركة والتفاعل · صور المنتجات · أنظمة العروض
- **الروابط:** `/creative/<slug>` (مثال: `/creative/brand-identity`, `/creative/ui-ux`)
- **aria-valuetext:** «الهوية البصرية — Brand Identity» — يقرأه screen reader عند التنقل

### مصدر الـ persona lines

- **السطر الافتتاحي:** «أهلًا في المنشور، شعاع يدخل وثمانية يطلعوا» — من `pages.creative.enter`
- **أسطر التفاعل:** «غيّرت التخصص، البلورة داخت» · «الهوية الأول وبعدين الزغاريط» · «الحركة هنا ليها لازمة» · «مفيش معرض مزيف هنا، دغري» · «يا فنان» · «دي حملة من غير دوشة» · «عينك فنانة وإيدك كمان»
- **سطر الخطأ:** «العطل من عندنا مش من عندك، جرّب بعد شوية» — من `serious.server_error`

## الملاحظات

1. **لا أرقام مختلقة:** كل الأرقام في النماذج الثلاثة من snapshots محفوظة ومختومة، ومافيش أرقام خارجية أو مزيفة.
2. **snapshots حية:** اللقطات من WordPress.org API حقيقية (themes و plugins) أو من source repo (disciplines).
3. **التواريخ:** كل snapshot مختوم بـ `fetchedAt` أو `copiedAt` أو `last_updated` حسب المصدر.
4. **الشخصية:** الـ persona lines منسوخة من `persona-ar-EG.json` الحقيقي (على فرع `main` / PR #245)، والالتزام بقواعد الـ persona (مفيش هزار في الأخطاء).
5. **CTA الطلب:** الـ href للطلب في القوالب مطابق للـ pattern الحقيقي في `ThemeExplorer.tsx` (origin/main).
6. **العناوين العربية للإبداع:** draft copy محتاج owner sign-off — المصدر مفيش فيه حقل عربي.

---

**last_verified_at:** 2026-12-31T13:52Z · **الالتزام:** كل رقم جا من مصدر حقيقي ومختوم · **status:** DESIGNED (مش APPROVED ولا IMPLEMENTED)
