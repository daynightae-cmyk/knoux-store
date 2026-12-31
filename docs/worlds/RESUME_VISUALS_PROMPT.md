# KNOUX — برومبت الاستكمال حتى التسليم النهائي (نسخة 31 ديسمبر 2026 — إعادة تخيل المسبك + الموقع كامل)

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

## 1) الحقيقة الآن (نقطة التوقف)

- الفرع `v2-register-and-pages` @ `1e2346c0` — **PR #243 مفتوح** (المحرك المشترك + المسبك `/products`)؛ `origin/main` = `96045efa`.
- على `1e2346c0`: كل فحوص GitHub **خضراء** (Browser desktop/tablet/mobile · V4 visual matrix · CodeQL · Lint/types/build/tests · Vercel) **إلا SonarCloud**:
  - فاشل بسبب شرط واحد: `Duplication on New Code = 3.1%` (المطلوب ≤ 3%) — الـ check **Required**.
  - الاستثناء في `.sonarcloud.properties` (commit `1e2346c0`) لم يغيّر الرقم ⇒ التكرار الحقيقي في مكان آخر.
  - صفحة الـDuplications (يفتحها المالك بجلسته): `https://sonarcloud.io/project/code_duplications?id=daynightae-cmyk_knoux-store&pullRequest=243`
  - التحذيرات الأخرى (Unknown property 'geometry' …) إيجابيات كاذبة على خصائص Three.js JSX ولا تُسقط الـ gate.
- **رأي المالك في المسبك الحالي (المشهد الثابت) — مرفوض بصريًا:** «الـ ladle بالأعلى لا شيء يحرّكه… ليس هناك فكرة؛ أريد قصة أو شيئًا 3D حقيقيًا مُلهمًا غير ثابت… فكرة غير تقليدية مبهرة هي هدف المنصة… الألوان كألوان الهيدر هوم ومعاهم الأصفر… قصة للمستخدم.» ⇒ **مطلوب Foundry 2.0 (§3.1 في PLAN.md) قبل/مع دمج #243.**
- **WIP التميمة غير مُودَع فوق `1e2346c0` — لا تفقده:** `src/components/mascot/KnouxMascotRoot.tsx` · `mascot-persona.ts` · `src/data/knoux-mascot-persona.ar-EG.json` · `src/app/layout.tsx` (يستبدل SentinelGuideLauncher بـKnouxMascotRoot؛ فيه import غير مستخدم `sentinelRegistry` يكسر lint) · `docs/mascot/INVENTORY.md`.
- **العوالم 6.1 → 6.12 لم يبدأ أي منها**، وكذلك ضبط بصريات Build (34 مسارًا) والسوق وAI/Providers/Agents وCommand (14) وStore وSignal والحساب.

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

## 3) المرحلة A — أغلق #243: Sonar + Foundry 2.0 (ابدأ من هنا)

### A1 — Foundry 2.0 (إعادة تخيل المشهد) — التفاصيل الكاملة في `PLAN.md §3.1`
المطلوب: مشهد `/products` يصبح **عالمًا حيًّا يحكي قصة المنصة** (فكرة → مصهور → إصدار):
- **حركة إعلان عند الدخول:** الفرن يستيقظ → ذراع البوتقة (ladle) يتحرّك ويميل (RTL معكوس) → يصبّ خيطًا ذهبيًا متوهّجًا → موجة ذهبية تنتشر في الحلقة وتوقظ المقابس السبعة واحدًا واحدًا → السبائع تدور وتستقر بشعاراتها الحقيقية → العنوان يكتمل. تُتخطّى بمفتاح/لمس/عجلة.
- **حياة خفيفة دائمة:** جمر، غبار، تنفّس ضوء الفرن، اهتزاز التيار — بلا دوران لا نهائي، وتتوقف خارج الشاشة.
- **تفاعل يحكي:** اختيار سبيكة ⇒ البوتقة تتأرجح ناحيتها وتصبّ خيطًا؛ المقبس يسخن ذهبيًا ثم يبرد فولاذيًا عند الإصدار؛ المقبض (فكرة→سبيكة→إصدار) يغيّر حرارة/لون المعدن لحظيًا؛ المؤشّر يحرّك الضوء/الكاميرا قليلًا.
- **الألوان:** tokens هيدر الرئيسية + `--gold` فقط.
- **بنك أفكار (اختر أو ابتكر أفضل):** ① «البوتقة الحيّة» ذراع آلية ذهبية تُشعل وتصبّ وتوقظ السبائع. ② «قلب المنصة» القالب قلب نابض والأنظمة كواكب/تروس ومذنّب البوتقة يهبط على مسار الضوء. ③ «الخيط الذهبي» خيط ضوء من الشعار إلى القالب والبوتقة بندول عليه. ④ مسرحية بأربعة فصول: Wake → Pour → Cast → Cool.
- **معايير القبول:** الحكاية تُفهم في 5 ثوانٍ · حركة إعلان واضحة تُتخطّى وتعمل RTL/LTR · المشهد حيّ ويستجيب · tokens/audits خضراء · بديل SVG ثابت يعمل بلا WebGL/مع reduced motion · 60fps/30 · dispose كامل · عقد البيانات محفوظ (7 سبائك بأسمائها وشعاراتها، `?system=<slug>`، المقبض 0..100 بمراحل «فكرة/سبيكة/إصدار»، الدرج، رابط العالم التالي) واختبارات `e2e/software-universe.spec.ts` خضراء · صور «بعد» 1440/390 + reduced/no-WebGL في `docs/worlds/after/foundry-2/`.
- **الالتزام:** اشتغل على فرع #243 الحالي (`v2-register-and-pages`) وأضف commits، أو ادمج #243 أولًا ثم Foundry 2.0 كأول PR بعده — **لا تبدأ 6.1 قبل إنهاء Foundry 2.0 ودمجه**.

### A2 — Sonar (شرط إلزامي للدمج)
1. افتح صفحة الـDuplications أعلاه (أو اطلب لقطة من المالك) وحدّد الملف/السطور المكررة الحقيقية.
2. أصلح التكرار فعليًا؛ أرجع `.sonarcloud.properties` لأصله (site-copy فقط) إن ثبت أن الاستثناء بلا قيمة.
3. `gh pr checks 243` حتى يبقى كل شيء أخضر (أو auto-merge squash يكتمل)، ثم:
```powershell
git fetch origin; git checkout main; git pull --ff-only origin main
git rev-parse HEAD; git rev-parse origin/main
```
4. حدّث `docs/worlds/PROGRESS.md` (سطر الدمج + SHAs).

## 4) المرحلة B — التميمة KNOUX الموحدة (PR مستقل من `main` محدَّث)

1. انقل WIP الموجود (أو أعد تطبيقه يدويًا إن تعارض).
2. `src/app/layout.tsx`: احذف import `sentinelRegistry` غير المستخدم.
3. `KnouxMascotRoot`: أزل استثناء `pathname === '/wordpress'` (تبقى `/build*` فقط — رصيف `MascotRuntime` داخل R3Shell يملك الزاوية بنفس الشخصية).
4. شغّل وتحقّق: `e2e/sentinel-guide.spec.ts` · `e2e/sentinel-guide-recovery.spec.ts` · `e2e/site-language.spec.ts` — العقود: `[data-knoux-sentinel]`=1 · `[data-sentinel-launcher] button` · `.ks-trigger` داخل اللوحة · `#sentinel-guide-panel` · أحداث `knoux:sentinel-guide`/`knoux:sentinel-preferences` · speech/mute. أصلح أي كسر قبل الحذف.
5. بعد إثبات التكافؤ: احذف `SentinelGuideLauncher.tsx` + `KnouxSentinel.tsx` + `PointerField.tsx` فقط. **لا تحذف** `knoux-sentinel.ts` (يستورد منه `ForgeSentinel` الـ`SHARDS`) ولا `sentinel-capability.ts` ولا مشهد الاستيقاظ.
6. أضف اختبار Playwright: تميمة واحدة ظاهرة في كل مسار عام (عيّنة: `/`, `/products`, `/wordpress`, `/growth`, `/contact`, `/build`) ديسكتوب/موبايل، صفر أخطاء كونسول، بلا تغطية لعناصر تفاعلية.
7. صور قبل/بعد في `docs/mascot/after/` → PR → فحوص → دمج → **HEAD == origin/main** → `PROGRESS.md`.

## 5) المرحلة C — العوالم العامة 6.1 → 6.12 (كل عالم PR مستقل)

| # | المسار | الفكرة (اختر/حسّن باستمرار — المهم الحكاية والحركة) |
| --- | --- | --- |
| 6.1 | `/wordpress/patterns` | ورشة تركيب: قطع تسبح وتلتحم في النمط الحقيقي؛ «فكّكه» تعيد الكتل بأسمائها |
| 6.2 | `/web` | رحلة طلب عبر 4 طبقات ونبضة ذهبية؛ «اكسر الخادم» يعلّم الفشل |
| 6.3 | `/creative` | بلورة ذات 8 أوجه؛ كلمة واحدة تعيد تشكيل الهوية/الواجهة/الحملة |
| 6.4 | `/solutions` | غرفة مهام: مهمة كوكب وطبقات أقمار؛ اسحب طبقة وأطلق المهمة → Composer |
| 6.5 | `/products` | Foundry 2.0 (المرحلة A) |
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
git fetch origin; git rev-parse HEAD; git rev-parse origin/main
gh pr checks <n>
```

## 11) ابدأ الآن (بالترتيب)
1. `git status` + `git log --oneline -5` + `gh pr checks 243` (لا تفقد WIP التميمة).
2. **Foundry 2.0** (§3 من هذا البرومبت و`PLAN.md §3.1`) + إصلاح تكرار Sonar الحقيقي (صفحة Duplications) → دمج #243 → `main == origin/main`.
3. **التميمة** (المرحلة B) → دمج → `main == origin/main`.
4. **العوالم 6.1 → 6.12** بالترتيب.
5. **Build → السوق → AI/Providers/Agents → Proof Lab**.
6. **Command → Store → Signal → المساندة** ثم **الحساب**.
7. **المسح النهائي + الوثائق + `HEAD == origin/main`** ثم التقرير الختامي بالـSHAs.
