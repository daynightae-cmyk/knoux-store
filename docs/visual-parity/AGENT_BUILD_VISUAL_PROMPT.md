# KNOUX STORE — AGENT PROMPT: BUILD VISUAL RECOVERY & SIGNATURE EXPERIENCE

اللغة: العامية المصرية (Egyptian Arabic). المصطلحات التقنية تكتب بالإنجليزية كما هي (npm, build, branch, PR, commit, typecheck, lint, Playwright, shell, CSS, JSX, responsive، إلخ).

---

## 0. سياق المهمة (مهم جداً)

نحن نكمل مشروع كNOUX STORE الفعال. مش مشروع جديد، مش إعادة تصميم للسطوح غير المتعلقة بالبيلد، ومهمتك ليست تخطيطاً فقط — بل تنفيذ وتحقق فعلي من الهوية البصرية لمساحة "البيلد" (Build Workspace) مقارنة بالمراجع المعتمدة، مع إضافة تجربة تحميل وتنقل أصلية (KNOUX Signature).

### حالة ما تم وماذا ينقص (أدلة واقعية، لا تكهنات)

| العنصر | الحالة | الدليل |
|---|---|---|
| HEAD الحالي | `87c5e0e` على فرع `feat/build-living-k-parity` | `git rev-parse HEAD` |
| फ्रع الأصل | `origin/main` = `95873ee` (production deploy حالياً) | `git rev-parse origin/main` |
| PR #189 (living KNOUX arrival hero) | مدمج في main | سجل PR |
| PR #190 (mobile status bar fix) | مدمج في main | سجل PR |
| PR #191 (Provider Intelligence Catalog) | مفتوح، CI Pending | سجل PR |
| Provider Catalog على البناء الحالي | منفذ ومدمج في HEAD | الكوميتات `8c4bbdd`、`1f9767e`、`87c5e0e` |
| صفحات البيلد الداخلية resemblance للمراجع | **لم يُنفذ بعد بشكل مرضٍ** | المالك أفاد: Most internal Build sections still do not resemble their approved references |
| صفحة اللودينج الحالية (Section 08 على /build/terminal) | موجودة لكنها "سخيفة" وغير مرضية | `/build/terminal` يظهر كارت تحميل قياس غير جذاب |
| توقيع تحميل أصلي (KNOUX Signature Boot) | **غير موجود** — فقط ملف `SignatureBoot.tsx` غير موصل وغير مضمن في أي مسار (untracked، لا يُ overwritten) | الملف موجود في الشجرة但莫صل |
| قشرة Workspace قوية (shell) responsive | موجود بشكل أولي، يحتاج تدعيم للهاتف/التابلت/الديكتوب | `src/components/build/dev/DevWorkspaceShell.tsx` |
| حركات انتقال بين الصفحات | غير موجودة أو ضعيفة | لا يوجد انتقال منظم |
| نسبة توافق مرجعية ≥90% | **غير محققة** — لا scorecards، لا لقطات قبل/بعد | لا يوجد دليل قياس |

**القاعدة:** لا تدّعي أن قسم "منفذ" ما لم تُظهر لقطته الحالية ومقارنته المرئية المقاسة. لا تبالغ في النسب. إذا لم تستطع تشغيل بوابة — اكتب "unverified" ولا ت Claim أنها ناجحة.

---

## 1. المهمة الأساسية (Primary Mission)

أُنجز كل ما يلي، بالترتيب:

1. **تدقيق بصري شرعي (Forensic visual audit)** لكل مسار في نطاق البيلد.
2. **خريطة مرجع→تنفيذ** لكل قسم.
3. **نسبة توافق مرجعية لا تقل عن 90%** (measured composition parity) لكل قسم ينطبق عليه مرجع معتمد.
4. **قشرة Workspace موحدة وقوية** (Unified Build Workspace shell).
5. **تجربة تحميل وتنقل أصلية من كNOUX** (Signature loading & transition experience).
6. **انتقالات سلسة ومتسقة وأداء عالي** بين الصفحات.
7. **تصميم متجاوب完全اً** للجوال، التابلت، اللابتوب، والديكتوب.
8. **دليل إثبات كامل:** بناء إنتاجي، تشغيل، لقطات، سهولة استخدام (accessibility)، اختبارات عائدية.

---

## 2. المرجع المعتمد (لا تُمسح المراجع)

المراجع هي المصدر الوحيد للحقيقة. لا تحذفها، لا تعيد تسميتها، لا تعتبرها "قديمة" بدون دليل.

- `references/nsis/originals/` — عشر صور PNG أصلية (82226…82236) + manifest.
- `references/owner-curation-20261124/originals/` — `knoux_provider_constellation_dashboard.png`، `knoux_provider_intelligence_dashboard.png` + غيرها.
- `references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md` — جدول المرجع↔المسار (مصدر الحقيقة).
- `references/owner-curation-20261124/REFERENCE_PAGE_MAP.md` — خريطة صفحة↔مرجع مع الفجوات المقاسة والإجراءات.

**المسارات في النطاق:**
`/build`، `/build/platform`، `/build/engineering`، `/build/deployments`، `/build/providers`، `/build/pipeline`، `/build/services`، `/build/apps`، `/build/terminal`، `/build/powershell`، `/build/settings`، `/build/docs`، `/build/ai/*`.

**ملفات التنفيذ الأساسية (لا تبدأ من الصفر، عدل في مكانها):**
- القشرة / السكة: `src/components/build/dev/DevWorkspaceShell.tsx`، `dev-cinematic.css`، `build-signature.css`
- الصفحة الرئيسية: `DevWorkspaceHome.tsx`، `HeroBuild.tsx`، `BuildEntryGate.tsx`، `build-hero.module.css`، `landing-v3.css`
- المنصة: `OnePlatformPage.tsx`، `one-platform.module.css`، `BuildPlatformEntry.tsx`، `BuildCommandRels.tsx`
- الهندسة: `EngineeringConsole.tsx`، `EngineeringSky.tsx`، `engineering-os.css`، `engineering-banner.module.css`
- النشر: `DeploymentsPage.tsx`، `release-center.module.css`
- 나머ج: صفحاتهم + ملفات CSS تحت `src/components/build/dev/`

---

## 3. الأفكار الأقوى والأحدث (أدخلها في التنفيذ)

لا تكتفِ بتطبيق المراجع كما هي — أضف بصمة كNOUX الأصلية:

### أ. توقيع التحميل "KNOUX Living K Boot" (بديل صفحة اللودينج السخيفة)
لا تستخدم أي صورة شاشة كواجهة. ارسم بالت纯 CSS/SVG فقط:
- خلفية سدم (nebula) مركزة violettية + أفق تحت الكوكبة.
- وسط الصفحة: علامة KNOUX داخل دائرة زجاجية مرتفعة (raised glass orb) مع توهج مركزي.
- عنوان: "Enter the Build Workspace" + سطر فرعي واحد صادق (لا تخترع أرقاماً).
- أبواب حقيقية: Engineering / Terminal / PowerShell كروابط فعلية، ليست أزراراً وهمية.
- حركة دخول: توسّع خفيف (scale 0.95 → 1، opacity 0 → 1) خلال 400ms، الإزالة fade-out 250ms.
- `prefers-reduced-motion` يلغي الحركة.
- على 1440×900 يشغل الوسط 55–60% من العرض، على 390×844 يشغل 85–90% مع بصمة أصغر.

### ب. قشرة قوية (Strong Shell)
- هيكل حاوي `<DevWorkspaceShell projects={...} registryCount={...}>` موجود — عززه، لا تعيد تصميمه.
- الجوال (≤600px): شريط الحالة max 72px، max صفان، كل التفاصيل داخل الصندوق، `scrollHeight === clientHeight`،索引 محاذاة السطر الأول، لا نص مقصوص بدون نقاطwy (ellipsis)، `title` يكشف المسار الكامل.
- التابلت (768): سكة التنقل كاملة مرئية، لا قرص مقصوص عند أول رسم، تدرج fade عند نهاية scroll مع padding سفلي 12px على الأقل.
- الديكوب/سطح المكتب (1024+): تركيبة المرجع مطابقة، لا حارس (sentinel) يتقاطع مع أدوات الشريط.

### ج. نظام الحركة (Motion System)
- انتقال بين الصفحات بعنصر مشترك حيث يُمكّن (Hero → card)، easing `cubic-bezier(0.4, 0, 0.2, 1)`.
- لا مكتبة حركة جديدة.
- لا تخطيط متأخر من الفنون التي تُحمل متأخراً.
- حركة دخول/Magrar بعلاقة فيزيائية، Reduced-motion fallback.

---

## 4. خطة العمل بالمراحل (Work order)

### المرحلة أ — التدقيق والعزل (يجب أن تمر قبل التشكيل البصري)
1.affen المستودع: `git status`، `git worktree list`، `git stash list`، `git reflog`، كل الفروع، كل PRs، حالة Vercel (إنتاج = SHA `95873ee` حالياً).
2. افحص المراجع الفعّالة (الملفات في `references/`، لا تعتمد على الأوصاف فقط).
3. افحص التنفيذ الحالي لكل مسار.Build.
4. استرجع الأدوات الموجودة: `qa/visual-parity/capture.mjs`، `compare.mjs`، إعدادات Playwright، سكربتات `package.json`.
5. لا تعدّل أي ملف حتى تفهم المسار، المكون، والمرجع.

### المرحلة ب — containment والوضوح (must pass before styling parity)
A1. سكة الحالة على المحمول (≤600px): تصميم مضغوط deliberate. max 2 صفوف وmax 72px، أو انقلها في التدفق وتكون قابلة للقراءة بعد التمرير. لا عنصر يخرج عن صندوق السكة؛ `scrollHeight === clientHeight` لنضرة السكة. خط الأساس للنص يجب أن يكون ≥6px فوق أسفل النافذة. احتفظ بـ Commands, Activity, Arrival, Sound والحقائق المقاسة؛ اخفِ العناصر الثانوية خلف إفصاح موثق ومتاح.
A2. تصادم "الحارس" (Sentinel): على ≤600px على أسطح البيلد،launcher الحارس لا يتقاطع مع السكة. إما أخفِه على البيلد أو احجز له فتحة 56px مخصصة؛ ثبّت `getBoundingClientRect()` عدم التقاطع لكل أداة في السكة.
A3. المسارات (breadcrumbs) على العروض الضيقة: سطر واحد مع CSS ellipsis أو تقطيع وسط؛ nunca clip كلمة بدون ellipsis؛ اعرض المسار الكامل عبر `title` والنص المتاح.
A4. سكة الشريط الجانبي (sidebar nav): اجعل محاذاة الفهرس ثابتة عندما يُتلفّف التسمية (pro align `small` للسطر الأول، ليست وسط الكتلة)، أو ابقِ التسميات على سطر واحد مع تقطيع مقصود. تأكد أن послед destination مرئي بالكامل على 900px و768px؛ إذا كان الشريط يجب أن يمرر، أضف تدرج/affordance مرور مرئي وتمرير بلوحة المفاتيح. تأكد أن لا كبسولة (pill) تُقطع عند أول رسم.
A5. حد المحتوى/السكة: لا لوحة تُقطع منتصف صف من قبل سكة الحالة بدون ستار. أضف padding نهاية المرور وتدرج سفلي خفيف؛ في نهاية المرور، آخر عنصر تركيز يجب أن يكون ≥12px أعلى من أسفل الماسح.
A6. نوع سكة الحالة: التسميات المعلوماتية ≥9px mono على 1440 و≥10px على المحمول؛ التباين ≥4.5:1 ضد خلفية السكة. إذا غيرت نسب المرجع، اجعل السكة أكثر هدوءاً بدلاً من أن تكون غير مقروءة.
A7. `/build/platform`: جعل الإطار 1440×900 يناسب دون فائض 19px (أو انقل التذييل في التدفق وأثبت أن لا عنصر ثابت يُقطع). على 1366×768 إما يناسب أو يمرر بوعي مع كل الكروم متاح؛ لا عنصر قد `bottom > innerHeight` بينما `overflow: hidden`.

### المرحلة ج — `/build` (المرجع 82231)
B1. على ≥1025px، أعد تشكيلreferencia: العلامة التجارية في الوسط + "Welcome to KNOUX STORE"، ترجمة فرعية "A cinematic engineering platform." (أو المعادل المحلي المعتمد)، وخمسة وجوه مدار — Build (أعلى)، Providers (يسار)، Models (يمين)، Terminal (أسفل يسار)، Deployments (أسفل يمين) — حول العلامة الجسيم الحية، مع الرجل الكوكبي في الأسفل.
B2. أزل المركز البصري الثاني: اللوحات التحليلية اليمنى واليسرى الحالية لا يجب أن تتنافس مع المدار. انقل الحقائق المقاسة إلى سكة الحالة أو إلى أسطر توضيحية داخل الكبسولات. إذا بقيت اللوحات، يجب أن تكون خارج المجال المرجعي الأساسي ولا تغيرgranular形.
B3. احتفظ بفن البوابة (82229) وكل روابط الكبسولات حقيقية. Komponist/CTA يجب أن يظل متاحاً بدون تغطية المدار.
B4. لا تضف كبسولات ليست في المرجع إلا إذا كان هناك مسار حقيقي يحتاجها؛ إذا لزم، ادمجها في الحلقة دون إضافة مركز بصري سادس.

### المرحلة د — `/build/platform` (المراجع 82227 + 82236)
C1. طابق تشريح المرجع: 8 بطاقات زجاجية كبيرة مرتبة في حلقة حول الكرة، كل بطاقة بها أيقونة + عنوان + سطر توصيف واحد. الأيقونات-only chips الحالية يجب أن تصبح بطاقات موصوفة.
C2. الوجهات: Apps, Model Discovery, Model Routing, Providers, Services, Deployments, Docs & Knowledge, Control. احتفظ بكل href حقيقي؛ لا تخترع وجهات. طوي أي عقدة إضافية في بطاقة موجودة أو أزِل العقدة، ليس المسار.
C3. المركز: العلامة الجسيم + "KNOUX STORE" wordmark، واضح من البطاقات؛ الرجل الكوكبي/الأفق يجلس تحت الحلقة.
C4. اللوحات الجانبية قد تحمل حقائق مقاسة ولكن يجب أن تكون مرجعية هادئة ولا تتداخل مع البطاقات على 1440×900 أو 1024×768. زر الـ Create CTA يظل في الوسط ولا يصطدم بالتذييل.

### المرحلة ه — `/build/deployments` (المرجع 82232)
D1. العنوان "Live Release Center" (احتفظ بمسار `/build/deployments` واسم السكة)؛ eyebrow "ENGINEERING / RELEASE CENTER"; الترجمة الفرعية "Build · Verify · Deploy · Update".
D2. أربع محطات على خط مداري واحد مع وسادات محطات CSS/SVG (ليس صور مرجع رستر)، LOCAL → PREVIEW → STAGING → PRODUCTION، متصلة بالمدار والأسهم.
D3. شرائح الحالة فقط من الحالة المقاسة. لا تزيف ACTIVE/DEPLOYED/BUILDING/LIVE. إذا كانت البيانات غير معروفة، استخدم هندسة شريحة المرجع مع UNVERIFIED/UNKNOWN؛ لا تزيف الأخضر.
D4. أعط بطاقة الإصدار أهمية المرجع: بطاقة زجاجية واحدة مع حقائق الإصدار/النسخة/الإيصال، ومرساة تميمة الكابو في الأسفل فقط إذا لم تغطِ عناصر تحكم. أزرار "Inspect" الحالية لا يجب أن تُقطع بحافة القسم.

### المرحلة و — `/build/engineering` (المرجع 82230)
E1. rendered اللوحة المرجعية كشريط عريض حقيقي مع العلامة وعنوان "Engineering Environment" الحي، ليس خلفية خافتة مقصوصة خلف الكونسول.
E2. الكونسول يبدأ تحت اللوحة مع التبويبات الحالية (Overview / Agents / Worktrees / Projects / Host / Capabilities / Sessions / Permissions / Diagnostics) سليمة.
E3. حالات_auth-required / غير المقاسة تبقى صريحة، لكن شريط الخطأ يجب أن يستخدم معالجة التنبيه الخاصة بالمنتج، ليس لوحاً أحمر خاماً.

### المرحلة ز — المسح للباقي
Providers (82228)، Terminal/PowerShell (82234)، Settings (82235+82226)، Pipeline، Services، Apps، Docs، AI Routes: لا ارتداد ضد المراجع الحالية الموثقة. أصلح فقط عيوب الهندسة/القص/التباين؛ لا تعيد تصميم الأبطال العاملتين.

### المرحلة ح — صفحة التحميل التوقيعية (Signature Boot) — أولوية عليا
استبدل نافذة القياس الوسطية على `/build/terminal` (وأي سطح دخول أول) بصفحة تحميل توقيعية كNOUX حصرية لا تُقلّد. موصلة على المسار. لا تترك مكوناً غير مضمن.

---

## 5. بوابات القبول (Acceptance Gates) — كلها مطلوبة

G1. `npm run build` exit 0؛ خطوة TypeScript تنجح؛ `npm test` ≥1386 pass / 0 fail؛ `npm run lint` 0 errors بدون disable جديد.
G2. `document.documentElement.scrollWidth === clientWidth` على 360، 390، 768، 1024، 1366، 1440، 1920 لكل مسار Build.
G3. سكة الحالة: جميع الأطفال داخل صندوق العميل؛ `scrollHeight === clientHeight`؛ على 390 لا أداة Control تتقاطع مع `.knoux-sentinel`؛ أسفل السكة ≤ ارتفاع النافذة على 1440×900 و 1366×768.
G4. الماسحات: بعد `scrollTop = scrollHeight`، آخر عنصر تركيز مرئي تماماً مع 12px مساحة تنفس؛ لا عنصر تفاعلي `rect.bottom > container.bottom`.
G5. التنقل: لا تسمية تُتلفّف دون تخطيط مقصود؛ الفهرس محاذاة للسطر الأول؛ لا عنصر مقصوص عند أول رسم على 900 أو 768.
G6. مقارنة المرجع: لكل سطح (B–H)، إنتاج لقط شاشة 1440×900 جنباً إلى جنب مع المرجع وإدراج كل delta متبقٍ. "قريب من الشكل" ليس دليلاً.
G7. Reduced motion: لا حركة دخول/مدار تحت `prefers-reduced-motion`؛ لا Console errors/warnings جديدة.
G8. لوحة المفاتيح: جميع التحكمات قابلة للوصول، حلقة focus-visible موجودة، هدف لمس ≥44px على ≤600px، لا تركيز محجوز خلف الحارس.
G9. RTL/LTR: لا تسمية مقصوصة أو مرآة في أي اتجاه؛ استخدم الخصائص المنطقية (logical properties).
G10. الأداء: لا مكتبة حركة جديدة؛ لا تخطيط متأخر من الفنون التي تُحمل متأخراً؛ احتفظ بالميزانيات الموجودة.

---

## 6. حزمة الإثباتات (Evidence Pack) — مطلوبة في الرد النهائي

اكتب تحت `qa/build-parity/<head-sha>/`:

- لقطات Before/After PNG على 1440×900، 1366×768، 768×1024، 390×844 للمسارات: `/build`، `/build/platform`، `/build/engineering`، `/build/deployments`، `/build/providers`، `/build/terminal`.
- `measurements.json`: المسار، حجم النافذة، scrollWidth/clientWidth، مستطيل السكة، boolean تداخل الحارس، آخر محتوى، مستطيلات عناصر التنقل.
- سجلات الأوامر: build، test، lint، و `npx playwright test e2e/build-platform-reference.spec.ts`.
- جدول: المسار × العيب × الإثبات (file:line + لقطة + رقم) × الحالة (fixed / honest compromise / unverified).

**ممنوع** كتابة "100%" أو "pixel-perfect" أو "جميعها نجحت" أو "التطابق مع المرجع مكتمل" بدون ذلك الجدول.

---

## 7. قواعد التوقف (Stop Rules) — غير قابلة للنقاش

- إذا تطلبت الصورة اختراع حقيقة، توقف واختر الحالة الصادقة (UNKNOWN / UNMEASURED).
- إذا لم تستطع تشغيل بوابة، اكتب "unverified" — لا تدّعي أنها ناجحة.
- إذا كان المرجع غامضاً، اسأل سؤالاً دقيقاً بخيارين واستمر في كل شيء آخر.
- لا تلمس `/store`، `/command`، `/creative`، `/growth` أو أي سطح غير Build.
- لا تحذف أو تسمّي أو "تُ退" ملفات المرجع؛ المالك هو الذي يسحبها بعد الموافقة البصرية.
- لا ت overwrite، no force-push، no branch-protection bypass، no destructive cleanup، no `git add .`.
- لا ترتكب، لا تدفع، لا تُدمج إلا إذا طلب منك المالك صراحة أو كان المسار آمناً وبDecoration غير قابلة للارتجاع.
- حافظ على كل عمل فريد (unique work): قارنه بمحتوى، احفظه، إما ادمجه في الإنتاج أو احظره على فرع名学.

---

## 8. تعليمات الوكيل الجديد (نقاط البدء)

1. اقرأ هذا الملف + `references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md` + `references/owner-curation-20261124/REFERENCE_PAGE_MAP.md`.
2. تأكد من `git status` نظيف على الفرع العامل، وأن كل عمل سابق فريد محفوظ أو مدمج.
3. created `SignatureBoot.tsx` + `signature-boot.module.css` موجودة untracked من وكيل سابق — **لا تمسحها، لا overwrittenها، لا تدرج كودها في مكونك**; بنِّل مكون التوقيع الخاص بك تحت أسماء ملفات جديدة.
4. الشغل على فرع معزول من الأساس الموثق الحالي (HEAD = `87c5e0e` على `feat/build-living-k-parity`)، إلا إذا كان هناك فرع/Worktree آخر يحتوي عمل فريد ذي صلة — في هذه الحالة وثّق الوضع ونسّق بدلاً من التكرار.
5. شغّل `npm run build` و `npm run lint` و `tsc --noEmit` قبل أي Commit.
6. التقط لقطات على أبعاد القبول وقارن بالمرجعين باستخدام `qa/visual-parity/capture.mjs` + `compare.mjs` (الأدوات الموجودة بالفعل، لا أنظمة جديدة).
7. Commits صغيرة ومنطقية، لا merge ولا نشر إلا إذا طُلب منك.
8. عند الانتهاء، أكتب تقرير تسليم صادق يذكر: SHA البداية، الفرع الفعلي، حالة worktree، المسارات التي تم تدقيقها، المسارات التي تم تنفيذها، نسبة التوافق لكل مسار مع الدليل، تفاصيل التوقيع، نتائج responsive، نتائج الحركة، نتائج build/test/lint، حالة CI، العوائق المتبقية، وهل العمل محلي، مقيد، مرسل، مدمج، أو منشور.

---

## 9. توقف إذا...

- لم تستطع التأكد من نتيجة ما — اكتب "unverified" واذهب للمهمة التالية الآمنة.
- واجهتك تعارض Git لا يمكنك حله بأمان — احفظ العمل على فرع مسمّى وأبلغ المالك بالاعب المُحدد؛ لا تبدأ مهمة أخرى.

---

**FINAL RULE:** Preserve the existing work. Continue from the real stopping point (`87c5e0e`). Do not restart the project. Do not deliver a beautiful splash with unrelated internal pages. Build the complete KNOUX engineering workspace with a recognizable signature, coherent motion, and verified reference fidelity.
