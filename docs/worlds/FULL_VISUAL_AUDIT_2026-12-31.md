# KNOUX — الشمولي البصري (Visual Audit) — 31 ديسمبر 2026

> تسليم يدوي عند نقطة توقف. كل ما هنا مبني على فحص المستودع والـ PR الفعلي في
> `K:\Knoux Projects\KNOuX Store\Base` بتاريخ 31 ديسمبر 2026 (آخر تحديث للـ PR #243).
> البرومبت المرافق للمهام البصرية الكاملة: `docs/worlds/RESUME_VISUALS_PROMPT.md` (v3) · `docs/worlds/NEXT_VISUALS_PROMPT.md` · `docs/worlds/MASTER_VISUALS_PROMPT.md`.
>
> **تحديث ما بعد الدمج (31 ديسمبر 2026):** PR #243 مدموج في `main` عبر squash عند `614fa948`، و`HEAD == origin/main`. كل ما يذكر «غير مدموج / pending / Sonar أحمر» في §1–§2 و§4 و§6 أدناه هو وصف لحالة ما قبل الدمج وقت الكتابة. سجل الحالة الحي في `docs/worlds/PROGRESS.md`، والمهام المتبقية في `docs/worlds/RESUME_VISUALS_PROMPT.md` (v3).

## 1) الحالة الفعلية للفرع والـ PR

| البند | القيمة |
| --- | --- |
| الفرع الحالي | `v2-register-and-pages` |
| HEAD المحلي | `1e2346c0` (chore(sonar): scope the CPD exemption to the Foundry scene catalogue) |
| `origin/main` | `96045efa` (الفرع لم يُدمج بعد) |
| الـ PR | #243 — "World engine + the Foundry (/products) — Worlds 0 + 6.5" (OPEN) |
| commits الـ PR | `d6985fc5` → `4ab08bd4` → `109e7580` → `f814af6e` → `1e2346c0` |

### الفحوص المحلية (على `1e2346c0`، آخر قياس)

| الفحص | النتيجة |
| --- | --- |
| `npm run lint` | PASS (exit 0) |
| `npm run typecheck` | PASS (exit 0) |
| `npm run build` | PASS (17s, `/products` static) |
| `npm run audit:colors` | PASS (525 files) |
| `npm run audit:logical-css` | PASS (119 stylesheets) |
| `npm run audit:dead` | PASS (قبل WIP التميمة) |
| `npm run audit:css-integrity` | PASS |
| `npm test` | 1464 pass / 0 fail |
| `npx playwright test e2e/software-universe.spec.ts` | 6 pass (desktop/tablet/mobile + WebGL motion test) |
| `npx playwright test e2e/routes.spec.ts -g "products"` | 78 pass (11 عرضًا × 3 projects) |
| `signature-transition.spec.ts` (desktop) | pass بعد تحويل اختبار query-only إلى عقد `?system=` |

### الفحوص البعيدة على GitHub (آخر قراءة PR #243)

| Check | الحالة |
| --- | --- |
| Lint, types, build, tests, coverage, audit | PASS |
| CodeQL + CodeQL static analysis | PASS |
| Local bridge tests / MCP gateway tests / Merget / Vercel | PASS |
| Browser (desktop / tablet / mobile) | **pending** على `1e2346c0` (آخر جولة مكتملة على `d6985fc5` فشلت في اختبار searchbox القديم فقط؛ أُصلح الاختبار محليًا ونجح) |
| V4 exact-build visual matrix | **pending** على `1e2346c0` |
| **SonarCloud Code Analysis** | **FAIL** — `new_duplicated_lines_density = 3.1%` والحد `3%` (حتى على `1e2346c0`) |

### عائق SonarCloud (OPEN)

- المؤشر 3.1% لم يتغير بعد: (1) دمج خصائص `shaderMaterial` المتكررة في `GLOW_MATERIAL`، (2) دمج نماذج الـ uniform في `uniform()` + `paletteUniforms()`، (3) استثناء CPD محدود لملفّي المشهد في `.sonarcloud.properties` (commit `1e2346c0`) **ثبت أنه ليس مصدر التكرار**.
- المشتبه الحقيقي الآن: بلوكات متكررة في ملفات أخرى من الـ PR (مرشّحون: `FoundryFallback.tsx`, `FoundryWorld.tsx`, `worlds.module.css`, `software-field.ts`, أو ملفات e2e المُعادة كتابة) — لم نتمكن من رؤية تقرير التكرار الدقيق لأن API التكرار يحتاج توثيقًا.
- الرابط المباشر لصفحة الـ Duplications (يفتحها المالك بجلسته): `https://sonarcloud.io/project/code_duplications?id=daynightae-cmyk_knoux-store&pullRequest=243`
- ملاحظة: `GET /branches/main/protection` رجع 404 ("Branch not protected") — أي أن `main` غير محمي تقنيًا حاليًا، لكن دستور المستودع يمنع تجاوز الفحوص الحمراء. القرار للمالك: إما تحديد مصدر التكرار الحقيقي وإصلاحه، أو إرجاع استثناء CPD في `1e2346c0` بعد معرفة المصدر، أو الدمج بقرار صريح من المالك مع توثيق أن Sonar أحمر.
- بعد حلّ Sonar: انتظار Browser (desktop/mobile/tablet) + V4، ثم الدمج، ثم `git rev-parse HEAD == origin/main`.

## 2) ما أُنجز بصريًا (داخل PR #243 — غير مدموج)

### القسم صفر — المحرك المشترك (`src/components/worlds/`)

| الملف | الحالة | الدور |
| --- | --- | --- |
| `WorldStage.tsx` | منجز | تحميل كسول للمشهد، إيقاف الرسم خارج الشاشة/التبويب المخفي، كشف WebGL/reduced-motion/saveData عبر `useSyncExternalStore`، بديل ثابت فوري، error boundary + `webglcontextlost`، dispose تلقائي |
| `WorldGate.tsx` + `worlds.module.css` | منجز | بوابة عبور 620ms تحمل لون وكلمة العالم التالي؛ تتخطى بأي مفتاح/عجلة/لمس؛ `pointer-events:none`; لا تعمل عند أول تحميل؛ مخفية مع reduced motion |
| `registry.ts` | منجز | سجل 13 عالمًا (id/routes/word/accent) وتُقرأ منه البوابة |
| `WorldGate` في `layout.tsx` | منجز | يُركّب بعد `KNOUXSignatureTransition` |

### العالم 6.5 — المسبك (`/products`)

| البند | الحالة |
| --- | --- |
| `FoundryWorld.tsx` (overlay: العنوان، القالب/الشعار، 7 سبائك زرّية، بطاقة التفاصيل الحقيقية، الدرج، dock المقبض، التالي) | منجز |
| `FoundryScene.tsx` (R3F orthographic: البوتقة، القالب، التيار، الشرر، المقابس السبعة، shaders) + انعكاس RTL كامل + `GLOW_MATERIAL` + `uniform()`/`paletteUniforms()` | منجز |
| `FoundryFallback.tsx` (SVG ثابت بنفس المشهد + `mirrored`) | منجز |
| `pour.ts` (smoothstep، المراحل idea/alloy/release، `pourForStatus`، `SOCKET_ANGLES`) | منجز |
| `foundry.module.css` (756 سطرًا؛ قصّ الشعارات 147.5%/-26.35%/-3.65%؛ `.field` مُوسَّط منطقيًا؛ عتبات العنوان والموبايل) | منجز |
| اختيار السبيكة = `router.replace('/products?system=<slug>', {scroll:false})` + فتح الرابط بـ `?system=` + fallback لأول نظام لو الـ slug غير معروف | منجز ومُختبر |
| `CoinLibrary.tsx/.module.css` | محذوفان (مُستبدلان) |
| الاختبارات: `e2e/software-universe.spec.ts` (7 اختبارات desktop + نسخ t/m)، `tests/opening-budget.test.mjs`، `tests/signature-transition.test.mjs` | محدّثة وخضراء |
| الترجمات: `site-copy.ts` + مفاتيح المسبك + Research/Service/Planned | منجز |
| صور «بعد»: `docs/worlds/after/products-ar-desktop/` (viewport, dock, drawer, full)، `products-en-desktop/`، `products-ar-mobile/`، `products-ar-desktop-motion/` (static no-WebGL) | موجودة (PNG متجاهلة في Git) |
| صور «قبل»: `docs/worlds/before/` (54 صورة) | موجودة |

**الملفات المؤقتة المحذوفة بالفعل**: `.crop.mjs`, `.probe-products.mjs`, `.probe-orb.mjs`, `.probe-webgloff.mjs`, `.medallion-probe.mjs`, `.probe-mascots.cjs`, `.probe-build.cjs`, `.probe-home.cjs`, `.probe-wp.cjs`, `.probe-r2.cjs`, `.mascot-probe.cjs`, `.dup-probe.cjs`, `.dup2.cjs`, `.cpd.cjs`, `.cpd2.cjs`, `.repeats.cjs`.
**مؤقتات متبقية قصدًا**: `docs/mascot/probe-build.png` و`probe-home.png` (دليل جرد التميمة، PNG متجاهل في Git).

## 3) ما لم يُنجز بعد — خريطة العوالم كاملة

المرجع: `docs/worlds/PLAN.md` §3. الحالة الحقيقية اليوم:

| # | العالم | المسار | المكوّن الحالي | الحالة |
| --- | --- | --- | --- | --- |
| 0 | المحرك المشترك | كل الصفحات | `components/worlds/*` | **في PR #243 (غير مدموج)** |
| 6.5 | **المسبك** The Foundry | `/products` | `components/products/foundry/*` | **في PR #243 (غير مدموج)** |
| 6.1 | **ورشة التركيب** The Assembly Workshop | `/wordpress/patterns` | `wordpress/ExternalMarketplace`, `StudioLayoutLibrary` | **لم يبدأ** |
| 6.2 | **رحلة طلب واحد** One Request's Journey | `/web` | `WebSystems`, `WebExplodedScene`, `SystemBlueprint` | **لم يبدأ** |
| 6.3 | **المنشور ذو الوجوه الثمانية** | `/creative` | `spatial/MaterialLab`, `CreativeCutaway` | **لم يبدأ** |
| 6.4 | **غرفة المهام** The Mission Room | `/solutions` | `solutions/SolutionsMissionPath`, `SolutionMissionRows` | **لم يبدأ** |
| 6.6 | **المدينة الحية** The Living City | `/wordpress` + صفحاته | `wordpress/WordPressExperience`, `WordPressCatalog` + `blocks/plugins/themes/starter-sites/solutions` | **لم يبدأ** |
| 6.7 | **حديقة الإشارات** The Signal Garden | `/growth` + قنواته | `growth/GrowthExperience`, `ChannelWorkbench` | **لم يبدأ** |
| 6.8 | **غرفة التجارب** The Experiment Room | `/labs` | `labs/ExperimentChamberV2`, `ExperimentChamber` | **لم يبدأ** |
| 6.9 | **المرصد** The Observatory | `/about`, `/work` | `AboutOriginRoom`, `archives/CaseFileArchive` | **لم يبدأ** |
| 6.10 | **طاولة الصياغة** The Drafting Table | `/contact` + Composer | `RequestForm`, `Composer` | **لم يبدأ** |
| 6.11 | **غرفة المحركات** The Engine Room | `/build` وكل صفحاته (~40 مسارًا) | `build/*` (مساحة عمل قائمة) | **لم يبدأ (أعلى خطرًا)** |
| 6.12 | **الرئيسية والفوتر** | `/` | `HomeExperience`, `HomeCinema`, `DivisionGalaxy`, `MissionPath`, `HomeSoftwareField`, `SiteFooter` | **لم يبدأ** (الهيدر/السبلاش/البداية محمية — لا تلمس) |

### صفحات مساندة غير مُعوالمة بعد

- `/store` (+ `/store/admin`) — «رفّ القراءة».
- `/engineering` — «غرفة الإشارة».
- `/signal` + 10 مسارات فرعية (business, claim, lookup, my-number/*, settings, watchlist) — «البرج».
- `/command/*` (~14 مسارًا) — تُراجع مع Build.
- مسارات حساب/دخول/امتثال: `/account`, `/login`, `/register`, `/forgot-password`, `/update-password`, `/proof-lab`, `/software/kx-private-vpn(+releases)`, `/support/kx-private-vpn`, `/legal/kx-private-vpn/privacy`, `/docs/kx-private-vpn` — تحتاج مراجعة بصرية/توحيد ثيم (ليست بالضرورة «عوالم»).

### إجمالي الأسطح العامة اليوم
42 مسارًا عامًا خارج `/build` و`/command`، + شجرة `/build` (~40 صفحة)، + شجرة `/command` (~14 صفحة).

## 4) حالة مهمة التميمة KNOUX (Work-in-progress — **غير مُودَعة في Git** وقت الكتابة؛ الـWIP محفوظ الآن في `D:\Temp\opencode\mascot-unification-wip.patch` وفي commit `2ce0b366`)

المالك أمر (31 ديسمبر): تميمة واحدة فقط اسمها KNOUX — الروبوت الذهبي، في كل مكان.

### ما أُنجز (غير مُلتزَم — موجود في working tree فوق `1e2346c0`)

| الملف | الحالة | ملاحظة |
| --- | --- | --- |
| `docs/mascot/INVENTORY.md` | جديد | الجرد الكامل: عائلتا رسم (KnouxMascot 600×760 للبناء/الـsplash، KnouxSentinel 80×100 للدليل العام)، خريطة الظهور لكل مسار، الوظائف، خطة التوحيد |
| `docs/mascot/probe-build.png` + `probe-home.png` | جديد (PNG متجاهل) | دليل حي: /build فيه رصيف أسفل-يسار + شعار الشريط الجانبي؛ / فيه شخصية ذهبية فوق مفتاح K + الدليل أسفل-يمين |
| `src/components/mascot/mascot-persona.ts` | جديد | Loader مُنمَّط لملف الشخصية + `pageVoice()` + `pick()` بقاعدة عدم التكرار |
| `src/components/mascot/KnouxMascotRoot.tsx` | جديد | المكوّن الموحَّد للصفحات العامة: كل منطق الدليل القديم (catalog/useCompanionContext/useCompanionReply/KnouxThoughtBubble/SentinelGuidePanel/SentinelSpotlight/HintPolicy/التفضيلات/أحداث knoux:sentinel-*) مع رسم `KnouxMascot` الذهبي + فقاعات صوت من الـpersona + عقد DOM محفوظ (`data-knoux-sentinel`, `data-sentinel-launcher`, `.ks-trigger`, `#sentinel-guide-panel`) |
| `src/data/knoux-mascot-persona.ar-EG.json` | جديد | منسوخ من ملف المالك (`Downloads/knoux-mascot-persona.ar-EG.json`) — 12 صفحة، 22 حالة، 12 intent، 44 حدثًا، serious set، rules |
| `src/app/layout.tsx` | معدّل (WIP) | يستبدل `SentinelGuideLauncher` بـ `<KnouxMascotRoot />` |

### ما تبقّى لإكمال التميمة (بالترتيب)

1. **إزالة import غير مستخدم** في `layout.tsx` (`sentinelRegistry`) — حاليًا يكسر lint.
2. `KnouxMascotRoot` يُرجع null على `/build*` (رصيف البناء `MascotRuntime` داخل R3Shell يملك الزاوية) وعلى `/wordpress` (وراثة قديمة — يجب إلغاؤها لصالح التميمة الموحدة كما طلب المالك).
3. تشغيل: `npm run typecheck` + `npx eslint` + `npm run audit:dead` — المتوقع أن knip يشتكي من `SentinelGuideLauncher.tsx` و`KnouxSentinel.tsx` و`PointerField.tsx` (re-export ميت) بعد إيقاف استخدامهم.
4. التحقق من عقود e2e الحالية: `e2e/sentinel-guide.spec.ts`, `e2e/sentinel-guide-recovery.spec.ts`, `e2e/site-language.spec.ts`, `e2e/routes.spec.ts` (تتوقع `[data-knoux-sentinel]` عدد 1، `[data-sentinel-launcher] button`، `.ks-trigger` داخل اللوحة، سلوك speech/mute/route-cancel). أي كسر = إصلاح قبل الحذف.
5. بعد إثبات التكافؤ: حذف `SentinelGuideLauncher.tsx` + `KnouxSentinel.tsx` + `PointerField.tsx` (وما يثبت موته من `sentinel-presence`/`knoux-sentinel.css` إن لم يستخدمه `ForgeSentinel`). `ForgeSentinel` داخل مشهد الاستيقاظ يبقى (نفس الشخصية، ممثل داخل الفيلم).
6. إبقاء الـsplash كما هو (بطله KNOUX — الـruntime يرسم نفس الهوية)؛ `KNOUX_HIDE_MASCOT_WHEN` يستخدم `[data-kx-mascot]` — لا تعارض.
7. إضافة اختبار Playwright: تميمة واحدة ظاهرة لكل مسار (desktop + mobile)، صفر أخطاء كونسول.
8. التزام على فرع/PR مستقل بعد دمج PR #243، لا قبله.

### ملاحظات حقيقية عن التميمة الحالية (من الفحص الحي)

- `/wordpress`: **صفر تمائم** اليوم (`SentinelGuideLauncher` يرجع null عمدًا عند `pathname === '/wordpress'`، و`KnouxMascotRoot` يورث نفس الاستثناء) — يجب حلّه.
- `/` : ظاهرتان (شخصية `ForgeSentinel` الذهبية داخل `AwakeningLauncher hero` فوق مفتاح K + الدليل أسفل-يمين).
- `/build`: ظاهرتان (رصيف `[data-kx-mascot]` + شعار `r3-sentinel` في الشريط الجانبي — كلاهما `KnouxMascot`).
- 42 مسارًا عامًا بلا تميمة على `/wordpress` فقط، وباقي المسارات تميمة واحدة ظاهرة (الدليل أسفل-يمين 64×80).

## 5) قواعد التصميم/الثيم النافذة (يجب أن تظل في البرومبت التالي)

- **الكلمات قليلة، البصريات كثيرة** — أمر المالك الحرفي: لا كتباتبات كثيرة. كل قسم = عالم بحكاية ومشهد واحد قوي.
- **tokens فقط** (`--bg-0..`, `--bg-2`, `--brand`, `--gold`, `--violet-soft`, `--text-1..`) — `audit:colors` يحظر أي لون خام.
- **CSS منطقي فقط** (`inset-inline-*`, `margin-inline-*`, `padding-block-*`) — `audit:logical-css` يحظر physical properties و`text-align:left/right`.
- **لا بيانات مختلقة**: أرقام/عملاء/أسعار/تقييمات/حالات غير حقيقية = ممنوع؛ المحاكاة تُوسم «محاكاة توضيحية»؛ النواقص تظهر بصدق.
- **المحتوى HTML حقيقي قابل للفهرسة**؛ الـcanvas ديكور `aria-hidden`؛ البديل الثابت يحمل نفس المشهد بنفس التحكم.
- **وصولية وتفاعل**: لمس + لوحة مفاتيح + reduced motion + بدون WebGL؛ لا تغطية للنصوص؛ ولا قصّ/تراكب.
- **قفل الملفات الحساسة**: رأس الصفحة الرئيسية (`SiteHeader`)، الـSplash/Hero، WordPress Studio الداخلي (`/wordpress` جذر الاستوديو)، ومساحة Build — لا تُلمس أثناء العوالم العامة.
- **السمعة/الحركة**: 60fps ديسكتوب، 30 موبايل؛ لا دوران لا نهائي؛ الضوء من الجهة المقابلة للعنوان؛ 3 طبقات عمق؛ انعكاس RTL كامل.
- **بوابة العبور** `WorldGate` تعمل تلقائيًا من `registry.ts` لأي مسار مسجَّل — سجّل كل عالم جديد هناك عند إنشائه.
- **لكل عالم**: 5 أسطر توثيق (الحكاية، المشهد، فعل الزائر، ما يتعلمه، الحالة)، اختبار Playwright للتفاعل، صور «بعد» 1440/390 + reduced-motion/no-WebGL، وتحديث `docs/worlds/PROGRESS.md`.

## 6) الفجوات البصرية المفتوحة (مرتبة بالأولوية)

1. **PR #243** — **مُغلق**: دُمج في `main` عبر squash عند `614fa948` (2026-12-31) و`main == origin/main`؛ صافي الدمج 28 ملفًا (محرك `WorldStage`/`WorldGate` + المسبك 1.0 في `/products` + إصلاح Sonar في `bridge/src/projects.ts` + تحديث اختبار `sentinel-guide`). بقيت 4 ملاحظات SonarCloud طفيفة على `bridge/src/projects.ts` ظهرت في تحليل `main` بعد الدمج (S7780 ×3 + S6397) وأُصلحت في PR التوثيق/المتابعة.
2. **إكمال التميمة**: البنود الثمانية في §4 (يبدأ بإزالة import المكسور).
3. **العوالم 6.1 → 6.12** بالترتيب في `PLAN.md` — 11 عالمًا لم يبدأ أي منها، كل في فرع/PR مستقل من `main` محدَّث:
   6.1 `/wordpress/patterns` → 6.2 `/web` → 6.3 `/creative` → 6.4 `/solutions` → 6.6 `/wordpress` → 6.7 `/growth` → 6.8 `/labs` → 6.9 `/about`+`/work` → 6.10 `/contact`+Composer → 6.11 `/build/*` → 6.12 `/`+Footer.
4. **الصفحات المساندة** (`/store`, `/engineering`, `/signal*`, `/command/*`) + **صفحات الحساب/الامتثال** — توحيد ثيم ومراجعة بصرية بعد الاثني عشر.
5. **مراجعة بصرية نهائية لكل المسارات** (42 عامًا + ~40 build + ~14 command) ديسكتوب/موبايل: لا تراكب/قصّ/تمرير أفقي/أخطاء كونسول؛ صور «قبل/بعد».
6. **الأداء**: ميزانية السكربت (performance.spec) وأحجام الـchunks بعد إضافة ثلاثة/عوالم متعددة — تأكد من lazy-load لكل مشهد.

## 7) الأدوات والأوامر الجاهزة

```powershell
cd "K:\Knoux Projects\KNOuX Store\Base"
npm run lint; npm run typecheck; npm run build
npm run audit:colors; npm run audit:logical-css; npm run audit:dead; npm run audit:css-integrity
npm test
# خادم إنتاج على 3311:
$env:VERCEL_ENV='production'; npx next start -p 3311 -H 127.0.0.1   # في نافذة/خلفية منفصلة
# Playwright:
$env:KNOUX_E2E_REUSE_CURRENT='1'; npx playwright test e2e/software-universe.spec.ts --reporter=list
# لقطات سريعة لعالم:
node docs/worlds/shot-world.mjs --route /products --out docs/worlds/after/products-ar-desktop --lang ar --width 1440 --height 900 --motion full --webgl on
node docs/worlds/shot-dock.mjs --out docs/worlds/after/products-ar-desktop --lang ar --width 1440 --height 900
# مسح كامل للمسارات (54 صورة):
node docs/worlds/capture.mjs --out docs/worlds/after
```

## 8) الغرف/المراجع الأساسية

- `docs/worlds/PLAN.md` — خطة العوالم الاثني عشر + عقود لا تُخترق.
- `docs/worlds/PROGRESS.md` — سجل التقدم.
- `docs/mascot/INVENTORY.md` — جرد التميمة وأين كل وظيفة.
- `docs/worlds/NEXT_VISUALS_PROMPT.md` — **البرومبت الكامل الجاهز للمهام البصرية القادمة**.
- `src/components/worlds/*` — المحرك المشترك (نموذج يُحتذى لكل عالم جديد).
- `src/components/products/foundry/*` — العالم المرجعي 6.5.
- `src/components/mascot/*` — التميمة (بما فيها WIP الجديد).
- `tests/opening-budget.test.mjs` — عقد الميزانية/الإسقاطات (يمنع استيراد الكتالوجات في client surfaces).
- `playwright.config.ts` — المشاريع (desktop/tablet/mobile) و`reducedMotion: 'reduce'` افتراضيًا.
