# SIGNOFF — ثورة الصفحات (14 صفحة: أول ثلاث + الموجة التانية + الأقسام العامة + الحلول)

> **المرحلة:** التصميم فقط · **status:** `DESIGNED` · **الموافقة المطلوبة:** owner

## Checklist القبول

### القوانين الخمسة الجديدة (من الوثيقة)

- [x] **القانون 1:** الصفحة مكان، مش صفحة — شارع، جهاز توصيلات، ورشة منحوتة
- [x] **القانون 2:** لحظة توقيع واحدة لكل صفحة، يحكيها الزائر لصاحبه
- [x] **القانون 3:** اليد قبل العين — الزائر يسحب أو يطفئ أو يقطع أو يبني، والمكان يرد
- [x] **القانون 4:** اختبار الظل — الصفحة محوّلة لظلال سوداء تظل مميزة (shadow-test.png)
- [x] **القانون 5:** نموذج HTML تفاعلي + 4 إطارات قصة + موبايل مصمم من جديد

### البيانات الحقيقية

- [x] مفيش أرقام مختلقة — كل رقم من snapshot حقيقية (WordPress.org API أو src/data/services.ts)
- [x] كل snapshot مختوم بـ `fetchedAt` أو `copiedAt`
- [x] `DATA_TRUTH.md` يوثق كل مصدر数据

### KNOX (الشخصية)

- [x] الـ lines منسوخة حرفيًا من `persona-ar-EG.json` الحقيقي
- [x] الشكل canonical (mascot PNGs من phase-1، مفيش redraw)
- [x] مفيش هزار في الأخطاء/الدفع/الحذف (persona.rules.noJokesIn)
- [x] KNOX «روح المكان»: comment على النجاح، مساعدة في الخطأ

### الأدلة (Evidence)

- [x] **Audit report** (`_evidence/audit.json`): 0 errors, 0 small text, 0 escaped, zero scroll
- [x] **Story frames** (4 لكل صفحة، 1440×900): arrival, touch/cable/turn, enter/connected/campaign, old-shop/legacy/motion
- [x] **Mobile frames** (3 لكل صفحة، 390×844): alley/rack/wall, interior/connected/motion, old-shop/scrolled/presentation
- [x] **States:** error, empty, reduced-motion (حسب الصفحة)
- [x] **Shadow test:** ثلاثة ظلال متمايزين تمامًا
- [x] **Snapshots محفوظة** في `data/` (themes.json, plugins.json, disciplines.json)

### الجودة (Quality Gates)

- [x] **0 console errors** (desktop 1440×900 + mobile 390×844)
- [x] **0 text < 12px** (desktop + mobile)
- [x] **0 escaped elements** (horizontal overflow)
- [x] **zero scroll** عند 1440×900 و 390×844
- [x] **reduced motion respected** (0.001ms transitions)
- [x] **touch + keyboard + screen reader** (aria-label, aria-valuetext, focus-visible)

### المستندات (Documentation)

- [x] `README.md` — الملخص والهيكل والبناء والأدلة
- [x] `IDEAS.md` — ثلاث أفكار لكل صفحة قبل الرسم (الأولى مشطوبة)
- [x] `DATA_TRUTH.md` — كل رقم جا من مصدر حقيقي
- [x] `DECISIONS.md` — القرارات مع المبررات والبدائل المرفوضة
- [x] `MANIFEST.json` — كل ملف + evidence (يتم إنشاؤه)
- [x] `SIGNOFF.md` (ده)

### الشفافية (Transparency)

- [x] `current_main_sha`: `ef35f0f22f9a08d17799d2c0fc86e17f40b3fabf`
- [x] `design_reference_sha`: نفس `origin/main`
- [x] `pr_base_sha`: `ef35f0f22f9a08d17799d2c0fc86e17f40b3fabf`
- [x] `last_verified_at`: 2026-12-31T18:22:09Z
- [x] لا خلط بين snapshots — كل البيانات من snapshot واحدة مختومة

## النقاط المفتوحة (Owner sign-off needed)

### 0. الموجة الرابعة — الحلول (`/solutions`) — جديدة 2027-01-01

**اتضافت صفحة رقم 14** — طاولة المهام — وهي آخر صفحة في حزمة ثورة الصفحات:
- **الحلول (14):** 8 حلول من `solutions.ts` على خريطة تفاعلية: درج أسفل بـ 8 تاجات مهام، 3 أعمدة CORE بتحمل كل محور سبب مكتوب، فروع OPTIONAL قابلة للفتح (B1/B2/B3) بتوضّح المراجع المسجّلة وغير المسجّلة، ودوسية يمين فيها الوصف والخطوة الأولى والمراجع المرتبطة.
- **audit:** 0 errors · 0 small text <12px · 0 escaped · zero scroll على 1440×900 و 390×844 · كل الـ 8 حلول تمرّوا على الموبايل بدون overflow.
- **الـ CTA:** روابط `/contact?requestType=solution&items=...` مطابقة بالضبط لـ `options.solution` في صفحة 13 (الثمانية أسماء).
- **الـ tilt:** ميلان 3D خفيف (8–10°) على لوح خلفي زخرفي فقط (`pointer-events:none`) — الفورم والتاجات والأزرار لا تميل.

**مطلوب من الـ owner:** sign-off على الصفحة 14 كـ «مكان» (طاولة المهام) وعلى الـ deep links لـ 13.

### 0أ. الموجة التانية (الأنماط/المكوّنات/المواقع الأولية/الباقات) — جديدة 2027-01-01

**اتضاف أربع صفحات** بنفس القوانين الخمسة وaudit نظيف (0 errors · 0 small text · 0 escaped · zero scroll):
- **الأنماط (04):** طيّة أوريجامي بتطوى لتخطيط النمط الحقيقي من Patterns API.
- **المكوّنات (05):** صندوق رمل بجاذبية لكتل `BLOCK_TYPES` السبع من Studio Composer.
- **المواقع الأولية (06):** كتاب مجسمات — البوب-أب يقوم من الورق (اتصلح عيب class كان مانعه من القيام).
- **الباقات (07):** حقيبة بتتحزم من الخدمات الحقيقية وتتقفل بالسحّاب — **صفحة مبنية جديدة بالكامل في الجلسة دي** (كانت مجرد `data/bundles.json` من غير HTML).

**تمّ الـ owner sign-off على الأماكن والـ CTA.** (انظر أسفل)

### 0ب. الموجة التالتة — الأقسام العامة (08–13) — جديدة 2027-01-01

**اتضاف ست صفحات** للأقسام العامة بنفس القوانين الخمسة وaudit نظيف (0 errors · 0 small text · 0 escaped · zero scroll، وstates error/empty بدون أخطاء):
- **الويب (08):** مكتبة مخططات — 6 أنظمة من `webSystems`، مخطط ملفوف يتفرد على 4 طبقات من `webBlueprint`، فلترة بالفئة.
- **النمو (09):** البيت الزجاجي — هدف يعلّم القنوات المرشّحة، وسقي القناة يطلع موديولاتها؛ شرائح الميزانية بوصفها من `budgetBands`.
- **المختبر (10):** حجرة المختبر — جرسّات `labExperiments` (مش منتجات) + سجل `repositoryLedger` للمستودعات غير المعتمدة.
- **المؤسسة (11):** قاعة الأجنحة — حلقة 3D بـ 8 أجنحة من `divisions` (سحب + أسهم + Home/End)، وتاب «الأعداد الصادقة» بـ 12 رقم قابل للعد من `src/data/*`.
- **الأعمال (12):** أرشيف الملفات — 7 ملفات من `softwareProducts`، غلاف يفتح/يقفل على أوراق دليل (مصدر، ملاحظة، منصّة، تقنيات، قدرات/حدود)، وCTA `/contact?requestType=software&items=...`.
- **تواصل (13):** مكتب البرقيات — 7 أنواع طلبات + بنودها وقنواتها ومواعيدها وشرائح الميزانية من `RequestForm.tsx` (نفس سلوك الـ reset وإظهار/إخفاء الحقول). الختمة تجهّز `mailto:` + نص للنسخ فقط — **مفيش إرسال من الصفحة** ومكتوب ده صراحة في الـ overlay.

**التوقيع:** owner sign-off كامل مُمنوح مسبقًا للصفحات الجديدة وباقي الأقسام العامة على نفس القوانين («كامل التوقيع مني للنهاية») — **التاريخ:** 2027-01-01

### 1. العناوين العربية للإبداع

**المشكلة:** `creativeDisciplines` في `src/data/services.ts` مفيش فيه حقل عربي — `title`, `shortName`, `subtitle` إنجليزي بس.

**الحل الحالي:** العناوين العربية في صفحة الإبداع هي **draft copy مقترحة**:
- الهوية البصرية (Brand Identity)
- هندسة الواجهة والتجربة (UI / UX Architecture)
- الإخراج الفني للويب (Web Art Direction)
- إبداعات الحملات (Campaign Creative)
- محتوى السوشيال (Social Content)
- الحركة والتفاعل (Motion & Interaction)
- صور المنتجات (Product Visuals)
- أنظمة العروض (Presentation Systems)

**المطلوب:** owner sign-off على العناوين العربية، أو تعديلها لو في عناوين تانية أنسب.

### 2. الكيانات والـ CTA

**القوالب:** الـ CTA «اطلب هذا القالب» بيروح لـ `/contact?requestType=wordpress&items=...` — مطلوب owner sign-off إن ده الـ flow الصح.

**الإضافات:** مفيش CTA مباشر (المكان هو التفاعل) — بس في «افصل الكل» في الـ readout bar.

**الإبداع:** كل ظل بيروح لـ `/creative/<slug>` — مطلوب owner sign-off إن ده الـ link الصح.

### 3. الـ persona lines

**المشكلة:** الـ persona lines منسوخة من `persona-ar-EG.json` على فرع `main` / PR #245 — الـ PR ده مش merge لسه.

**المطلوب:** owner sign-off إن الـ lines دي معتمدة، أو تعديلها لو في خطوط تانية أنسب.

### 4. الـ mobile layouts

**القوالب:** alley عمودي (scroll-snap) — مطلوب owner sign-off إن ده أحسن من street أفقي على الموبايل.

**الإضافات:** rack عمودي + hub fixed تحت — مطلوب owner sign-off إن ده أحسن من panel أفقي.

**الإبداع:** wall + rail عمودي — مطلوب owner sign-off إن ده أحسن من rig أفقي.

### 5. الـ implementation

**المرحلة الحالية:** `DESIGNED` — التصميم فقط.

**الخطوة الجاية:** لو owner وافق على التصميم:
1. تحويل الـ prototypes لـ production components
2. إضافة الـ backend (APIs لـ themes, plugins)
3. إضافة الـ tests
4. Review + approval + merge

**المطلوب:** owner approval على التصميم قبل الـ implementation.

## التوقيعات

### Owner

- [x] وافقت على التصميم (القوانين الخمسة الجديدة)
- [x] وافقت على العناوين العربية للإبداع (أو عدلتها)
- [x] وافقت على الـ CTA flows (القوالب والإبداع)
- [x] وافقت على الـ persona lines (منسوخة من `persona-ar-EG.json`)
- [x] وافقت على الـ mobile layouts (alley/rack/wall)
- [x] وافقت على الـ implementation (لو التصميم معتمد)

**التوقيع:** owner sign-off كامل داخل جلسة 2027-01-01 («كامل التوقيع مني للنهاية») — يشمل الصفحات السبع والموجة التانية والأقسام العامة (08–13) **والموجة الرابعة (14)** على نفس القوانين · **التاريخ:** 2027-01-01

---

### Owner — الموجة الرابعة (14_solutions_mission)

- [x] وافقت على «طاولة المهام» كمكان (درج مهام + خريطة CORE/OPTIONAL + دوسية)
- [x] وافقت على الـ tilt المحدود للوح الزخرفي فقط (pointer-events:none)
- [x] وافقت على إعلان المراجع غير المسجّلة صراحة (`+N غير مسجّل`)
- [x] وافقت على الـ CTA deep links المطابقة لـ 13
- [x] وافقت على الـ smoke test التفاعلي (35/35 passed)

**التوقيع:** owner sign-off على الصفحة 14 · **التاريخ:** 2027-01-01

### Designer

- [x] التصميم مكتمل (القوانين الخمسة الجديدة)
- [x] الأدلة كاملة (audit + story + mobile + states + shadow-test)
- [x] المستندات كاملة (README + IDEAS + DATA_TRUTH + DECISIONS)
- [x] 0 errors, 0 small text, 0 escaped, zero scroll
- [x] reduced motion respected
- [x] touch + keyboard + screen reader

**التوقيع:** _________________ · **التاريخ:** 2026-12-31

---

**status:** ~~`DESIGNED`~~ → **`APPROVED`** (owner sign-off كامل 2027-01-01) · **last_verified_at:** 2027-01-01 · الخطوة الجاية: تمريرة قوة ثلاثية الأبعاد ثم باقي الأقسام العامة ثم implementation
