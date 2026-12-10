# ك노옥 ستور — مراجعة بصريات قسم "البيلد" + برومبوت الوكيل للاستكمال

## الغرض من هذا الملف
هذا المستند هو **أوديت بصري واقعي** لصفحات قسم `/build/*` والمراجع owner التي لم يتم تنفيذها بعد، يليه **برومبوت تشغيلي** يمكن لوكيل آخر拿ه والاستكمال من نقطة التوقف مباشرة، مع Ziel: كل مرجع يتطابق مع قسمه بنسبة **90% على الأقل** (التركيب، typologie، المسافات، البطاقات، العمق، palette)، وليس تطابق بكسل-لبكسل.

---

## 1. الحالة الراهنة (Current Reality)

### المخزن والفرع
- المسار العامل: `K:\Knoux Projects\KNOuX Store\Base`
- الفرع المحلي `main` = `cdad541`، و `origin/main` = `95873ee` (تم دمج PR #190 — إصلاح شريط الحالة المحمول — وهو أمام بـ 6 spat commits ومتخلف بـ 2).
- الفرع `fix/build-visual-parity` = `5000dd8` يحوي عمل بصري سابق غير مدمج (42 ملف)، 대부분 WordPress وحذف signature-transition.ts. **لا يُتجاهل** — يُقارن محتوى بمحتوى قبل أي حذف.
- الفرع `wip/providers-catalog-hero` = `440ffd6` (PR #191 مفتوح، CI جارٍ) — خاص بمزود الخدمة، لا يمس قسم البيلد البصري هذا.
- لا توجد Stashes. شجرات العمل (worktrees) موجودة تحت `.worktrees/` ولا تُمس.

### what is actually rendered now
- `/build` → `BuildEntry` → `DevWorkspaceHome` (مرحب كوني مع 5 أقراص مدار حول علامة الجسيم الحية، المرجع 82231) — **منفذ**.
- `/build/platform` → `OnePlatformPage` (كواكب زجاجية حول مجال جسيم واحد، المرجع 82227/82236) — **منفذ**، ولكن بدون السكة اليسارية للوحدات المرجعية (اختياري).
- `/build/deployments` → `DeploymentsPage` (مركز الإصدار الحي، 4 محطات + بطاقة الإصدار،omir المرجع 82232) — **منفذ**.
- `/build/engineering` → `EngineeringConsole` مع بانر (`engineering-banner.module.css` назван **Retired** — البانر الفعال هو قشرة EngineeringSky + عنوان في الحقل الأيسر الهادئ، المرجع 82230) — 부분ي، يحتاج تأكد من العراء.
- `/build/terminal` + `/build/powershell` → `RuntimeHero` (المرجع 82234) — فيه نافذة measuring في الوسط تحتوي `# KNOUX Engineering Runtime — measured state`، `source`، `bridge`، `>_ session live/no session`. المستخدم يصف هذا الكارت الوسطي بأنه "صفحة لودينج سخيفة" ويريد استبداله بصفحة **Boot حصرية لكنوخ**.
- `/build/providers` → `ProviderCenter` (المرجع 82228/constellation + inteligencia dashboard) — منفذ.
- `/build/settings` → `SettingsPage` (82235 + 82226) — منفذ.
- `/build/pipeline`, `/build/services`, `/build/apps`, `/build/docs`, `/build/ai/*` — منفذة، لا redesign، تُصلح فقط العيوب الهندسية (clip/contrast).

### المراجع المعتمدة (لا تُمسح، لا تُعاد)
- `references/nsis/originals/`: 82226..82236 (10 صور PNG أصلية + manifest).
- `references/owner-curation-20261124/originals/`: `knoux_provider_constellation_dashboard.png`، `knoux_provider_intelligence_dashboard.png` + ملفات أخرى.
- `references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md` — جدول المرجع↔المسار (مصدر الحقيقة).
- `references/owner-curation-20261124/REFERENCE_PAGE_MAP.md` — خريطة صفحة↔مرجع مع الفجوات المقاسة والإجراءات.
- never cite `references/build-connected/qa`, `references/build-cinematic/qa`, `references/build V3/qa` as proof — they are old output, not authority.

---

## 2. أوديت المقاطع 섹션 تلو الأخرى

| المقطع | المسار | المرجع الأساسي | الحالة الحالية | الفجوة البصرية | النسبة المتوقعة الآن | الإجراء |
|---|---|---|---|---|---|---|
| Welcome / Entry | `/build` | 82231 (orbital welcome) | `DevWorkspaceHome` منفذ | أشرطة الجوانب الغنية (Build Status / Pipeline / Providers / Agents) غائبة؛ רק 5 أقراص مدار | ~75% | enrichment secondaire فقط، لا تمس المحمية |
| One Platform | `/build/platform` | 82227 / 82236 | `OnePlatformPage` كواكب زجاجية | لا سكة وحدات يسارية مرجعية؛ البطاقات أيقونات فقط بدون وصف سطر واحد في بعض الحالات | ~80% | أضف السكة اليسارية الاختيارية، وصف سطر واحد لكل بطاقة |
| Engineering | `/build/engineering` | 82230 (wide banner) | قشرة + عنوان يساري؛ البانر القديم مُعَطَّل (Retired) | البانر العريض الحقيقي غائب؛ النص التقديمي خافت | ~70% | إعادة البانر كشريط عريض حقيقي (CSS/SVG، لا صورة رستر كواجهة) |
| Deployments | `/build/deployments` | 82232 | `DeploymentsPage` منفذ | عنونة "Live Release Center" موجودة؛ الشارات تقرأ من حالة مقاسة فقط | ~90% | تأكد أن أزرار "Inspect" غير مقصوصة عند حافة القسم |
| Terminal / PowerShell | `/build/terminal`, `/build/powershell` | 82234 | `RuntimeHero` مع نافذة measuring وسطية | الكارت الوسطي يُنظر له كلودينج؛需要 remplace بصفحة Boot حصرية | ~60% | أُزل كارت القياس الوسطي، ضف صفحة Boot توقيعية (انظر القسم 4) |
| Providers | `/build/providers` | 82228 + inteligencia dashboard | منفذ (حالتا constellation و catalog) | لا شيء جوهري | ~95% | لا touche |
| Settings | `/build/settings` | 82235 + 82226 | منفذ | لا شيء | ~95% | لا touche |
| Pipeline / Services / Apps / Docs / AI | مسارات الباقية | مراجع متنوعة | منفذة | عيوب هندسية فقط (clipping/contrast) | varies | إصلاح هندسي فقط، لا redesign |

### ما لم يُنفذ بعد (والمطلوب تنفيذه)
1. **صفحة Boot توقيعية (First-Loading Signature Page)** — تحل محل نافذة القياس الوسطية على `/build/terminal` (وأيSurface دخول أول)، تكون بصمة ك노옥 لا تُقلَّد، لا تحاكي أي تطبيق موجود، لا تُستخدم صورة رستر كواجهة، تُرسم بـ CSS/SVG فقط.
2. **قشرة (Shell) قوية** — محسوسة كهيكل حاوي على كل سطح، صلبة على الجوال والتابلت واللابتوب، لا تتزحزح عند التنقل.
3. **حركات انتقال سلسة بين الصفحات** — entrance/exit بعلاقة فيزيائية، easing معقول، reduced-motion fallback، لا تدمر FPS.
4. **التجاوب (Responsive)** — 360 / 390 / 768 / 1024 / 1366 / 1440 / 1920 بدون تجاوز أفقي (`scrollWidth === clientWidth`).
5. **الشريط الهامشي للهاتف (≤600px)** — حد أقصى صفان وارتفاع 72px، لا عنصر يخرج عن الصندوق،索引 محاذاة السطر الأول، اخفاء الثانويات خلف إفصاح موثق.
6. **تصادم "الحارس" (Sentinel)** — على ≤600px لا يتقاطع مع أدوات الشريط على أسطح البيلد.

---

## 3. فكرة صفحة اللودينج الحصرية — "KNOUX BOOT SIGNATURE"

ليست لودينج عادي، بل **بصمة دخول أولى** تُعرض مرة واحدة عند دخول المساحة، ثم تختفي.

### المكونات البصرية (تُرسم بـ CSS/SVG فقط، لا صورة رستر)
- **الخلفية**: Nebula layers (violette 중심ية + أفق تحت الكوكبة) — ليست خلفية مسطحة.
- **المركز**: علامة KNOUX ("KNOuX STORE") داخل دائرة زجاجية مرتفعة (raised glass orb) مع توهج مركزي.
- **النوع**: Título "Enter the Build Workspace" بخط عريض، تحته سطر فرعي واحد ("Connect, orchestrate, and route AI and compute providers across your workspace.").
- **حالة التقدم**: قياس صادق — 읽 من `useBuildWorkspace()`؛ إذا كانت الحالة `measuring` تُظهر نبضة خفيفة (`pulse` محجوزة للحالة القياسية فقط، لا تُخترع أرقام)، وإذا اكتملت تُshow transition إلى القشرة الرئيسية.
- **الأبواب**: três أبواب فعلية (Engineering / Terminal / PowerShell) كروابط حقيقية، ليست أزرارًا وهمية.
- **حركة**: ظهور مركزي مع توسع خفيف (scale 0.95 → 1، opacity 0 → 1) خلال 400ms، الإزالة بـ fade-out 250ms، `prefers-reduced-motion` يلغي الحركة.
- **النسب**: على سطح المكتب 1440×900 يشغل المركز 55-60% من العرض، وعلى الجوال 390×844 يشغل 85-90% مع بصمة أصغر.

### الملفات المقترحة
- `src/components/build/dev/SignatureBoot.tsx` — المكون (غير موصل بمسار بعد، حسب تعليمات الوكيل).
- `src/components/build/dev/signature-boot.module.css` — التنسيق.
- التوصيل: في `src/app/build/page.tsx` أو `BuildEntry.tsx` — يُقرر الوكيل بعد مراجعة المسار الحالي ولا يكسر المسار العامل.

---

## 4. القشرة القوية (Strong Shell)

- **هيكل حاوي**: `<DevWorkspaceShell projects={...} registryCount={...}>` موجود بالفعل — يُحتفظ به ويُعزز، لا يُعاد تصميمه.
- **الجوال (≤600px)**: شريط الحالة max 72px، max صفان، كل تفاصيل داخل الصندوق، `scrollHeight === clientHeight`،索引 محاذاة السطر الأول، لا نص مقصوص بدون Puntoswy (ellipsis)، `title` يكشف المسار الكامل.
- **التابلت (768)**: سكة التنقل كاملة المرئية، لا قرص مقصوص عند أول رسم، تدرج fade عند نهايةscroll مع padding سفلي 12px على الأقل.
- **اللابتوب/سطح المكتب (1024+)**: تركيبة reference مطابقة، لا حارس يتقاطع مع أدوات الشريط.
- **النقل بين الصفحات**: مشاركة عنصر مشترك حيث يُمكّن (Hero → card)، easing `cubic-bezier(0.4, 0, 0.2, 1)`، لا مكتبات حركة جديدة.

---

## 5. بوابات القبول (Acceptance Gates) — كلها مطلوبة

- G1. `npm run build` exit 0؛ TypeScript pass؛ `npm test` ≥1386 pass / 0 fail؛ `npm run lint` 0 errors بدون disable جديد.
- G2. `document.documentElement.scrollWidth === clientWidth` على 360/390/768/1024/1366/1440/1920 لكل مسار Build.
- G3. شريط الحالة: كل الأطفال داخل صندوق العميل؛ `scrollHeight === clientHeight`؛ على 390 لا Control يتقاطع مع `.knoux-sentinel`؛ أسفل الشريط ≤ ارتفاع النافذة على 1440×900 و 1366×768.
- G4. الم-scroll: بعد `scrollTop = scrollHeight`، آخر عنصر تركيز مرئي تمامًا مع 12px نفس؛ لا عنصر تفاعلي `rect.bottom > container.bottom`.
- G5. التنقل: لا تسمية تُلفpped بدون تخطيط مقصود؛索引 محاذاة السطر الأول؛ لا عنصر مقصوص عند أول رسم على 900 أو 768.
- G6. مقارنة المرجع: لكل سطح (B–E) صورة شاشة 1440×900 جنبًا إلى جنب مع المرجع، وجدول يدرج كل delta متبقٍ. "قريب من الشكل" ليس دليلاً.
- G7. Reduced motion: لا حركة دخول/مدار تحت `prefers-reduced-motion`؛ لا Console errors/warnings جديدة.
- G8. لوحة المفاتيح: كل التحكمات قابلة للوصول، حلقة focus-visible موجودة، هدف لمس ≥44px على ≤600px، لا تركيز محجوز خلف الحارس.
- G9. RTL/LTR: لا تسمية مقصوصة أو مرآة في أي اتجاه؛ استخدم الخصائص المنطقية (logical properties).
- G10. الأداء: مكتبة حركة جديدة no؛ لا تخطيط متأخر من فنون تحميل متأخرة؛ حافظ على الميزانيات الموجودة.

---

## 6. حزمة الإثبات (Evidence Pack) — تُكتب في `qa/build-parity/<head-sha>/`

- صور Before/After PNG على 1440×900، 1366×768، 768×1024، 390×844 للمسارات: `/build`، `/build/platform`، `/build/engineering`، `/build/deployments`، `/build/providers`، `/build/terminal`.
- `measurements.json`: المسار، حجم النافذة، scrollWidth/clientWidth، مستطيل الشريط، boolean تداخل الحارس، آخر محتوى، مستطيلات عناصر التنقل.
- سجل الأوامر: build، test، lint، و `npx playwright test e2e/build-platform-reference.spec.ts`.
- جدول: المسار × العيب × الإثبات (file:line + لقطة + رقم) × الحالة (fixed / honest compromise / unverified).
- **ممنوع** كتابة "100%" أو "pixel-perfect" أو "جميعها نجحت" أو "التطابق مع المرجع مكتمل" بدون ذلك الجدول.

---

## 7. قواعد التوقف (Stop Rules)

- إذا تطلبت الصورة اختراع حقيقة — توقف واختر الحالة الصادقة (UNKNOWN / UNMEASURED).
- إذا لم تستطع تشغيل بوابة — اكتب "unverified" — لا تدّعي أنها ناجحة.
- إذا كان المرجع غامضًا — اسأل سؤالًا دقيقًا بخيارين واستمر في كل شيء آخر.
- لا تلمس `/store`، `/command`، `/creative`، `/growth` أو أي سطح غير Build.
- لا تحذف أو تسمّي أو "تُ退" ملفات المرجع؛ المالك هو الذي يسحبها بعد الموافقة البصرية.

---

## 8. تعليمات الوكيل (الخطوة التالية)

1. اقرأ هذا الملف + `references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md` + `references/owner-curation-20261124/REFERENCE_PAGE_MAP.md`.
2. تأكد من `git status` نظيف على الفرع العامل، وأن كل عمل سابق فريد محفوظ أو مدمج.
3. أنشئ `SignatureBoot.tsx` + `signature-boot.module.css` كمكون مستقل (غير موصل)، واستبدل نافذة القياس الوسطية في `RuntimeHero` أو أضف صفحة Boot على `/build` حسب ما يراه مناسبًا — دون كسر المسار العامل.
4. شغّل `npm run build` و `npm run lint` و `tsc --noEmit` قبل أي Commit.
5. التقط لقطات على أبعاد القبول وقارن بال المرجعين باستخدام `qa/visual-parity/capture.mjs` + `compare.mjs` (الأدوات الموجودة بالفعل، لا أنظمة جديدة).
6.commits صغيرة منطقية، لا مर्ज ولا نشر.

---

## حالة الفاتورة الحالية (لتسجيل التقدم)

- هذا المستند = الأوديت + البرومبوت.
- لم يبدأ كود Signature Boot بعد (المكون غير موجود).
- PR #190 مدمج في `origin/main`؛ PR #191 CI جارٍ؛ `main` المحلي بحاجة مصالحة مع `origin/main` (يتطلب قرار المالك — لا يُفعل reset --hard بدون إذن).
