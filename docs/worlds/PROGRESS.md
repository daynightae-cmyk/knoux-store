# KNOuX Worlds — progress

سجل قصير لكل قسم: ما أُنجز، الـ commit، نتيجة الفحوص، والقسم التالي.

## 2026-12-30

- **قبل**: 54 صورة قبلية (1440/390) لكل المسارات العامة في `docs/worlds/before/`، صفر أخطاء كونسول، عبر `docs/worlds/capture.mjs`.
- **القسم صفر + المسبك (`/products`)**: على `v2-register-and-pages` (PR #243) — محرك `WorldStage` (تحميل كسول، إيقاف خارج الشاشة، بديل ثابت، dispose) + بوابة `WorldGate` (620ms قابلة للتخطي) + عالم المسبك (WebGL معكوس في RTL + SVG ثابت بنفس المشهد) + مقبض الصبّ + درج سجل التدقيق + رابط العالم التالي. اختيار السبيكة يكتب `?system=` في العنوان (query-only بلا انتقال صفحة)، و`?system=<slug>` يفتح الصفحة على النظام المطلوب.
  - الفحوص محليًا: `lint`/`typecheck`/`audit:colors`/`audit:logical-css`/`audit:dead`/`audit:css-integrity` exit 0، `npm test` 1464 pass، `software-universe` 6 pass (ديسكتوب/تابلت/موبايل + WebGL وreduced-motion)، `signature-transition` ديسكتوب pass بعد تحويل اختبار query-only لمسار `?system=` الحقيقي، `routes.spec -g products` 78 pass على 11 عرضًا، صور بعد في `docs/worlds/after/` بصفر أخطاء كونسول.
- **التالي**: `/wordpress/patterns` — ورشة التركيب (6.1) بعد دمج PR #243، ثم مهمة توحيد التميمة KNOUX حسب أمر المالك 2026-12-31.

## 2026-12-31 — توقف تسليمي (Handoff)

- **PR #243** (`v2-register-and-pages` @ `1e2346c0`): محليًا أخضر بالكامل (lint/typecheck/build/1464 test/audits/software-universe 6 pass/routes-products 78 pass/signature desktop pass). بعيدًا: Lint+CodeQL أخضران؛ Browser (desktop/tablet/mobile) وV4 pending؛ **SonarCloud أحمر**: `new_duplicated_lines_density = 3.1%` (الحد 3%) — لم يُحلّ بعد consolidate الـmaterials/uniforms ولا CPD exclusion (`1e2346c0`)؛ صفحة الـDuplications: `sonarcloud.io/project/code_duplications?id=daynightae-cmyk_knoux-store&pullRequest=243`. `main` غير محمي تقنيًا (404) لكن دستور المستودع يمنع تجاوز الفحوص الحمراء.
- **التميمة KNOUX (WIP غير مُودَع فوق `1e2346c0`)**: `docs/mascot/INVENTORY.md` (جرد كامل) + `KnouxMascotRoot.tsx` + `mascot-persona.ts` + `src/data/knoux-mascot-persona.ar-EG.json` + `layout.tsx` (يستبدل SentinelGuideLauncher بـKnouxMascotRoot؛ به import غير مستخدم `sentinelRegistry` يكسر lint). لم يُختبر/يُلتزم بعد. `/wordpress` بلا تميمة اليوم (استثناء موروث يجب إلغاؤه).
- **تسليم**: `docs/worlds/FULL_VISUAL_AUDIT_2026-12-31.md` (الشمولي البصري) + `docs/worlds/NEXT_VISUALS_PROMPT.md` + `docs/worlds/MASTER_VISUALS_PROMPT.md` + `docs/worlds/RESUME_VISUALS_PROMPT.md`. العوالم 6.1 → 6.12 لم يبدأ أي منها.
- **تحديث 31 ديسمبر (توجيه المالك — Foundry 2.0):** المشهد الثابت للمسبك مرفوض بصريًا («الـ ladle لا شيء يحرّكه… أريد قصة/3D حي مُلهم… فكرة غير تقليدية مبهرة… ألوان هيدر الرئيسية + الأصفر»). أُضيف `PLAN.md §3.1` (بريف Foundry 2.0 + بنك أفكار + معايير قبول) وحُدّثت البرومبتات (RESUME نسخة 2 المناسبة لـGLM 5.3 Flash + MASTER): **المرحلة A = Foundry 2.0 + إصلاح Sonar ثم دمج #243**؛ ممنوع بدء 6.1 قبل دمج Foundry 2.0. على `1e2346c0` كل فحوص GitHub خضراء (Browser/V4/CodeQL/Lint) إلا **SonarCloud Required** (`Duplication on New Code = 3.1%` > 3%).
