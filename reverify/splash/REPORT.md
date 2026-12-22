# تقرير قبول المرحلة صفر — حزمة V3 «The Living Identity» (تعديلات المالك 0.0.8)

التاريخ: 2026-12-23 · المستودع: `K:\Knoux Projects\KNOuX Store\Base` · الفرع: `main` المحلي
HEAD عند البدء: `1026d4f5` · origin/main: `4df88577` (merge-base `67d9bf4a`)

## 1. نطاق التركيب

تثبيت حزمة الهوية V3 (فيلم السبلاش «The Living Identity») على `Base` مع تعديلات المالك 0.0.8:

- Bundle: `public/vendor/knoux-identity/knoux-identity.iife.js` (+ sourcemap) من مصدر
  `vendor/knoux-identity-src/` — بناء محلي لم يُعدّل بعد التجميع.
- المضيف: `src/components/identity/KnouxIntroV3.tsx` — تحميل IIFE في `#knoux-intro`
  (طفل مباشر لـ body)، أحداث `knoux:intro-state`، تمرير onComplete/skip.
- التكامل: `layout.tsx`، `SiteHeader.tsx`، `site-copy.ts`، `AwakeningLauncher.tsx`،
  صفحات redirect، `e2e/splash-pace.spec.ts` (استُبدل بالكامل — 9 اختبارات Playwright
  على مشروع `intro`)، `playwright.config.ts`، `eslint.config.mjs`.
- حذف ملفات السبلاش القديمة `KnouxSplash.*` (4 ملفات) بعد التحقق المرجعي — منفذ في commit منفصل.

## 2. أدلة القبول (9/9 PASS)

المُشغِّل: `_acceptance-v3.mjs` — النتائج الكاملة مع كل check وdetail في
`reverify/splash/after/_results.json` (لقطات 11 محطة + 3 لقطات home + 2 reduced + 2 blocked).

| المجموعة | PASS/FAIL | أبرز الأدلة |
|---|---|---|
| reduced | 13/0 | دخول «دخول» 74×44، svg الشعار 4 مسارات، rain/grain none، صفر أخطاء |
| fail-bundle | 7/0 | الموقع يعمل بلا bundle، `complete: fallback`، تنظيف السكربت |
| fail-webgl | 5/0 | فشل سياق WebGL → fallback، المحتوى مقروء |
| keys | 8/0 | K لا يشغّل الفيلم خارج المضيف، Escape لا يقطع الفيلم |
| first | 22/0 | فيلم كامل 31.4s، `knoux_seen=1` فقط عند finished، 11 محطة زمنية مطابقة |
| return | 14/0 | زائر عائد → Home فورًا، mascot فوق حرف K، إعادة/تخطي سليمة |
| hidden | 5/0 | إيقاف عند إخفاء التاب واستئناف عند العودة |
| responsive | 33/0 | 360/390/1440/1672 — أزرار ≥44px، لا overflow أفقي |
| pace/e2e | 9/0 | Playwright مشروع `intro` |

المجموع: 116 فحص PASS، صفر FAIL.

## 3. بيئة التشغيل الحقيقية

- dev server: منفذ 3342، `NEXT_DIST_DIR='.next-dev'`، PID مملوك للجلسة (سجل `dev-3342.log`).
- المتصفح: Chromium كامل (channel chromium) new headless، args
  `--ignore-gpu-blocklist --autoplay-policy=no-user-gesture-required`.
- GPU فعلي: `ANGLE (Intel, Intel(R) HD Graphics 4600 (0x00000412) Direct3D11 vs_5_0 ps_5_0, D3D11)`
  — موثق في `_results.json → _env.gpu` (ليس SwiftShader).
- e2e.py (harness المالك): upstream 76/76 وowner 76/76 (مع تعديلات ARGS/انتظار/نص revisit في النسخة المحلية — scratch موثقة).

## 4. بوابات الكود عند HEAD `1026d4f5` (قبل 0.1)

- typecheck: exit 0 · lint: exit 0 · build (`NEXT_DIST_DIR='.next-verify'`): exit 0،
  BUILD_ID `iSwTz4jWOCxED9VdUoPta`، SHA الـ bundle `E16BBAC4…F6DFCB` ثابت بعد البناء.
- `npm run audit:colors` 488 PASS · `npm run audit:logical-css` 105 PASS (عند هذه النقطة).

## 5. الانحراف عن origin/main

`main` المحلي متقدم 73 كوميت ومتأخر 4 عن `origin/main` (`4df88577`). هذا انحراف تراكمي
مسبق في النسخة المحلية الكانونية (العمل المستمر على `Base` بلا push). لا دمج ولا push تم —
قرار المالك مطلوب عند التسليم.

## 6. قرارات غير مطابقة حرفيًا للعقد — توثيق صادق

1. مسارات العقد (BuilderMascot3DDock.tsx، mascot/v3/*، knoux-mascot.css، MascotLayer.tsx)
   غير موجودة في `Base` — العقد كُتب على نسخة knoux-store. الموجود فعليًا `src/components/mascot/*`
   نظيف (توكنات فقط). شيدر السبلاش في `vendor/knoux-identity-src/src/character.js|effects.js`
   بقيم `0x8b5cf6/0xe0a63c/0x6a32e0` — لم يُلمس (تغييره يكسر SHA الـ bundle المقفول).
   قيم العقد `#ffd08b/#a58bf8/#ceb3fa` غير موجودة في المصدر الحالي.
2. أوامر التحقق في العقد تشير لمسار `knoux-store` — التنفيذ تم على `Base` مباشرة.
3. `e2e/splash-pace.spec.ts` سطرا 6–7 يذكران KnouxSplash كتعليق توثيقي تاريخي فقط.

## 7. طريقة التراجع

`git revert` للكوميتين (السبلاش ثم الألوان) أو استعادة الشجرة من HEAD السابق `1026d4f5`.
الـ bundle الأصلي محفوظ في `vendor/knoux-identity-src/` وقابل لإعادة البناء.

## 8. الحالة

IMPLEMENTED + VERIFIED (كل البنود المنفذة بأدلة أعلاه). لا PASS بلا قياس.
