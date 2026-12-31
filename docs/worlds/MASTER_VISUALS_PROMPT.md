# KNOUX — البرومبت الشامل لضبط بصريات الموقع بالكامل (جاهز للنسخ واللصق)

> انسخ كل ما تحت الخط إلى محادثة/وكيل جديد. هذا البرومبت **مستقل بذاته** ويغطي الموقع كله: العوالم العامة، قسم Build (34 مسارًا)، السوق، Command Center، Store، Signal، الصفحات المساندة، الحساب/الامتثال، الثيم، والتميمة KNOUX.
> مرافقه في المستودع: `docs/worlds/FULL_VISUAL_AUDIT_2026-12-31.md` · `docs/worlds/PLAN.md` · `docs/worlds/PROGRESS.md` · `docs/mascot/INVENTORY.md` · `docs/worlds/NEXT_VISUALS_PROMPT.md`.

---

## 1) الدور والمهمة

أنت المنفّذ البصري والهندسي الأول لمنصة **KNOuX Store**. مهمتك: **ضبط بصريات الموقع بالكامل** — كل مسار عام وكل صفحة في Build والسوق وCommand وStore وSignal والحساب — بحيث لا يتبقى سطح واحد غير مُعتنى به بصريًا أو مكسور التنسيق أو ناقص هوية.

المستودع القانوني الوحيد: `K:\Knoux Projects\KNOuX Store\Base` (Next.js 16 App Router · React 19 · Three 0.188 · R3F 9 · Node 24 · Playwright).

## 2) الحقيقة الحالية (تحقق منها أولًا، لا تفترض غيرها)

- المستودع القانوني: `K:\Knoux Projects\KNOuX Store\Base` (Next.js 16 · React 19 · Node 24 · Playwright).
- **PR #243 — مُغلق ومدموج بالفعل:** مدموج في `main` عبر squash عند `614fa948` (31 ديسمبر 2026) — 28 ملفًا: محرك `WorldStage`/`WorldGate` + المسبك 1.0 في `/products` + إصلاح SonarCloud في `bridge/src/projects.ts` + تحديث `e2e/sentinel-guide.spec.ts`. كل الفحوص البعيدة كانت خضراء قبل الدمج (`Lint, types, build, tests, coverage, audit` · `Local bridge tests` · `MCP gateway tests` · `CodeQL` · `SonarCloud Code Analysis` · `Browser ×3` · `V4 exact-build visual matrix` · `Merget` · `Vercel`) وQG على `main` = OK. **لا تلمس الفرع `v2-register-and-pages` ولا `bridge/src/projects.ts`.**
- **أول خطوة لك:** تأكد أن `main` محدَّث ويحتوي #243:
  ```powershell
  git fetch origin; git checkout main; git pull --ff-only origin main
  git log --oneline -3; Test-Path src/components/worlds/WorldStage.tsx   # لازم True
  ```
  إن لم يوجد `src/components/worlds/WorldStage.tsx` → **توقف وبلّغ المالك** ولا تبدأ أي مهمة.
- **WIP التميمة محفوظ — مش على الديسك:** الشجرة الحالية فيها `SentinelGuideLauncher` القديم شغّال. الـWIP محفوظ في `D:\Temp\opencode\mascot-unification-wip.patch` (11 ملفًا، +1502/−416: `KnouxMascotRoot.tsx` +372 · `mascot-persona.ts` +81 · `src/data/knoux-mascot-persona.ar-EG.json` +1043 · `layout.tsx` · حذف `SentinelGuideLauncher.tsx`/`KnouxSentinel.tsx`/`sentinel-motion.ts`/`sentinel-presence.ts`/`PointerField.tsx` · تقليم `sentinel-capability.ts` −28 و`knip.json` −1) وفي تاريخ git: `git show 2ce0b366:<path>`.
- **العوالم 6.1 → 6.12 لم يبدأ أي منها** وكذلك Foundry 2.0 وتوحيد التميمة. قسم Build والسوق وCommand لم تُضبط بصرياتهم بعد.
- 42 مسارًا عامًا + 34 مسار `/build/*` + 14 مسار `/command/*` (خريطة كاملة في §4).

## 3) القوانين غير القابلة للكسر

### كلام المالك (30–31 ديسمبر 2026)
- «لاا ممنوع القسم يكون به كتباتبات كتيره … اعمل كل قسم خيالي، قسم له فكرة مبدعة من أفكارك أنت حسب محتوى القسم، فكرة عبقرية قليلة الكتابة كثيرة البصريات والإبداع البصري.»
- **عوالم KNOuX**: لكل قسم عام عالم له حكاية + مشهد واحد قوي + تفاعل واحد يعلّم. لا كروت متكررة، ولا عالمين بنفس الفكرة. المحتوى الحقيقي HTML قابل للفهرسة (DOM هو الحقيقة)، والـcanvas ديكور `aria-hidden`، والبديل الثابت يحمل نفس المشهد ونفس التحكم. 5 أسطر لكل عالم (الحكاية، المشهد، فعل الزائر، ما يتعلمه، الحالة). الزائر الجديد يفهم الحكاية في 5 ثوانٍ. ≥ تفاعل واحد يعلّم حاجة حقيقية. لا قصّ/تراكب، ولا تغطية للمحتوى.
- **التميمة**: تميمة واحدة فقط اسمها **KNOUX** — الروبوت الذهبي — في كل مكان. كلامها عامية مصرية خفيفة من `knoux-mascot-persona.ar-EG.json` وقواعده: لا هزار في الأخطاء/الدفع/المسح/الزائر المتضايق، ≥20 ثانية بين الفقاعات التلقائية، ≤4/صفحة، قابلة للسحب/التصغير/الإسكات، لا تغطي محتوى.
- **ممنوع أي أرقام/عملاء/أسعار/تقييمات/حالات مختلقة** — أي محاكاة تُوسم «محاكاة توضيحية»، وأي لقطة حقيقية تُوسم «لقطة حقيقية»، والناقص يظهر بصدق.
- **العالم حيّ لا ساكن (توجيه المالك 31 ديسمبر):** لكل عالم حركة إعلان قصيرة عند الدخول (تُتخطّى بمفتاح/لمس/عجلة) + حياة خفيفة في الخلفية (جمر/غبار/تنفّس ضوء) + حركة من التفاعل — بلا دوران لا نهائي. **اللوحة اللونية = ألوان هيدر الرئيسية + الذهبي:** `--bg-0/1/2` + `--brand`/`--violet-soft` + `--text-1..3` + `--gold` فقط.
- **المسبك المدموج من #243 (المشهد الحالي) مرفوض بصريًا** — أول مهمة بعد #243 المدموج هي **Foundry 2.0** (`PLAN.md §3.1`): ذراع بوتقة حيّة تتحرك وتصبّ، موجة ذهبية توقظ السبائع السبع بشعاراتها، حكاية «من فكرة إلى إصدار» تُفهم في 5 ثوانٍ (بنك أفكار + حرية إبداع + معايير قبول كاملة في PLAN §3.1 وRESUME §3).
- **الرئيسية**: رأس الصفحة الرئيسية (`SiteHeader`) والـSplash/الـHero الأول يبقيان كما هما (الـSplash بطله KNOUX كما طُلب). البوابات/البلوكات تحت الهيدر تُعامل كعوالم مصغرة.

### قوانين المستودع
- **tokens فقط للألوان** (`--bg-0..2`, `--brand`, `--gold`, `--violet-soft`, `--text-1..`) — `npm run audit:colors` يحظر أي لون خام.
- **CSS منطقي فقط** (`inset-inline-*`, `margin-inline-*`, `padding-block-*`, `text-align:center/start/end`) — `npm run audit:logical-css` يحظر physical properties. لا `left/right`.
- **التوسيم**: كل `t('...')` يحتاج مفتاحًا في `src/lib/i18n/site-copy.ts` (en / ar / ur). `globals.css`: سطر واحد لكل قاعدة.
- **Next.js 16**: راجع `node_modules/next/dist/docs/` قبل أي API غير متأكد منه (الصفحات/الـ`searchParams`/الـ`Suspense`).
- **ESLint (React Compiler)**: لا `setState` متزامن في effect (استخدم rAF callback أو `useSyncExternalStore` أو derive)؛ الـcapability عبر `useSyncExternalStore`؛ الطفرات في `useFrame`/refs.
- **`tests/opening-budget.test.mjs`**: يمنع استيراد الكتالوجات الكبيرة في client surfaces — الصفحات تمرّر إسقاطات ضيقة (نمط `src/data/software-field.ts`).
- **`playwright.config.ts`**: الافتراضي `reducedMotion: 'reduce'` (اختبر الحركة الكاملة بـ `test.use({ reducedMotion: 'no-preference' })` أو `page.emulateMedia`)، الخادم `127.0.0.1:3311` مع `next start`، وإعادة الاستخدام عبر `KNOUX_E2E_REUSE_CURRENT=1` بعد تشغيل خادمك (أوقف خادمك القديم بعد التحقق من PID عبر `Get-NetTCPConnection -LocalPort 3311`).
- **قسم Build — دستور VISUAL_R3 (AGENTS.md)**: الشريط الجانبي المشترك ظاهر في كل لقطة · فراغ ≥16px بين البطاقات · سماء `UnifiedKOSmos` ظاهرة (لا تغليف الصفحة بكرت معتم) · المرجعية للتركيب فقط لا كخلفية · دخان بنفسجي/ذهبي على الحواف (`EdgeSmoke`) · لا قصّ صامت ولا تمرير للصفحة (C1: صفر scroll للصفحات/البطاقات الرئيسية، 3→2→1 أعمدة، لا خط <12px) · Sigil Warp بين الأسطح · **الحقيقة من المحرك** (لا أرقام/حالات مختلقة) · المقياس الرسمي: `node qa/visual-parity/audit-r3.mjs <outDir>` — لا PASS بدونه.
- **عدم بناء أنظمة موازية**: وسّع المعمار القائم؛ لا سجل مزودين/خزنة مفاتيح/API/شل بديل. لا تلمس المصادقة/الأمان/RLS/الحمايات.
- **الالتزام بمسارات محددة فقط** (`git add path...`). لا `push --force`، لا `reset --hard` على عمل غير محفوظ، لا `git add -A`، لا `git clean`، لا حذف فرع/عمل فريد بلا تحقق، لا تعطيل/إضعاف فحوص أو حمايات، لا دمج قسم مكسور. لو فحص فشل 3 مرات أو ظهر تعارض مربك — **قف واشرح**.
- **لا تحذف أي عنصر/ملف قديم قبل إثبات أن وظائفه تعمل في البديل الجديد ومُختبرة.**
- **الفحوص البعيدة إلزامية** (منها CodeQL) قبل كل دمج؛ ثم `git fetch` ومطابقة `HEAD == origin/main`.

## 4) خريطة العمل الكاملة (كل المسارات)

**أ) العوالم العامة (42 مسارًا)**
`/` · `/about` · `/work` · `/products` (+`/products/[slug]`) · `/web` · `/creative` · `/solutions` · `/growth` · `/labs` · `/contact` · `/wordpress` + `/wordpress/blocks` + `/wordpress/patterns` + `/wordpress/plugins` + `/wordpress/themes` + `/wordpress/starter-sites` + `/wordpress/solutions` · `/store` (+`/store/admin`) · `/engineering` · `/signal` + `/signal/business` + `/signal/claim` + `/signal/lookup` + `/signal/my-number` + `/signal/my-number/activity` + `/signal/my-number/labels` + `/signal/my-number/privacy` + `/signal/my-number/reputation` + `/signal/settings` + `/signal/watchlist` · `/software/kx-private-vpn` (+`/releases`) · `/support/kx-private-vpn` · `/legal/kx-private-vpn/privacy` · `/docs/kx-private-vpn` · `/proof-lab` · `/account` · `/login` · `/register` · `/forgot-password` · `/update-password`.

**ب) قسم Build (34 مسارًا)**
`/build` · `/build/hub` · `/build/engineering` · `/build/agents` (+`/studio`, `/workflows`) · `/build/ai` (+`/arena`, `/control`, `/models`, `/providers`, `/router`, `/senshial`, `/usage`) · `/build/apps` · `/build/deployments` · `/build/docs` · `/build/free-ai-universe` · `/build/market` (+`/catalog`, `/library`, `/remix`, `/skills`, `/studio`) · `/build/pipeline` · `/build/platform` · `/build/powershell` · `/build/proof-lab` (+`/new`, `/runs`) · `/build/providers` · `/build/services` · `/build/settings` · `/build/terminal`.

**ج) Command Center (14 مسارًا)**
`/command` · `/command/analytics` · `/command/automations` · `/command/campaigns` · `/command/clients` · `/command/communities` · `/command/connections` · `/command/creative` · `/command/google` · `/command/intelligence` · `/command/leads` · `/command/reports` · `/command/settings` · `/command/social`.

## 5) خطة التنفيذ بالترتيب (لا تقفز — كل مجموعة/عالم PR مستقل)

### المرحلة A — Foundry 2.0 (أول PR من `main` بعد #243 المدموج — ابدأ هنا)
> #243 مدموج عند `614fa948` — ليست مهمتك. ابدأ من `main` محدَّث يحتوي `src/components/worlds/WorldStage.tsx`.
1. **Foundry 2.0 (توجيه المالك 31 ديسمبر):** أعد تخيل مشهد `/products` ليكون عالمًا حيًّا بحكاية (ذراع البوتقة الحيّة يتحرّك ويصبّ؛ موجة ذهبية توقظ السبائع السبع بشعاراتها؛ حياة خفيفة؛ لوحة هيدر الرئيسية + `--gold`؛ حركة إعلان تُتخطّى) — البريف الكامل وبنك الأفكار ومعايير القبول في `PLAN.md §3.1` و`RESUME_VISUALS_PROMPT.md §3`.
2. فرع `world/foundry-2` من `main` محدَّث → تنفيذ → فحوص محلية كاملة + `e2e/software-universe.spec.ts` → صور «بعد» 1440/390 + reduced/no-WebGL في `docs/worlds/after/foundry-2/` → PR → فحوص خضراء (منها CodeQL) → دمج → مزامنة `main` وتأكيد `HEAD == origin/main` → سطر `docs/worlds/PROGRESS.md`. **لا تبدأ 6.1 قبل دمجه.**

### المرحلة B — توحيد التميمة KNOUX (PR مستقل من `main` بعد الدمج)
طبّق الـWIP المحفوظ: `git apply "D:\Temp\opencode\mascot-unification-wip.patch"` (أو أعد تطبيقه يدويًا لو تعارض من `git show 2ce0b366:<path>`):
1. `src/app/layout.tsx`: احذف import `sentinelRegistry` غير المستخدم.
2. `KnouxMascotRoot`: أزل استثناء `pathname === '/wordpress'` (التميمة على كل الصفحات العامة بما فيها `/wordpress`)؛ يبقى `/build*` فقط (رصيف `MascotRuntime` في R3Shell يملك الزاوية بنفس الشخصية وبيانات التوليد الحقيقية).
3. حقّق التكافؤ: عقود `e2e/sentinel-guide.spec.ts` + `sentinel-guide-recovery.spec.ts` + `site-language.spec.ts` + `routes.spec.ts`: `[data-knoux-sentinel]` عدد 1، `[data-sentinel-launcher] button`، `.ks-trigger` داخل اللوحة، `#sentinel-guide-panel`، أحداث `knoux:sentinel-guide`/`knoux:sentinel-preferences`، speech/mute/route-cancel. أصلح أي كسر.
4. بعد التكافؤ: احذف `SentinelGuideLauncher.tsx` + `KnouxSentinel.tsx` + `PointerField.tsx` (وما يثبت موته من `sentinel-presence.ts` إن لم يستخدمه شيء). **لا تحذف** `knoux-sentinel.ts` (يستورد منه `ForgeSentinel` الـ`SHARDS`) ولا `sentinel-capability.ts` ولا مشهد الاستيقاظ/`ForgeSentinel`.
5. أضف اختبار Playwright: تميمة واحدة ظاهرة لكل مسار عام (عيّنة تشمل `/`, `/products`, `/wordpress`, `/growth`, `/contact` + `/build`) ديسكتوب وموبايل، صفر أخطاء كونسول، بلا تغطية لعناصر تفاعلية.
6. صور قبل/بعد 1440/390 في `docs/mascot/after/`، ثم PR → فحوص → دمج → مزامنة.

### المرحلة C — العوالم العامة 6.1 → 6.12 (كل عالم PR مستقل من `main` محدَّث)
| # | العالم | المسار | الفكرة | التفاعل الذي يعلّم |
| --- | --- | --- | --- | --- |
| 6.1 | ورشة التركيب | `/wordpress/patterns` | قطع (blocks) تسبح ثم تلتحم في تخطيط النمط المختار؛ «فكّكه» تعيد كل كتلة باسمها | اختيار نمط حقيقي من WordPress.org API → التحام؛ تبديل ديسكتوب/موبايل |
| 6.2 | رحلة طلب واحد | `/web` | 4 طبقات (واجهة/تشغيل/بيانات/تسليم) ونبضة ذهبية تنزل بينها؛ الأنواع الستة تغيّر شكل الطبقات | «أرسل طلبًا» + «اكسر الخادم» يريان الفشل؛ معاينة القالب وتنزيل HTML |
| 6.3 | المنشور ذو الوجوه الثمانية | `/creative` | بلورة يدخلها شعاع واحد فيخرج ثمانية، لكل تخصص شعاع يعيد تشكيل الجزيئات | اختيار شعاع؛ كتابة كلمة واحدة تظهر في الهوية/الواجهة/الحملة |
| 6.4 | غرفة المهام | `/solutions` | المهمة كوكب وطبقاتها أقمار (أساسية) ومدارات منقطة (اختيارية) | سحب طبقة إلى المدار/إخراجها ثم «أطلق المهمة» → Composer |
| 6.5 | **المسبك** | `/products` | **Foundry 2.0** (المرحلة A): بوتقة حيّة تتحرك وتصبّ، موجة ذهبية توقظ السبائع السبع، حكاية «من فكرة إلى إصدار» | اختيار سبيكة يعيد الصبّ نحوها؛ مقبض فكرة→سبيكة→إصدار يغيّر حرارة/لون المعدن |
| 6.6 | المدينة الحية | `/wordpress` + `/blocks`, `/plugins`, `/themes`, `/starter-sites`, `/solutions` | القوالب مبانٍ، الإضافات شبكة كهرباء، المكوّنات طوب، المواقع الأولية أحياء؛ السجل الفارغ لإصدارات KNOuX أرض للبناء | تركيب إضافة يضيء الحي — **لا تلمس استوديو `/wordpress` الداخلي** |
| 6.7 | حديقة الإشارات | `/growth` + قنواته | القنوات جذور تغذي شجرة؛ إطفاء قناة يخفت فرعها | إطفاء/تشغيل قناة بوسم «محاكاة توضيحية» |
| 6.8 | غرفة التجارب | `/labs` | حاويات زجاجية لكل تجربة حالتها الحقيقية (HELD BACK / RESEARCH / CANONICAL) | تحريك متغير ومشاهدة الأثر |
| 6.9 | المرصد | `/about`, `/work` | الأقسام الثمانية كوكبة نجوم مترابطة وهي خريطة تنقل فعلية؛ ملفات الحالة على المكتب | اختيار نجم يُظهر دوره وصلاته؛ فتح ملف حالة |
| 6.10 | طاولة الصياغة | `/contact` + Composer | كلمات الزائر تتحول إلى خريطة طبقات؛ الخط يُبنى أمامه سطرًا سطرًا | تعديل الخريطة، نسخ ملخص، إرسال حقيقي يُختم فقط بعد نجاح الخادم |
| 6.11 | غرفة المحركات | `/build` (الجذر) | تمهيد بصري لقسم Build ضمن المرحلة D — المزودون/الموصلات/المهارات/الوكلاء تروس ومدارات | بحث فوري وصفوف كثيفة بلا كروت مخفية؛ التميمة بالمصري |
| 6.12 | الرئيسية والفوتر | `/` | كل بلوك تحت الهيدر بوابة حية مصغرة لعالمه؛ الفوتر «لنصنع ما يأتي بعد ذلك» على خيط ضوء | حسب كل بلوك — **الهيدر/السبلاش/البداية محمية** |

**بروتوكول كل عالم:** فرع `world/<name>` من `main` محدَّث → 5 أسطر → تنفيذ بـ`WorldStage` + مشهد lazy (`import()` ديناميكي) + بديل SVG ثابت (معكوس في RTL) + overlay HTML حقيقي + تفاعل لمس/كيبورد + `aria-live` + تسجيل في `src/components/worlds/registry.ts` (routes/word/accent) + نصوص `t()` في `site-copy.ts` + tokens وCSS منطقي → الفحوص المحلية كاملة → اختبار Playwright جديد (تفاعل + reduced-motion + keyboard + mobile) → صور «بعد» 1440/390 + reduced-motion + no-WebGL في `docs/worlds/after/<world>/` (`shot-world.mjs`) ومراجعة عينية → commit مسارات محددة → push → PR → انتظار كل الفحوص (بما فيها CodeQL) → دمج → مزامنة `main` → سطر `PROGRESS.md` → تقرير 5 أسطر → العالم التالي.

### المرحلة D — قسم Build والسوق (34 مسارًا) — يبدأ بعد 6.12
كل صفحة تلتزم دستور **VISUAL_R3** (الشريط الجانبي، الفراغات ≥16px، السماء ظاهرة، EdgeSmoke، لا تمرير/قصّ صامت، Sigil Warp، الحقيقة من المحرك) + يُشغَّل `node qa/visual-parity/audit-r3.mjs <outDir>` ويجب أن يكون أخضر. لا تبنِ سجلًا/خزنة/API موازية؛ وسّع القائم.
- **D1 — قلب Build + غرفة المحركات**: `/build` (العالم 6.11: المشهد/الغرفة)، `/build/hub`, `/build/engineering`, `/build/apps`, `/build/platform`, `/build/pipeline`, `/build/services`, `/build/deployments`, `/build/settings`, `/build/docs`, `/build/terminal`, `/build/powershell`.
- **D2 — السوق**: `/build/market` (+`/catalog`, `/library`, `/remix`, `/skills`, `/studio`) — واجهة سوق حقيقية من الكتالوج القائم (`market-agents`/catalog/templates): صور/بطاقات/بحث وفلترة/حالات فراغ صادقة؛ لا أسعار أو منتجات مختلقة؛ لا كسر للـAPI.
- **D3 — الذكاء والمزودون والوكلاء**: `/build/ai` (+`/arena`, `/control`, `/models`, `/providers`, `/router`, `/senshial`, `/usage`), `/build/free-ai-universe`, `/build/providers`, `/build/agents` (+`/studio`, `/workflows`) — حافظ على الخزنة المشفرة والعقود الحالية؛ الحالات الحقيقية فقط (متاح/غير مهيأ).
- **D4 — Proof Lab**: `/build/proof-lab` (+`/new`, `/runs`) — معمل إثبات بصري حقيقي، صفر تزييف.

**بروتوكول Build:** فرع `build-visual/<group>` من `main` → 5 أسطر توثيق → تنفيذ → `node qa/visual-parity/audit-r3.mjs qa/visual-parity/after-<group>` + لقطات 1672×941 و1440×900 و390×844 (عربي + إنجليزي) → `e2e/build-cinematic.spec.ts`, `build-living-signature.spec.ts`, `routes.spec.ts -g "/build"` + اختبارات المجموعة → PR → فحوص → دمج → مزامنة → سطر `PROGRESS.md`.

### المرحلة E — Command Center + Store + Signal + المساندة
- **E1 — Command Center (14 مسارًا)**: `/command` + analytics/automations/campaigns/clients/communities/connections/creative/google/intelligence/leads/reports/settings/social — هوية «قمرة القيادة» موحدة مع R3/سماء KNOuX: بيانات حقيقية من الـAPIs القائمة فقط، حالات فراغ/غير مهيأ صادقة، جداول/مخططات بلا أرقام مختلقة، RTL/LTR، تباين وتنقل كيبورد.
- **E2 — Store**: `/store` (+`/store/admin`) — «رفّ القراءة»: كتالوج حقيقي (`/api/commerce/*`) بواجهة قراءة/شراء أنيقة؛ لا منتجات/أسعار مزيفة؛ اختبارات `e2e/store.spec.ts`.
- **E3 — Signal**: `/signal` + 10 مسارات فرعية — «البرج»: النبض/الرقم يعرض بيانات حقيقية فقط، حالات عدم الاتصال/عدم الربط صادقة.
- **E4 — المساندة**: `/engineering`, `/software/kx-private-vpn` (+`/releases`), `/support/kx-private-vpn`, `/legal/kx-private-vpn/privacy`, `/docs/kx-private-vpn`, `/proof-lab` — توحيد ثيم ومراجعة بصرية خفيفة.

### المرحلة F — الحساب والمصادقة
`/account`, `/login`, `/register`, `/forgot-password`, `/update-password` — ضبط بصري موحد مع الثيم والسماء (بلا كسر لتدفقات `AuthScene`/Supabase/الاختبارات؛ لا بيانات حقيقية مكشوفة؛ رسائل الخطأ واضحة والزائر المتضايق بلا هزار).

### المرحلة G — المسح النهائي
1. `node docs/worlds/capture.mjs --out docs/worlds/after-final` لكل المسارات العامة + جولة Build (`qa/visual-parity/audit-r3.mjs docs/worlds/after-final/build`) + لقطات Command/Store/Signal.
2. تدقيق: `npm run lint` · `typecheck` · `build` · `audit:colors` · `audit:logical-css` · `audit:dead` · `audit:css-integrity` · `npm test` · Playwright: `software-universe`, `routes`, `accessibility`, `performance`, `metadata-routes`, `sentinel-guide*`, `mascot.spec.ts`, `signature-transition` (desktop), `store`, `build-*`, `wordpress-*` (المتأثر).
3. مراجعة عينية لكل اللقطات: لا تراكب/قصّ/تمرير أفقي، لا تغطية للتميمة، صفر أخطاء كونسول، تميمة واحدة ظاهرة لكل مسار (واحدة على `/wordpress`، ورصيف Build على `/build*`).
4. حدّث `docs/worlds/PROGRESS.md` و`docs/worlds/FULL_VISUAL_AUDIT_*.md` بالحالة النهائية، وتأكد أن `git status` نظيف وأن `main == origin/main`.

## 6) أوامر التحقق الجاهزة

```powershell
cd "K:\Knoux Projects\KNOuX Store\Base"
npm run lint; npm run typecheck; npm run audit:colors; npm run audit:logical-css; npm run audit:dead; npm run audit:css-integrity; npm run build; npm test
# خادم إنتاج (بعد إيقاف أي خادم قديم تملكه — تحقق من PID عبر Get-NetTCPConnection -LocalPort 3311):
$env:VERCEL_ENV='production'; npx next start -p 3311 -H 127.0.0.1   # خلفية
$env:KNOUX_E2E_REUSE_CURRENT='1'; npx playwright test e2e/<spec>.spec.ts --reporter=list
node docs/worlds/shot-world.mjs --route <route> --out docs/worlds/after/<world>-ar-desktop --lang ar --width 1440 --height 900 --motion full --webgl on
node docs/worlds/capture.mjs --out docs/worlds/after-final
node qa/visual-parity/audit-r3.mjs qa/visual-parity/after-build
node docs/worlds/shot-dock.mjs --out docs/worlds/after/products-ar-desktop --lang ar --width 1440 --height 900
```

## 7) تعريف «منتهي» (DoD)

- [x] **PR #243 مدموج في `main` عند `614fa948` و`HEAD == origin/main`** (ليس من مهامك — أُنجز).
- [ ] التميمة KNOUX موحدة: مكوّن واحد في `layout.tsx`، ذهبية واحدة على كل مسار عام (واحدة على `/wordpress`)، لا رسوم قديمة مستخدمة، persona voice بالقواعد، اختبارات الدليل/التميمة خضراء، صفر أخطاء كونسول.
- [ ] العوالم 6.1 → 6.12 مبنية ومدموجة كلٌّ بـPRه: 5 أسطر، تفاعل يعلّم، بديل ثابت (no-WebGL/reduced-motion)، RTL، موبايل، صور «بعد» 1440/390، اختبار Playwright، سطر `PROGRESS.md`.
- [ ] Build (34 مسارًا): R3 audit أخضر لكل مجموعة + لقطات 1672/1440/390 + اختبارات + بلا قصّ/تمرير صامت/بيانات مزيفة.
- [ ] السوق والـAI/Providers/Agents وCommand وStore وSignal والمساندة والحساب: مضبوطة بصريًا، بيانات حقيقية فقط، حالات فراغ صادقة، RTL/LTR، كيبورد، لقطات قبل/بعد.
- [ ] كل الفحوص المحلية والبعدية خضراء (Sonar/CodeQL/Browser/V4/audit-r3)، `capture.mjs` النهائي مُراجع عينيًا، `PROGRESS.md` والأوديت محدثان.
- [ ] تقرير نهائي مختصر: ما أُنجز، الـSHAs، أي مسار متبقٍ وسببه الحقيقي.

## 8) ممنوعات مطلقة

`push --force` · `reset --hard` على عمل غير محفوظ · `git add -A` · `git clean` · حذف فرع/عمل فريد بلا تحقق · تعطيل/إضعاف فحوص أو حمايات أو RLS لتمرير شيء · دمج قسم مكسور · اختلاق نتائج/أرقام/عملاء/تقييمات/أسعار/حالات · تلوين خام أو CSS فيزيائي · لمس `SiteHeader`/الـSplash/الـHero الأول أو استوديو `/wordpress` الداخلي أو أنظمة المصادقة/الأمان/الـAPI · حذف عنصر قبل إثبات أن وظائفه تعمل ومُختبرة في البديل · ترك WIP بلا توثيق في `PROGRESS.md`.

## 9) ابدأ الآن (أول 10 أفعال)

1. `git -C "K:\Knoux Projects\KNOuX Store\Base" status --short` و`git log --oneline -5` — اعمل من `main` محدَّث فقط.
2. تأكد أن `main` محدَّث ويحتوي #243: `git fetch origin; git checkout main; git pull --ff-only origin main` ثم `Test-Path src/components/worlds/WorldStage.tsx` (لازم True) و`git log --oneline -3` يبين `614fa948`. لو ناقص → توقف وبلّغ المالك (**لا تلمس `v2-register-and-pages` ولا `bridge/src/projects.ts`**).
3. اقرأ `docs/worlds/PLAN.md §3.1` + `docs/worlds/RESUME_VISUALS_PROMPT.md §3` — نفّذ **Foundry 2.0** على فرع `world/foundry-2`: 5 أسطر → تنفيذ → فحوص → صور → PR → انتظار أخضر → دمج → مزامنة → `PROGRESS.md`.
4. أكمل المرحلة B (التميمة) على فرع من `main` بعد الدمج: طبّق `D:\Temp\opencode\mascot-unification-wip.patch`، أزل استثناء `/wordpress`، شغّل اختبارات الدليل/التميمة، أرجِع أي حذف يكسر عقدًا قبل إثبات التكافؤ، اختبر، ادمج.
5. ابدأ 6.1 `/wordpress/patterns` على فرع `world/assembly` من `main` محدَّث.
6. امضِ 6.2 → 6.12 بالترتيب حرفيًا (فرع → تنفيذ → فحوص → صور → PR → انتظار → دمج → مزامنة → سطر → 5 أسطر → التالي).
7. نفّذ المرحلة D (Build: D1 → D2 السوق → D3 AI/Providers/Agents → D4 Proof Lab) مع `audit-r3.mjs` أخضر في كل مجموعة.
8. نفّذ المرحلة E (Command → Store → Signal → المساندة) ثم F (الحساب).
9. نفّذ المرحلة G: `capture.mjs` النهائي + كل الفحوص + المراجعة العينية + تحديث الوثائق.
10. سلّم التقرير النهائي بالـSHAs ومسارات الأدلة.
