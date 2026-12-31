# KNOuX Worlds — progress

سجل قصير لكل قسم: ما أُنجز، الـ commit، نتيجة الفحوص، والقسم التالي.

## 2026-12-30

- **قبل**: 54 صورة قبلية (1440/390) لكل المسارات العامة في `docs/worlds/before/`، صفر أخطاء كونسول، عبر `docs/worlds/capture.mjs`.
- **القسم صفر + المسبك (`/products`)**: على `v2-register-and-pages` (PR #243) — محرك `WorldStage` (تحميل كسول، إيقاف خارج الشاشة، بديل ثابت، dispose) + بوابة `WorldGate` (620ms قابلة للتخطي) + عالم المسبك (WebGL معكوس في RTL + SVG ثابت بنفس المشهد) + مقبض الصبّ + درج سجل التدقيق + رابط العالم التالي. اختيار السبيكة يكتب `?system=` في العنوان (query-only بلا انتقال صفحة)، و`?system=<slug>` يفتح الصفحة على النظام المطلوب.
  - الفحوص محليًا: `lint`/`typecheck`/`audit:colors`/`audit:logical-css`/`audit:dead`/`audit:css-integrity` exit 0، `npm test` 1464 pass، `software-universe` 6 pass (ديسكتوب/تابلت/موبايل + WebGL وreduced-motion)، `signature-transition` ديسكتوب pass بعد تحويل اختبار query-only لمسار `?system=` الحقيقي، `routes.spec -g products` 78 pass على 11 عرضًا، صور بعد في `docs/worlds/after/` بصفر أخطاء كونسول.
- **التالي**: `/wordpress/patterns` — ورشة التركيب (6.1) بعد دمج PR #243، ثم مهمة توحيد التميمة KNOUX حسب أمر المالك 2026-12-31.
