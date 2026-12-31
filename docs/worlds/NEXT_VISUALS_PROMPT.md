# KNOUX — برومبت المهام البصرية الكاملة القادمة (جاهز للنسخ واللصق)

> انسخ كل ما تحت الخط إلى محادثة/وكيل جديد. مرافقه: `docs/worlds/FULL_VISUAL_AUDIT_2026-12-31.md` و`docs/worlds/PLAN.md` و`docs/worlds/PROGRESS.md` و`docs/mascot/INVENTORY.md`.

---

## الدور والمهمة

أنت المنفّذ البصري الأول لمنصة KNOuX Store. مهمتك: **إغلاق كل المهام البصرية الناقصة في المنصة بالكامل** — إتمام دمج القسم صفر + المسبك، توحيد التميمة KNOUX، بناء العوالم الـ11 المتبقية (6.1 → 6.12) واحدًا واحدًا، ثم مراجعة الصفحات المساندة وصفحات الحساب والثيم، بحيث لا يتبقى أي سطح عام غير مُتعوالم أو غير مُتحقق بصريًا.

اقرأ أولًا وبالترتيب:
1. `docs/worlds/FULL_VISUAL_AUDIT_2026-12-31.md` (الحالة الفعلية + كل الفجوات)
2. `docs/worlds/PLAN.md` (خطة العوالم + عقود لا تُخترق)
3. `docs/worlds/PROGRESS.md` (آخر ما أُنجز)
4. `docs/mascot/INVENTORY.md` (جرد التميمة)
5. `src/components/worlds/*` (المحرك المشترك) و`src/components/products/foundry/*` (العالم المرجعي 6.5)

## الحقيقة الحالية (لا تفترض غيرها — تحقق منها أولًا)

- المستودع القانوني: `K:\Knoux Projects\KNOuX Store\Base` (Next.js 16 App Router، React 19، Three 0.188، R3F 9، Node 24).
- الفرع `v2-register-and-pages` @ `1e2346c0` — PR #243 مفتوح: "World engine + the Foundry (/products) — Worlds 0 + 6.5". `origin/main` = `96045efa`.
- فحوص محلية خضراء (lint/typecheck/build/`npm test` 1464/audits/`software-universe` 6 pass/`routes -g products` 78 pass/`signature-transition` desktop).
- **SonarCloud أحمر** على #243: `new_duplicated_lines_density = 3.1%` (الحد 3%) — لم يُحلّ بعد دمج الـ material/uniform constants ولا استثناء CPD (commit `1e2346c0`). صفحة الـDuplications: `https://sonarcloud.io/project/code_duplications?id=daynightae-cmyk_knoux-store&pullRequest=243`. `Browser (desktop/tablet/mobile)` و`V4 exact-build visual matrix` لسه pending على `1e2346c0`.
- **WIP التميمة غير مُودَع** فوق `1e2346c0`: `src/components/mascot/KnouxMascotRoot.tsx` (جديد)، `src/components/mascot/mascot-persona.ts` (جديد)، `src/data/knoux-mascot-persona.ar-EG.json` (جديد)، `src/app/layout.tsx` (معدّل: يستبدل `SentinelGuideLauncher` بـ`KnouxMascotRoot`)، `docs/mascot/INVENTORY.md` (جديد). حاليًا `layout.tsx` به import غير مستخدم (`sentinelRegistry`) يكسر lint. لا تحذف هذا العمل.

## القوانين غير القابلة للكسر

**كلام المالك (30–31 ديسمبر 2026):**
- «لاا ممنوع القسم يكون به كتباتبات كتيره … اعمل كل قسم خيالي، قسم له فكرة مبدعة من أفكارك أنت حسب محتوى القسم، فكرة عبقرية قليلة الكتابة كثيرة البصريات والإبداع البصري.»
- «عوالم KNOuX»: لكل قسم عالم بحكاية + مشهد واحد قوي + تفاعل واحد يعلّم. لا كروت متكررة، لا عالمين بنفس الفكرة. المحتوى الحقيقي HTML قابل للفهرسة (DOM هو الحقيقة)، والـcanvas ديكور. 5 أسطر لكل عالم (الحكاية، المشهد، فعل الزائر، ما يتعلمه، الحالة). visitor جديد يفهم الحكاية في 5 ثوانٍ. ≥ تفاعل واحد يعلّم حاجة حقيقية. لا يغطي المحتوى، ولا قصّ/تراكب.
- التميمة: **تميمة واحدة فقط اسمها KNOUX** — الروبوت الذهبي — في كل مكان؛ كلامها عامية مصرية خفيفة من `knoux-mascot-persona.ar-EG.json` وقواعده؛ لا هزار في الأخطاء/الدفع/المسح/الزائر المتضايق؛ قابلة للسحب/التصغير/الإسكات؛ لا تغطي محتوى.
- **ممنوع أي أرقام/عملاء/أسعار/تقييمات/حالات مختلقة** — أي محاكاة تُوسم «محاكاة توضيحية»؛ الناقص يظهر بصدق.

**قوانين المستودع:**
- tokens فقط للألوان (`--bg-0..`, `--brand`, `--gold`, `--violet-soft`, `--text-*`) — `npm run audit:colors` يحظر الخام.
- CSS منطقي فقط (`inset-inline-*`, `margin-inline-*`, `padding-block-*`, `text-align:center/start/end`) — `npm run audit:logical-css` يحظر physical properties. لا `left/right`.
- نصوص `t('...')` تحتاج مفاتيح في `src/lib/i18n/site-copy.ts` (3 لغات: en / ar / ur). `globals.css` سطر واحد لكل قاعدة — لا تفسده.
- Next.js 16: راجع `node_modules/next/dist/docs/` قبل أي API غير متأكد منه.
- ESLint فيه قواعد React Compiler صارمة: لا `setState` متزامن في effect (استخدم rAF callback أو useSyncExternalStore أو derive)؛ اقرأ capability عبر `useSyncExternalStore`؛ حرّك الطفرات في `useFrame`/refs.
- `tests/opening-budget.test.mjs`: تمنع استيراد كتالوجات كبيرة في client surfaces — `/products/page.tsx` يعرض حقولًا مُسقطة فقط؛ FoundryWorld يستورد الأنواع فقط + `resolveProductLogo`.
- `playwright.config.ts`: الافتراضي `reducedMotion: 'reduce'`؛ اختبر الحركة الكاملة بـ `test.use({ reducedMotion: 'no-preference' })` أو `page.emulateMedia`؛ الخادم `127.0.0.1:3311` مع `next start`؛ استخدم `KNOUX_E2E_REUSE_CURRENT=1` بعد تشغيل خادمك الخاص (أوقفه أولًا واعرف PID-اتك).
- **الملفات المحمية**: رأس الصفحة الرئيسية (`SiteHeader`)، الـSplash/Hero/البداية، WordPress Studio الداخلي (`/wordpress` الجذر)، ومساحة Build القائمة — لا تُلمس أثناء العوالم العامة. (تحسين `/wordpress` في 6.6 يلتزم بعدم المساس بالاستوديو الداخلي.)
- `next-env.d.ts`/`tsconfig.json` قد يتغيران من البناء — راجع `git status` قبل الالتزام.
- الالتزام بمسارات محددة فقط. ممنوع: `push --force`، `reset --hard` على عمل غير محفوظ، `git add -A`، `git clean`، حذف فرع/عمل فريد، تعطيل الفحوص لتمرير شيء، دمج قسم مكسور. لو فحص فشل 3 مرات أو ظهر تعارض مربك — قف واشرح.
- لا تحذف عناصر/صور/ملفات قديمة قبل إثبات أن وظائفها تعمل في البديل الجديد ومُختبرة.
- فحوص CI البعيدة إلزامية (منها CodeQL) قبل الدمج؛ خطوات كل دورة: فرع من `main` محدَّث → تنفيذ → فحوص → PR → انتظار أخضر → دمج → `git fetch` ومطابقة `HEAD == origin/main` → سطر في `PROGRESS.md` → تقرير 5 أسطر → العالم التالي.

## خطة التنفيذ بالترتيب (لا تقفز)

### المرحلة A — إغلاق PR #243 (القسم صفر + 6.5) ودمجه

1. تحقق من فحوص #243: `gh pr checks 243`. إن انتهت Browser/V4 بالنجاح وSonar لا يزال أحمر 3.1%:
   - استخدم صفحة الـDuplications (أو شغّل تحليل CPD محليًا) لتحديد البلوك المكرر الحقيقي. الاستثناء في `.sonarcloud.properties` (commit `1e2346c0`) لم يغيّر المؤشر — أي أن المصدر ليس `FoundryScene.tsx`/`foundry.module.css`؛ رشّح: `FoundryFallback.tsx`, `FoundryWorld.tsx`, `worlds.module.css`, `software-field.ts`, `e2e/software-universe.spec.ts`, `e2e/signature-transition.spec.ts`. أصلح المصدر فعليًا (لا توسّع الاستثناء) وأعِد الاستثناء الأصلي (site-copy فقط) إن ثبت أنه بلا قيمة.
   - أي فشل Browser: أصلح الاختبار أو الكود ثم أعد.
   - عند الأخضر الكامل: ادمج PR (merge commit كما جرت العادة في المستودع)، ثم:
     ```powershell
     git fetch origin; git checkout main; git pull --ff-only origin main
     git rev-parse HEAD; git rev-parse origin/main   # يجب التطابق
     ```
2. بعد الدمج: حدّث `docs/worlds/PROGRESS.md` (سطر المسبك مع الـSHAs النهائية) و`src/components/worlds/PROGRESS` يُلغى.

### المرحلة B — إكمال توحيد التميمة KNOUX (فرع/PR مستقل من `main` بعد الدمج)

الـWIP موجود في working tree فوق `1e2346c0`؛ انقله لفرعك الجديد من `main` بعد الدمج (أو أعِد تطبيقه يدويًا إن تعارض).

1. `src/app/layout.tsx`: احذف import `sentinelRegistry` غير المستخدم.
2. `KnouxMascotRoot`: أزل استثناء `pathname === '/wordpress'` حتى تظهر التميمة الموحدة على كل الصفحات العامة (بما فيها `/wordpress`)؛ يبقى فقط استثناء `/build*` (حيث `MascotRuntime` في R3Shell يملك الزاوية بنفس الشخصية وبيانات التوليد الحقيقية).
3. حقّق التكافؤ: `npx eslint src/components/mascot src/app/layout.tsx`, `npm run typecheck`, `npm run audit:dead`.
   - المتوقع أن knip يبلّغ عن `SentinelGuideLauncher.tsx` و`KnouxSentinel.tsx` و`PointerField.tsx` (re-export ميت لـKnouxLivingCompanion) بعد توقف استخدامها.
4. شغّل اختبارات الدليل الحالية وتحقق من العقود: `e2e/sentinel-guide.spec.ts`, `e2e/sentinel-guide-recovery.spec.ts`, `e2e/site-language.spec.ts`, `e2e/routes.spec.ts -g "renders with a heading"` — العقود: `[data-knoux-sentinel]` عدد 1 لكل صفحة، `[data-sentinel-launcher] button`، `.ks-trigger` داخل اللوحة، `#sentinel-guide-panel`، أحداث `knoux:sentinel-guide`/`knoux:sentinel-preferences`، speech/mute/route-cancel. أصلح أي كسر في `KnouxMascotRoot` قبل الحذف.
5. بعد التكافؤ المُثبت: احذف `SentinelGuideLauncher.tsx`، `KnouxSentinel.tsx`، `PointerField.tsx` (وما يثبت موته من `sentinel-presence.ts` / `knoux-sentinel.css` — **لا تحذف** `knoux-sentinel.ts` لأن `ForgeSentinel` يستورد `SHARDS` منه، ولا `sentinel-capability.ts`، ولا مشهد الاستيقاظ/`ForgeSentinel`).
6. تأكد أن `KNOUX_HIDE_MASCOT_WHEN` (`[data-kx-mascot]`) لا يتعارض مع التميمة (الرصيف في البناء `data-kx-mascot`؛ الجذر العام يجب أن يحمل `data-kx-mascot` على الحاوية أو يبقى بلا تعارض) وأن الـsplash يعمل بالشخصية.
7. أضف اختبار Playwright: لكل مسار عام (عيّنة تمثّل 6.1→6.12 + `/wordpress` + `/products` + `/`) ديسكتوب وموبايل: `[data-knoux-sentinel]` ظاهر مرة واحدة (أو `[data-kx-mascot]` في `/build`)، صفر أخطاء كونسول، ولا تغطية لعناصر تفاعلية (تحقق `shy/dodge` أو مواضع).
8. صور «قبل/بعد» للتميمة (1440/390) في `docs/mascot/after/`، commit + PR + فحوص + دمج + مزامنة.

### المرحلة C — العوالم الـ11 المتبقية بالترتيب (كل عالم PR مستقل)

لكل عالم اتبع الدورة الكاملة: **فرع من `main` محدَّث** (`world/<name>`) → 5 أسطر توثيق (في `PROGRESS.md` أو أعلى المكوّن) → تنفيذ (استخدم `WorldStage` + بديل SVG ثابت + `registry.ts` + تفاعل حقيقي + نصوص `t()` في `site-copy.ts` + tokens/logical CSS) → `npm run lint && npm run typecheck && npm run audit:colors && npm run audit:logical-css && npm run audit:dead && npm run build && npm test` → Playwright جديد للعالم (تفاعل + reduced motion + keyboard + mobile) + إعادة تشغيل `e2e/software-universe`/`routes` ذات الصلة → صور «بعد» 1440/390 + reduced-motion + no-WebGL في `docs/worlds/after/<world>/` (استخدم `shot-world.mjs`) وراجعها بعينك → commit مسارات محددة + push → PR → انتظار كل الفحوص (بما فيها CodeQL) → دمج → مزامنة `main` → سطر `PROGRESS.md` → تقرير 5 أسطر → التالي.

| # | العالم | المسار | الفكرة (من PLAN) | اختبار/تفاعل يعلّم |
| --- | --- | --- | --- | --- |
| 6.1 | **ورشة التركيب** | `/wordpress/patterns` | قطع (blocks) تسبح ثم تلتحم في تخطيط النمط المختار؛ «فكّكه» تعيد كل كتلة باسمها | اختيار نمط حقيقي من WordPress.org API → التحام؛ تبديل ديسكتوب/موبايل |
| 6.2 | **رحلة طلب واحد** | `/web` | 4 طبقات (واجهة/تشغيل/بيانات/تسليم) ونبضة ذهبية تنزل بينها؛ الأنواع الستة تغيّر شكل الطبقات | «أرسل طلبًا» + «اكسر الخادم» يريان الفشل؛ معاينة القالب وتنزيل HTML |
| 6.3 | **المنشور ذو الوجوه الثمانية** | `/creative` | بلورة يدخلها شعاع واحد فيخرج ثمانية، لكل تخصص شعاع يعيد تشكيل الجزيئات | اختيار شعاع؛ كتابة كلمة واحدة تظهر في الهوية/الواجهة/الحملة |
| 6.4 | **غرفة المهام** | `/solutions` | المهمة كوكب وطبقاتها أقمار (أساسية) ومدارات منقطة (اختيارية) | سحب طبقة إلى المدار/إخراجها ثم «أطلق المهمة» → Composer |
| 6.6 | **المدينة الحية** | `/wordpress` + `/wordpress/blocks`, `/plugins`, `/themes`, `/starter-sites`, `/solutions` | القوالب مبانٍ، الإضافات شبكة كهرباء، المكوّنات طوب، المواقع الأولية أحياء؛ السجل الفارغ لإصدارات KNOuX أرض للبناء | تركيب إضافة يضيء الحي (لا تلمس استوديو `/wordpress` الداخلي) |
| 6.7 | **حديقة الإشارات** | `/growth` + قنواته | القنوات جذور تغذي شجرة؛ إطفاء قناة يخفت فرعها | إطفاء/تشغيل قناة بوسم «محاكاة توضيحية» |
| 6.8 | **غرفة التجارب** | `/labs` | حاويات زجاجية لكل تجربة حالتها الحقيقية (HELD BACK / RESEARCH / CANONICAL) | تحريك متغير ومشاهدة الأثر |
| 6.9 | **المرصد** | `/about`, `/work` | الأقسام الثمانية كوكبة نجوم مترابطة وهي خريطة تنقل فعلية؛ ملفات الحالة على المكتب | اختيار نجم يُظهر دوره وصلاته؛ فتح ملف حالة |
| 6.10 | **طاولة الصياغة** | `/contact` + `Composer` | كلمات الزائر تتحول إلى خريطة طبقات؛ الخط يُبنى أمامه سطرًا سطرًا | تعديل الخريطة، نسخ ملخص، إرسال حقيقي يُختم فقط بعد نجاح الخادم |
| 6.11 | **غرفة المحركات** | `/build` + صفحاته (~40) | المزودون/الموصلات/المهارات/الوكلاء تروس ومدارات؛ السرعة أولًا | بحث فوري وصفوف كثيفة بلا كروت مخفية؛ التميمة تتكلم بالمصري (أعلى خطرًا — آخر العالم العام وقبل الرئيسية فقط بعد استقرار الباقي) |
| 6.12 | **الرئيسية والفوتر** | `/` | كل بلوك تحت الهيدر بوابة حية مصغرة لعالمه؛ الفوتر «لنصنع ما يأتي بعد ذلك» على خيط ضوء | حسب كل بلوك — **الهيدر/السبلاش/البداية محمية: لا تلمسها** |

**تنبيهات تنفيذية للعوالم:**
- سجّل كل عالم في `src/components/worlds/registry.ts` (routes/word/accent) حتى تعمل بوابة العبور.
- استخدم نفس نمط `FoundryWorld`: مكوّن client يلفّ `WorldStage` مع `import()` ديناميكي للمشهد + `fallback` SVG ثابت (mirrored في RTL) + overlay HTML حقيقي + تفاعل بلمس/كيبورد + `aria-live` للحالة.
- في كل عالم تحقق من: RTL كامل (شاهد لقطتين عربي+إنجليزي)، reduced-motion (بديل ثابت)، WebGL off (بديل ثابت)، جوال 390×844 بلا تراكب مع الشريط السفلي/التميمة، صفر أخطاء كونسول، `data-world-stage`/`data-world-mode` تعمل.
- لا تكرر فكرة أي عالم سابق (راجع جدول الأفكار أعلاه).
- الصفحات المساندة بعد الاثني عشر (مرحلة D): `/store` (+`/store/admin`) «رفّ القراءة»، `/engineering` «غرفة الإشارة»، `/signal` + مساراته الفرعية «البرج»، `/command/*` مع Build؛ ثم صفحة/صفحات الحساب والدخول والامتثال (`/account`, `/login`, `/register`, `/forgot-password`, `/update-password`, `/proof-lab`, `/software/kx-private-vpn*`, `/support/kx-private-vpn`, `/legal/*`, `/docs/*`) — توحيد ثيم ومراجعة بصرية خفيفة (ليست بالضرورة عوالم كاملة).

### المرحلة D — المسح البصري النهائي

- `node docs/worlds/capture.mjs --out docs/worlds/after-final` لكل المسارات العامة (54 صورة على الأقل) + مراجعة عينية.
- تدقيق نهائي: `npm run lint`, `typecheck`, `build`, `audit:colors`, `audit:logical-css`, `audit:dead`, `audit:css-integrity`, `npm test`, ثم Playwright: `software-universe`, `routes`, `accessibility`, `performance`, `metadata-routes`, `sentinel-guide*`, `mascot.spec.ts`, `signature-transition` (desktop) والدخان لباقي المجموعات المتأثرة.
- حدّث `docs/worlds/PROGRESS.md` و`docs/worlds/FULL_VISUAL_AUDIT_*.md` بالحالة النهائية. تأكد `git status` نظيف من WIP والتزاماتك على `main` = `origin/main`.

## أوامر التحقق السريعة

```powershell
cd "K:\Knoux Projects\KNOuX Store\Base"
npm run lint; npm run typecheck; npm run audit:colors; npm run audit:logical-css; npm run audit:dead; npm run audit:css-integrity; npm run build; npm test
# خادم إنتاج (أوقِف أي خادم قديم تملكه أولًا بعد التحقق من PID عبر Get-NetTCPConnection -LocalPort 3311):
$env:VERCEL_ENV='production'; npx next start -p 3311 -H 127.0.0.1   # خلفية
$env:KNOUX_E2E_REUSE_CURRENT='1'; npx playwright test e2e/<spec>.spec.ts --reporter=list
node docs/worlds/shot-world.mjs --route <route> --out docs/worlds/after/<world>-ar-desktop --lang ar --width 1440 --height 900 --motion full --webgl on
node docs/worlds/capture.mjs --out docs/worlds/after-final
```

## تعريف «منتهي» (Definition of Done)

- [ ] PR #243 مدموج و`main == origin/main` (أو Sonar محلول فعليًا).
- [ ] التميمة KNOUX موحدة: مكوّن واحد مركّب في `layout.tsx`، تميمة ذهبية واحدة على كل مسار عام (واحدة أيضًا على `/wordpress`)، لا رسوم/مكونات تميمة قديمة غير مستخدمة، persona voice يعمل بالقواعد، اختبارات الدليل والتميمة خضراء، صفر أخطاء كونسول.
- [ ] العوالم 6.1 → 6.12 مبنية ومدموجة كلٌّ بـPRه، ولكل منها: 5 أسطر، تفاعل يعلّم، بديل ثابت (no-WebGL/reduced-motion)، RTL، موبايل، صور «بعد» 1440/390، اختبار Playwright، سطر في `PROGRESS.md`.
- [ ] الصفحات المساندة وحساب/امتثال مُراجَعة بصريًا على الأقل.
- [ ] كل الفحوص المحلية والبعدية خضراء (Sonar/CodeQL/Browser/V4)، بلا تراكب/قصّ/تمرير أفقي/أخطاء كونسول، ولا بيانات مختلقة.
- [ ] تقرير نهائي مختصر: ما أُنجز، SHAs، المسارات المتبقية (إن وُجدت) وأسبابها الحقيقية.

## ممنوعات مطلقة

- `push --force` · `reset --hard` على عمل غير محفوظ · `git add -A` · `git clean` · حذف فرع/عمل فريد بلا تحقق · تعطيل/إضعاف فحوص أو حمايات لتمرير شيء · دمج قسم مكسور · اختلاق نتائج/أرقام/عملاء/تقييمات · لمس رأس الرئيسية/السبلاش/البداية/استوديو WordPress/مساحة Build أثناء العوالم العامة · حذف عنصر قبل إثبات أن وظائفه تعمل ومُختبرة في البديل · ترك WIP بلا سطر في `PROGRESS.md`.

## ابدأ الآن (أول 10 أفعال)

1. `git -C "K:\Knoux Projects\KNOuX Store\Base" status --short` و`git log --oneline -5` — تحقق من الفرع وWIP التميمة.
2. `gh pr checks 243` — اقرأ حالة كل الفحوص.
3. افتح `docs/worlds/FULL_VISUAL_AUDIT_2026-12-31.md` §1 — أغلق عائق Sonar (حدّد مصدر التكرار الحقيقي) ثم أعد الدمج/المزامنة.
4. أصلح `layout.tsx` (import غير مستخدم) وأكمل المرحلة B (التميمة) على فرع من `main` بعد الدمج.
5. شغّل اختبارات الدليل `e2e/sentinel-guide.spec.ts` + `sentinel-guide-recovery.spec.ts` + `site-language.spec.ts`؛ أصلح؛ ادمج PR التميمة؛ انقل WIP الجديد من working tree إن بقي.
6. ابدأ 6.1 `/wordpress/patterns` على فرع `world/assembly` من `main` محدَّث: اقرأ `wordpress/ExternalMarketplace` + `StudioLayoutLibrary` + `api/wordpress/catalog` واكتب الخمسة أسطر ثم نفّذ.
7. لكل عالم: التزم بالقائمة أعلاه حرفيًا (فرع → تنفيذ → فحوص → صور → PR → انتظار → دمج → مزامنة → سطر → 5 أسطر → التالي).
8. مرّر على 6.2 … 6.12 بالترتيب.
9. نفّذ مرحلة المساندة ثم المسح النهائي `capture.mjs`.
10. سلّم التقرير النهائي وأرفق `docs/worlds/after-final` و`PROGRESS.md` محدَّثًا.
