# AGENT PROMPT — مصلّح KNOuX Store (2026-12-24) — للوكيل القادم

> اقرأ هذا الملف كاملاً أولاً، ثم `LIVE_AUDIT_REPORT_2026-12-24.md` في نفس المجلد، ثم `_handoff/PROGRESS.md` و`_handoff/KNOUX-BUILD-EXECUTION.md` في `K:\Knoux Projects\KNOuX Store\Base`.

---

## 1) الوضع الحالي (حقائق متحقق منها — لا تعيد اكتشافها)

- الريبو: `K:\Knoux Projects\KNOuX Store\Base` — الفرع **`main`** — HEAD **`82e0c8ec`** (محلي فقط).
- **شغلك كله هنا في `Base` مباشرة — نفس الـ checkout.** ممنوع: worktree جديد، فرع جديد، clone موازي، push، merge، reset، checkout فوق العمل، clean، حذف ملفات، تعديل اختبار أو حد ميزانية لمجرد أن يمر. كل الكوميتات على `main` المحلي.
- Working tree: `docs/build/BUILD_CONTROL_INVENTORY.json` معدّل + 54 ملف غير متتبع (أدوات QA/أدلة من جلسات سابقة) — **لا تلمسها ولا تحذفها**.
- dev server القديم على 3342 (PID 6572) تابع لجلسة سابقة — لا تقتله. لو احتجت سيرفر: استخدم `npx next start` أو `npx next dev` على منفذ جديد (مثلاً 3457) — منفذان 3337/3338 محجوزان لمشروع آخر.
- الأوديت نفسه اتقاس على production build (منفذ 3457) — الأدلة في `docs/audit/live-2026-12-24/`.

## 2) قبل أي تعديل — قياس "قبل" (إلزامي)

1. شغّل `npm run build` (إنتاجي) وتأكد إنه ينجح. لو فشل: أصلح خطأ البناء أولاً.
2. شغّل الـ gates الأساسية وسجّل النتائج: `npm run typecheck`, `npm run lint`, `npm test`, `npx knip`, وكل `npm run audit:*` — في ملف `docs/audit/live-2026-12-24/gates/POST-FIX.log` مع الوقت وHEAD.
3. افتح production server على منفذ جديد، وخذ لقطات "قبل" للـ routes اللي هتعدّلها (على الأقل: `/build/engineering`, `/build/free-ai-universe`, `/build/market/remix`, `/products`, `/build/ai/usage`).

## 3) المطلوب إصلاحه — بالترتيب (الأولوية) — كومت مستقل لكل بند

### P1 — unit test BLOCKED (أهم شيء)
- المشكلة: `tests/build-verification-evidence.test.mjs:131` يتوقع **403** والفعلي **401**.
- الدليل: `docs/audit/live-2026-12-24/gates/unit-rerun.log`.
- الإجراء: افتح الاختبار وافهم السياق. تأكد أن **401 هو السلوك الصحيح** لهذه الحالة (زيارة guest لـ build API المحمية — سببها "cookie-gated auth probe" في commit `a3c9bd87`). ثم حدّث التوقع إلى 401 مع تعليق يشرح السبب. لا تغيّر سلوك الـ API ليلائم الاختبار.

### P2 — knip (dead code)
- القائمة (ثابتة في جولتين):
  - ملفات: `src/components/build/free-ai-universe/UniverseWorldMap.tsx`, `src/components/cosmic/CosmosBackdrop.tsx`
  - exports: `freeOffersOf` (derive.ts), `LumenConduit` (r3/LumenFlow.tsx), `KNOUX_BRAND_SELECTOR` (identity/knoux-intro.ts), `skillBySlug` (lib/market-agents/catalog.ts), `hasRoleLabel` (lib/market-agents/roles.ts)
- الإجراء: تأكد هل كان المفروض ربطها (خاصة LumenConduit وfreeOffersOf وskillBySlug — ممكن تكون مطلوبة في FAU). لو فعلًا ميتة: احذفها بعد توثيق السبب في الكومت. لا تحذف شيئًا قبل التأكد.

### P3 — asset budget
- `public/vendor/knoux-identity/knoux-identity.iife.js` = **752.8 KB > حد 500 KB** (`npm run audit:assets` فاشل).
- ملاحظة: PROGRESS يقول إن 1.4 اكتملت بتحسين esbuild — لكن الفحص لسه فاشل. **أعد القياس بعد build نظيف**. لو لسه فاشل: حمّل الملف عند الحاجة فقط (dynamic import / defer) أو قسّمه، واثبت أن `audit:assets` ينجح بعدها.

### P4 — Axe (17 route) — الأخطر أولاً
- `/build/engineering`: `definition-list` + `dlitem` (serious) — فك `<dl>` أو أصلح البنية.
- `/build/free-ai-universe`: `label-content-name-mismatch` (2) + `nested-interactive` (1) — زر داخل زر/رابط.
- `/build/market/remix` + `/build/market/studio`: `scrollable-region-focusable` — أضف focus/keyboard للـ scroll container.
- `/products`: `color-contrast` (3 nodes).
- الباقي moderate/minor (heading-order, landmark-unique, aria-allowed-role, page-has-heading-one) — عالجها بعد الأخطر.
- القائمة الكاملة في `docs/audit/live-2026-12-24/crawl/crawl.json` (كل route مع violations وnodes).

### P5 — console 401 spam (32 route)
- كل الـ build routes بتسجّل "Failed to load resource: 401" لأن الـ guest بيطلب APIs محمية.
- الإجراء: اجعل الـ guest fetch يتعامل مع 401 بهدوء (يتخطى أو يعرض حالة "يتطلب تسجيل دخول") بدون console error. **لا تفتح الـ APIs للعموم.**

### P6 — RLS (6 جداول بدون RLS)
- القائمة: `delete`, `table`, `cannot`, `above` (policy-only/أسماء غريبة), `knoux_growth_private` (private schema بـ revoke مقصود), `storage` (policy-only).
- الإجراء: تحقق في `supabase/migrations` أن هذه ليست جداول بيانات حقيقية، ووثّق النتيجة في تقريرك. **لا تخلق RLS وهمي.**

### P7 — Backend API 404
- `/v1/plans` و`/v1/workspace/artifacts` بترجع 404 في `api-probe.json`.
- الإجراء: أكّد هل هما route غير موجودة أصلاً (وليس خلل). لو موجودة في الكود: أصلح.

### P8 — البصريات (من crawl.json — القسم 3.5 في التقرير)
- **`/store` على mobile 390px**: horizontal overflow **16px** (الوحيد) — حدد العنصر الزائد وأصلحه.
- **Tap targets < 48px على mobile** (كثيرة في `/products` 92، `/creative` 85، `/engineering` 76، `/web` 62، `/growth` 61، `/build/free-ai-universe` 60): كبّر الأزرار/الروابط التفاعلية الصغيرة (WCAG 2.5.5). ركّز على الشايع (الروابط الصغيرة في الكروت) ولا تكسّر التصميم.
- **نص أصغر من 12px** (الأعلى: `/products` 288، `/wordpress/plugins` 222، `/work` 126، `/command/campaigns` 119، `/wordpress/patterns` 111): ارفع الأصغر من 10px أولاً (ultra)، ثم الأقل من 12px في الصفحات الرئيسية (قاعدة: لا نص <11px في `/build/*` و`/products` و`/wordpress/*`).
- **صور بدون alt**: `/products` (19)، `/wordpress/themes` (12)، `/wordpress/plugins` (8)، `/build` (4) — أضف alt وصفي (أو `alt=""` للزخرفية). الصور المكسورة = 0 ✅ لا تحتاج شيء.
- **Splash**: القياس أثبت أنه لا يغطي الصفحة (مرحلة 2 محسومة عمليًا) — فقط راجع الكود للتأكد من "زيارة واحدة/تخطي/Escape/reduced-motion" ما زالوا سليمين.

## 4) التحقق بعد كل بند (إلزامي)

بعد كل كومت شغّل على الأقل `npm run typecheck` + `npm run lint` + `npm test` وسجّل النتيجة. وبعد آخر بند:

1. `npm run typecheck` → exit 0
2. `npm run lint` → exit 0
3. `npm run build` → exit 0 (إنتاجي — سيولد `.next-verify`)
4. `npm test` → exit 0 (بعد P1)
5. `npx knip` → 0 أو القائمة موثّقة كـ deliberate
6. `npm run audit:colors`, `npm run audit:logical-css`, `npm run audit:css-integrity`, `npm run audit:assets`, `npm run audit:controls` → كلها exit 0
7. `node scripts/css-integrity.mjs` أو الـ audit بعد build — تأكد أنه يرى نفس الـ HEAD الجديد

**بعد كل ذلك فقط:** أعد فحص سريع على production (نفس الـ 5 routes) ووثّق أن الـ violations/console errors اختفت أو نقصت. لقطات قبل/بعد لكل route عدّلتها.

## 5) القواعد الصارمة

- **لا تختلق أرقامًا ولا نتائج.** كل ادعاء = أمر حقيقي + exit code + مسار ملف.
- **لا تعدّل اختبارًا أو حد ميزانية** لمجرد أن يمر. لو التغيير سلوكي: وثّق السبب في الكومت.
- **لا تحذف** أدوات QA ولا أدلة اللقطات ولا `_handoff`.
- **الكوميتات**: كومت مستقل لكل بند (P1..P8) على main، برسالة واضحة. لا push.
- **لو تعثر بند بعد 3 محاولات**: سجّل السبب في PROGRESS.md واكمل غيره، واذكر القرار المطلوب في التقرير النهائي.
- **مفيش أسئلة في نص الشغل**: أي حاجة محتاجة قرار من المالك (push، فتح ميزانية، السماح بحذف) تتكتب في آخر التقرير النهائي تحت "قرارات مطلوبة" — وتكمل كل شغل تاني مستقل عنها.

## 6) التقرير الختامي (للمالك) — إلزامي قبل إغلاق الجلسة

اكتب `docs/audit/live-2026-12-24/POST_FIX_REPORT.md` يتضمن:
- لكل بند P1..P8: الحالة (IMPLEMENTED / VERIFIED / OPEN / BLOCKED) + الدليل (exit code / لقطة / مسار).
- جدول سرعة قبل/بعد (لو عدّلت شيئًا في المرحلة 3).
- في **آخر** التقرير تحت عنوان "قرارات مطلوبة": كل قرار محتاج المالك (مثل السماح بالـ push للـ 89+ commit).
- لا تقفل الجلسة قبل ما يكون التقرير مكتوبًا والأدلة في مكانها.
