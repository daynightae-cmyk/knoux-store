# ACCEPTANCE — حزمة V3 «The Living Identity» (0.0.8)

| # | بند القبول | الحالة | الدليل |
|---|---|---|---|
| 1 | الفيلم يبدأ تلقائيًا للزائر الأول (لا بوابة/نقرة) | **PASS** | `_results.json → first.check[0]` (state film، mount 3994ms) |
| 2 | المدة الكاملة 31.4s بلا قفزات | **PASS** | `first.data.stations` — 11 محطة مطابقة الأهداف (±0.07s) |
| 3 | `knoux_seen=1` يُكتب فقط عند finished | **PASS** | `first.check[13]` + reduced (لا يُكتب) + replay (يبقى 1) |
| 4 | تدهور آمن: bundle محجوب / WebGL فاشل → fallback | **PASS** | `fail-bundle` 7/7، `fail-webgl` 5/5 |
| 5 | reduced-motion → بوابة still بلا فيلم/ومضات | **PASS** | `reduced` 13/13 (rain/grain none، frames مجمدة) |
| 6 | لوحة المفاتيح: K محصورة بالمضيف، Escape آمن داخل/خارج الفيلم | **PASS** | `keys` 8/8 |
| 7 | الزائر العائد → Home فورًا + الماسكوت فوق حرف K | **PASS** | `return` 14/14 (canvas 726,167 221×170 فوق key 779,315) |
| 8 | إخفاء التاب يجمّد الفيلم ويستأنف بدقة | **PASS** | `hidden` 5/5 (t1==t2) |
| 9 | استجابة 360/390/1440/1672 — أزرار ≥44px، لا overflow | **PASS** | `responsive` 33/33 |
| 10 | pace e2e Playwright (مشروع intro) | **PASS** | 9/9 — `e2e/splash-pace.spec.ts` |
| — | e2e.py harness المالك | **PASS** | upstream 76/76، owner 76/76 |
| — | typecheck / lint / build | **PASS** | exit 0 ×3، BUILD_ID `iSwTz4jWOCxED9VdUoPta` |
| — | GPU حقيقي (ليس SwiftShader) | **PASS** | `_env.gpu.renderer`: ANGLE Intel HD 4600 D3D11 |

**النتيجة: 9/9 مجموعات قبول — 116 فحصًا، صفر إخفاق.**

المصدر الوحيد للحقيقة: `reverify/splash/after/_results.json` (طوابع زمنية + تفاصيل كل فحص).
شروط التشغيل: dev 3342 · `NEXT_DIST_DIR='.next-dev'` · Chromium real-GPU headless.
