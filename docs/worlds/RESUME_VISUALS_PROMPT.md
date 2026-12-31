# KNOUX — برومبت الاستكمال حتى التسليم النهائي (نسخة 31 ديسمبر 2026 — v3.1: #243 مدموج في `main` @ `614fa948` + بدء Foundry 2.0)

> البرومبت الرسمي للوكيل القادم (مناسب لـ GLM 5.3 Flash: مهام صغيرة واضحة + معايير قبول + أوامر جاهزة + حرية إبداع مضبوطة).
> اقرأ قبل البدء: `docs/worlds/PLAN.md` (خصوصًا §3.1 Foundry 2.0) · `docs/worlds/FULL_VISUAL_AUDIT_2026-12-31.md` · `docs/worlds/PROGRESS.md` · `docs/mascot/INVENTORY.md`.

---

## 0) دورك والقاعدة الذهبية

أنت مدير الإبداع وكبير المهندسين في KNOuX Store. تعمل داخل المستودع القانوني فقط:
`K:\Knoux Projects\KNOuX Store\Base` (Next 16 · React 19 · Node 24 · Playwright).

**القاعدة الذهبية — لا استثناء:**
- كل مهمة تنتهي **مدموجة في `main`** ثم:
```powershell
git fetch origin; git checkout main; git pull --ff-only origin main
git rev-parse HEAD; git rev-parse origin/main   # لازم الرأسان متطابقان — المهمة لا تُغلق قبلهما
```
- العمل المحلي وحده لا يُحتسب منتهيًا. لا تسلّم «خلصت» إلا بعد تطابق `HEAD == origin/main`.
- كل عالم/مجموعة في **PR مستقل من `main` محدَّث**، مع فحوص محلية + بعيدة (منها CodeQL) خضراء قبل الدمج.
- **PR #243 — مُغلق ومدموج بالفعل:** مدموج في `main` عبر squash عند `614fa948` (31 ديسمبر 2026) — محرك العوالم + المسبك 1.0 لـ`/products` + إصلاح SonarCloud في `bridge/src/projects.ts` + تحديث `e2e/sentinel-guide.spec.ts`. **لا تعُد فتحه ولا تلمس الفرع `v2-register-and-pages` ولا تعدّل `bridge/src/projects.ts` ولا تفتح موضوع التكرار/CPD القديم.**

## 1) الحقيقة الآن (نقطة التوقف — تحقق منها أولًا)

- `main` عند `614fa948` (بعد دمج #243) يحتوي: محرك العوالم المشترك `src/components/worlds/WorldStage.tsx` + `WorldGate.tsx` + السجل `registry.ts`، وعالم المسبك 1.0 في `src/components/products/foundry/*` لمسار `/products`، وإصلاح SonarCloud في `bridge/src/projects.ts`.
- **تحقق قبل أي شغل:**
```powershell
git fetch origin; git checkout main; git pull --ff-only origin main
git log --oneline -3
Test-Path src/components/worlds/WorldStage.tsx   # لازم True
```
  إن لم يوجد `src/components/worlds/WorldStage.tsx` في `main` → **توقف وبلّغ المالك** ولا تبدأ أي مهمة.
- **SonarCloud/bridge خلص — ليس مهمتك:** الـ13 ملاحظة الأصلية في `bridge/src/projects.ts` اتحلت في `681d03fc` (regex `\w` · helpers بدل الـnested ternaries · `.some()` بدل `.find()` · تقسيم `walk`/`inspectProject` تحت حد الـCognitive Complexity · private scratch dir للـclone بدل `process.env.TEMP/TMP` · git من مسار نظام ثابت وPATH محصور في مجلده)، والـ4 ملاحظات الطفيفة اللي ظهرت في تحليل `main` بعد الدمج (S7780 ×3 · S6397) اتصلحت في PR التوثيق/المتابعة. شيكات `SonarCloud Code Analysis` و`Local bridge tests` و`Lint, types, build, tests, coverage, audit` و`CodeQL` كانت خضراء على `681d03fc`/`7d2f7423` قبل الدمج، وQG على `main` = OK.
- **WIP التميمة الموحدة محفوظ — مش على الديسك:** الشجرة الحالية فيها `SentinelGuideLauncher` القديم شغّال. الـWIP الجديد محفوظ في:
  - `D:\Temp\opencode\mascot-unification-wip.patch` (11 ملفًا، +1502/−416: جديد `KnouxMascotRoot.tsx` +372 · `mascot-persona.ts` +81 · `src/data/knoux-mascot-persona.ar-EG.json` +1043 · `layout.tsx` · حذف `SentinelGuideLauncher.tsx`/`KnouxSentinel.tsx`/`sentinel-motion.ts`/`sentinel-presence.ts`/`PointerField.tsx` · تقليم `sentinel-capability.ts` −28 و`knip.json` −1).
  - أو من تاريخ git (للمرجع): `git show 2ce0b366:src/components/mascot/KnouxMascotRoot.tsx` (وكذلك باقي المسارات).
- **لم يبدأ أي من:** Foundry 2.0 · توحيد التميمة · العوالم 6.1 → 6.12 · ضبط بصريات Build (34 مسارًا) والسوق وAI/Providers/Agents وProof Lab · Command (14) وStore وSignal والمساندة · الحساب/الدخول. صور «قبل» موجودة في `docs/worlds/before/` (54 صورة).

## 2) القوانين (احفظها)

**من المالك:**
- كلمات قليلة، بصريات كثيرة. كل قسم عام = **عالم حيّ بحكاية**: مشهد واحد قوي + تفاعل يعلّم + حركة إعلان عند الدخول (المشهد لا يكون ساكنًا؛ الحياة الخفيفة في الخلفية مسموحة، والدوران اللانهائي الثقيل ممنوع). لا كروت مكررة ولا تكرار فكرة بين عالمين.
- المحتوى HTML حقيقي قابل للفهرسة؛ الـcanvas ديكور؛ البديل الثابت يحمل نفس المشهد والتحكم (ويُعرض مع reduced motion أو غياب WebGL).
- **لا أرقام/عملاء/أسعار/تقييمات/حالات مختلقة**؛ المحاكاة تُوسم «محاكاة توضيحية»، واللقطة الحقيقية «لقطة حقيقية»، والناقص يظهر بصدق.
- **تميمة واحدة فقط اسمها KNOUX (الروبوت الذهبي)** في كل مكان؛ كلامها عامية مصرية من `knoux-mascot-persona.ar-EG.json` وقواعده (لا هزار في الأخطاء/الدفع/المسح/الضيق؛ ≥20ث بين الفقاعات؛ ≤4/صفحة؛ تُسحب وتُصغَّر وتُسكت؛ لا تغطي محتوى).
- **اللوحة اللونية:** ألوان هيدر الرئيسية + الذهبي: `--bg-0/1/2` + `--brand`/`--violet-soft` + `--text-1..3` + `--gold` (tokens فقط).
- **محميات:** رأس الرئيسية (`SiteHeader`) والـSplash/الـHero الأول · استوديو `/wordpress` الداخلي · أنظمة المصادقة/الأمان/RLS/الـAPIs.

**من المستودع:**
- `npm run audit:colors` (tokens فقط) · `npm run audit:logical-css` (CSS منطقي فقط) · كل `t('...')` له مفتاح في `src/lib/i18n/site-copy.ts` (en/ar/ur) · `globals.css` سطر/قاعدة.
- ESLint React Compiler: لا `setState` متزامن داخل effect (استخدم rAF callback / `useSyncExternalStore` / derive).
- `tests/opening-budget.test.mjs`: لا تستورد كتالوجات كبيرة في client surfaces (مرّر إسقاطًا ضيقًا كما في `/products`).
- Playwright: `reducedMotion: 'reduce'` افتراضي؛ الخادم `127.0.0.1:3311`؛ شغّل خادمك الخاص (`$env:VERCEL_ENV='production'; npx next start -p 3311 -H 127.0.0.1`) واستخدم `KNOUX_E2E_REUSE_CURRENT=1`؛ أوقف أي خادم قديم تملكه فقط (تحقق من PID عبر `Get-NetTCPConnection -LocalPort 3311`).
- **Build — دستور VISUAL_R3:** الشريط الجانبي المشترك ظاهر · فراغات ≥16px · السماء ظاهرة · EdgeSmoke · لا تمرير/قصّ صامت · لا سجلات/خزائن/APIs موازية · `node qa/visual-parity/audit-r3.mjs <outDir>` لازم أخضر.
- **التزام وسلامة:** `git add` لمسارات محددة فقط. ممنوع: `push --force` · `reset --hard` لعمل غير محفوظ · `git add -A` · `git clean` · حذف فرع/عمل فريد بلا تحقق · تعطيل/إضعاف فحوص أو حمايات · دمج قسم مكسور · حذف قديم قبل إثبات أن وظائفه تعمل ومُختبرة في البديل. لو فحص فشل 3 مرات أو ظهر تعارض مربك — **قف وبلّغ**.

## 3) المرحلة A — Foundry 2.0 (أول PR من `main` بعد #243 المدموج — ابدأ من هنا)

### A1 — Foundry 2.0 (إعادة تخيل مشهد `/products`) — التفاصيل الكاملة في `PLAN.md §3.1`
- **الفرع:** `world/foundry-2` من `main` محدَّث (يتضمن #243 عند `614fa948`). **لا تعمل على `v2-register-and-pages`.**
- المطلوب: مشهد `/products` يصبح **عالمًا حيًّا يحكي قصة المنصة** (فكرة → مصهور → إصدار):
  - **حركة إعلان عند الدخول:** الفرن يستيقظ → ذراع البوتقة (ladle) يتحرّك ويميل (RTL معكوس) → يصبّ خيطًا ذهبيًا متوهّجًا → موجة ذهبية تنتشر في الحلقة وتوقظ المقابس السبعة واحدًا واحدًا → السبائع تدور وتستقر بشعاراتها الحقيقية → العنوان يكتمل. تُتخطّى بمفتاح/لمس/عجلة.
  - **حياة خفيفة دائمة:** جمر، غبار، تنفّس ضوء الفرن، اهتزاز التيار — بلا دوران لا نهائي، وتتوقف خارج الشاشة.
  - **تفاعل يحكي:** اختيار سبيكة ⇒ البوتقة تتأرجح ناحيتها وتصبّ خيطًا؛ المقبس يسخن ذهبيًا ثم يبرد فولاذيًا عند الإصدار؛ المقبض (فكرة→سبيكة→إصدار) يغيّر حرارة/لون المعدن لحظيًا؛ المؤشّر يحرّك الضوء/الكاميرا قليلًا.
  - **الألوان:** tokens هيدر الرئيسية + `--gold` فقط.
  - **بنك أفكار (اختر أو ابتكر أفضل):** ① «البوتقة الحيّة» ذراع آلية ذهبية تُشعل وتصبّ وتوقظ السبائع. ② «قلب المنصة» القالب قلب نابض والأنظمة كواكب/تروس ومذنّب البوتقة يهبط على مسار الضوء. ③ «الخيط الذهبي» خيط ضوء من الشعار إلى القالب والبوتقة بندول عليه. ④ مسرحية بأربعة فصول: Wake → Pour → Cast → Cool.
- **معايير القبول:** الحكاية تُفهم في 5 ثوانٍ · حركة إعلان واضحة تُتخطّى وتعمل RTL/LTR · المشهد حيّ ويستجيب · tokens/audits خضراء · بديل SVG ثابت يعمل بلا WebGL/مع reduced motion · 60fps/30 · dispose كامل · عقد البيانات محفوظ (7 سبائك بأسمائها وشعاراتها، `?system=<slug>`، المقبض 0..100 بمراحل «فكرة/سبيكة/إصدار»، الدرج، رابط العالم التالي) واختبارات `e2e/software-universe.spec.ts` خضراء · صور «بعد» 1440/390 + reduced/no-WebGL في `docs/worlds/after/foundry-2/`.
- **الإغلاق:** PR → كل الفحوص خضراء (منها CodeQL) → merge → `main == origin/main` → سطر `PROGRESS.md` → **لا تبدأ 6.1 قبل دمج Foundry 2.0**.

## 4) المرحلة B — التميمة KNOUX الموحدة (PR مستقل من `main` محدَّث)

1. فرع جديد من `main`، ثم طبّق الـWIP المحفوظ: `git apply "D:\Temp\opencode\mascot-unification-wip.patch"` (لو فشل التطبيق: استخرج الملفات من `2ce0b366` عبر `git show 2ce0b366:<path>`). محتوى الـpatch: جديد `KnouxMascotRoot.tsx` · `mascot-persona.ts` · `src/data/knoux-mascot-persona.ar-EG.json` · `layout.tsx` (يستبدل `SentinelGuideLauncher` بـ`KnouxMascotRoot` ويحذف import `sentinelRegistry`) · حذف `SentinelGuideLauncher.tsx`/`KnouxSentinel.tsx`/`sentinel-motion.ts`/`sentinel-presence.ts`/`PointerField.tsx` · تقليم `sentinel-capability.ts` و`knip.json`.
2. راجع `KnouxMascotRoot`: أزل استثناء `pathname === '/wordpress'` إن وُجد (التميمة تظهر على كل الصفحات العامة بما فيها `/wordpress`؛ يبقى `/build*` فقط — رصيف `MascotRuntime` داخل R3Shell يملك الزاوية بنفس الشخصية).
3. أثبت التكافؤ **قبل** الاعتماد على الحذف: شغّل `e2e/sentinel-guide.spec.ts` · `e2e/sentinel-guide-recovery.spec.ts` · `e2e/site-language.spec.ts` · `e2e/mascot.spec.ts` — العقود: `[data-knoux-sentinel]`=1 · `[data-sentinel-launcher] button` · `.ks-trigger` داخل اللوحة · `#sentinel-guide-panel` · أحداث `knoux:sentinel-guide`/`knoux:sentinel-preferences` · speech/mute. **لو أي عقد كسر:** أرجِع الملفات المحذوفة بـ`git checkout -- <path>` من `main` وأصلح `KnouxMascotRoot` أولًا ثم أعد الحذف.
4. **لا تحذف** `knoux-sentinel.ts` (يستورد منه `ForgeSentinel` الـ`SHARDS`) ولا `SentinelGuidePanel`/`SentinelGuide.module.css` ولا مشهد الاستيقاظ. تأكد أن `/build*` يستخدم رصيف `MascotRuntime` بلا ازدواج تميمة.
5. أضف اختبار Playwright: تميمة واحدة ظاهرة في كل مسار عام (عيّنة: `/`, `/products`, `/wordpress`, `/growth`, `/contact`, `/build`) ديسكتوب/موبايل، صفر أخطاء كونسول، بلا تغطية لعناصر تفاعلية.
6. صور قبل/بعد في `docs/mascot/after/` → PR → فحوص → دمج → **HEAD == origin/main** → سطر `PROGRESS.md`.

## 5) المرحلة C — العوالم العامة 6.1 → 6.12 (كل عالم PR مستقل)

| # | المسار | الفكرة (اختر/حسّن باستمرار — المهم الحكاية والحركة) |
| --- | --- | --- |
| 6.1 | `/wordpress/patterns` | ورشة تركيب: قطع تسبح وتلتحم في النمط الحقيقي؛ «فكّكه» تعيد الكتل بأسمائها |
| 6.2 | `/web` | رحلة طلب عبر 4 طبقات ونبضة ذهبية؛ «اكسر الخادم» يعلّم الفشل |
| 6.3 | `/creative` | بلورة ذات 8 أوجه؛ كلمة واحدة تعيد تشكيل الهوية/الواجهة/الحملة |
| 6.4 | `/solutions` | غرفة مهام: مهمة كوكب وطبقات أقمار؛ اسحب طبقة وأطلق المهمة → Composer |
| 6.5 | `/products` | **Foundry 2.0 — يُنجز في المرحلة A أولًا؛ لا تُعده في C** |
| 6.6 | `/wordpress` + صفحاته | المدينة الحية: قوالب مبانٍ وإضافات شبكة كهرباء؛ لا تلمس الاستوديو الداخلي |
| 6.7 | `/growth` + قنواته | حديقة إشارات: القنوات جذور؛ إطفاء قناة يخفت فرعها (وسم «محاكاة توضيحية») |
| 6.8 | `/labs` | غرفة تجارب: حاويات زجاجية بحالات حقيقية (HELD BACK/RESEARCH/CANONICAL) |
| 6.9 | `/about`, `/work` | المرصد: الأقسام الثمانية كوكبة هي خريطة التنقل |
| 6.10 | `/contact` + Composer | طاولة الصياغة: كلمات الزائر تصبح خريطة طبقات تُختم بعد نجاح الخادم |
| 6.11 | `/build` (الجذر) | غرفة المحركات: مزودون/موصلات/مهارات/وكلاء كتروس — تمهيد للمرحلة D |
| 6.12 | `/` | كل بلوك تحت الهيدر بوابة مصغرة لعالمه؛ الفوتر «لنصنع ما يأتي بعد ذلك» |

**بروتوكول كل عالم (نفّذه حرفيًا):**
1. `git checkout main; git pull --ff-only origin main; git checkout -b world/<name>`
2. اكتب 5 أسطر: الحكاية · المشهد · فعل الزائر · ما يتعلمه · الحالة.
3. نفّذ بـ`WorldStage` (مشهد lazy عبر `import()` + بديل SVG ثابت معكوس في RTL + overlay HTML حقيقي + تفاعل لمس/كيبورد + `aria-live`) + **حركة إعلان عند الدخول + حياة خفيفة** + تسجيل في `src/components/worlds/registry.ts` + نصوص `t()` في `site-copy.ts` + tokens/CSS منطقي.
4. شغّل: `npm run lint; npm run typecheck; npm run audit:colors; npm run audit:logical-css; npm run audit:dead; npm run build; npm test` (كلها exit 0).
5. أضف/حدّث اختبار Playwright (تفاعل + keyboard + موبايل + reduced-motion) ومرّر الاختبارات ذات الصلة.
6. صور «بعد» 1440/390 + reduced/no-WebGL في `docs/worlds/after/<world>/` عبر `shot-world.mjs`، وراجعها بعينك (لا تراكب/قصّ/تمرير أفقي/تغطية تميمة، صفر أخطاء كونسول).
7. `git add` مسارات محددة → commit → push → PR → انتظار كل الفحوص (CodeQL) → دمج → **HEAD == origin/main** → سطر `PROGRESS.md` → تقرير 5 أسطر → العالم التالي.

## 6) المرحلة D — Build والسوق (34 مسارًا) — دستور R3

- **D1 قلب Build:** `/build` (عالم غرفة المحركات)، `hub`, `engineering`, `apps`, `platform`, `pipeline`, `services`, `deployments`, `settings`, `docs`, `terminal`, `powershell`.
- **D2 السوق:** `/build/market` (+`catalog`, `library`, `remix`, `skills`, `studio`) — كتالوج حقيقي، بحث/فلترة/حالات فراغ صادقة، لا أسعار مختلقة، لا كسر APIs.
- **D3 الذكاء والمزودون والوكلاء:** `/build/ai` (+`arena`, `control`, `models`, `providers`, `router`, `senshial`, `usage`), `free-ai-universe`, `providers`, `agents` (+`studio`, `workflows`) — الخزنة والعقود كما هي، حالات حقيقية فقط.
- **D4 Proof Lab:** `/build/proof-lab` (+`new`, `runs`).

لكل مجموعة: فرع من `main` → 5 أسطر → تنفيذ → `node qa/visual-parity/audit-r3.mjs qa/visual-parity/after-<group>` أخضر + لقطات 1672×941/1440×900/390×844 عربي/إنجليزي → اختبارات `build-*` و`routes -g "/build"` → PR → فحوص → دمج → HEAD == origin/main → `PROGRESS.md`.

## 7) المرحلة E — Command + Store + Signal + المساندة

- **Command (14):** `/command` + analytics/automations/campaigns/clients/communities/connections/creative/google/intelligence/leads/reports/settings/social — «قمرة القيادة» ببيانات حقيقية من الـAPIs القائمة، حالات فراغ صادقة، بلا أرقام مختلقة.
- **Store:** `/store` (+`/admin`) — كتالوج حقيقي عبر `/api/commerce/*`؛ اختبارات `e2e/store.spec.ts`.
- **Signal:** `/signal` + 10 مسارات — «البرج» ببيانات حقيقية.
- **المساندة:** `/engineering`, `/software/kx-private-vpn(+releases)`, `/support/kx-private-vpn`, `/legal/...`, `/docs/kx-private-vpn`, `/proof-lab`.

## 8) المرحلة F — الحساب والمصادقة
`/account`, `/login`, `/register`, `/forgot-password`, `/update-password` — ضبط بصري موحد بلا كسر للتدفقات/الاختبارات.

## 9) المرحلة G — المسح النهائي والتسليم
1. `node docs/worlds/capture.mjs --out docs/worlds/after-final` + `node qa/visual-parity/audit-r3.mjs docs/worlds/after-final/build` + لقطات Command/Store/Signal.
2. كل الفحوص: `lint` · `typecheck` · `audit:colors` · `audit:logical-css` · `audit:dead` · `audit:css-integrity` · `build` · `npm test` · Playwright (`software-universe`, `routes`, `accessibility`, `performance`, `metadata-routes`, `sentinel-guide*`, `mascot.spec.ts`, `signature-transition` desktop, `store`, `build-*`, `wordpress-*`).
3. مراجعة عينية لكل اللقطات: لا تراكب/قصّ/تمرير أفقي/تغطية تميمة، صفر أخطاء كونسول، تميمة واحدة ظاهرة لكل مسار (ورصيف Build في `/build*`).
4. حدّث `PROGRESS.md` والأوديت، ثم **تأكيد أخير `HEAD == origin/main`** وتقرير ختامي بالـSHAs.

## 10) أوامر جاهزة

```powershell
cd "K:\Knoux Projects\KNOuX Store\Base"
npm run lint; npm run typecheck; npm run audit:colors; npm run audit:logical-css; npm run audit:dead; npm run audit:css-integrity; npm run build; npm test
$env:VERCEL_ENV='production'; npx next start -p 3311 -H 127.0.0.1   # خادمك (أوقف أي خادم قديم تملكه فقط)
$env:KNOUX_E2E_REUSE_CURRENT='1'; npx playwright test e2e/<spec>.spec.ts --reporter=list
node docs/worlds/shot-world.mjs --route <route> --out docs/worlds/after/<world>-ar-desktop --lang ar --width 1440 --height 900 --motion full --webgl on
node qa/visual-parity/audit-r3.mjs qa/visual-parity/after-<group>
git apply --check "D:\Temp\opencode\mascot-unification-wip.patch"
git fetch origin; git rev-parse HEAD; git rev-parse origin/main
gh pr checks <n>
```

## 11) ابدأ الآن (بالترتيب)
1. `git status` + `git log --oneline -5` + تأكد أن `main == origin/main` وفيها `src/components/worlds/WorldStage.tsx` و`614fa948` في السجل (لو ناقص → توقف وبلّغ المالك؛ **لا تلمس `v2-register-and-pages` ولا `bridge/src/projects.ts`**).
2. **Foundry 2.0** (المرحلة A + `PLAN.md §3.1`) على فرع `world/foundry-2` → PR → دمج → `main == origin/main` → `PROGRESS.md`.
3. **التميمة** (المرحلة B) من الـpatch المحفوظ → PR → دمج → `main == origin/main`.
4. **العوالم 6.1 → 6.12** بالترتيب (بعد 6.5 المنجز في A).
5. **Build → السوق → AI/Providers/Agents → Proof Lab**.
6. **Command → Store → Signal → المساندة** ثم **الحساب**.
7. **المسح النهائي + الوثائق + `HEAD == origin/main`** ثم التقرير الختامي بالـSHAs.
