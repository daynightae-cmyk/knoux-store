# دليل الدمج — لوكيل الدمج

> يحل هذا الملف محل أي تعليمات دمج سابقة (ومنها `knoux-agent-prompt.md` الخاصة بالنسخة القديمة: r128 وزر K بخاصية `data-k-key` إلزامية لم تعد مطلوبة).

## 1. وصف التجربة
شاشة K، ثم فيلم 31.4ث، ثم تميمة حيّة. زيارة أولى: الشاشة. بعدها: المنصة مباشرة مع التميمة.

## 2. الملفات المطلوبة للتشغيل
**ملف واحد**: `dist/knoux-identity.esm.js` (أو `dist/knoux-identity.iife.js` لوسم `<script>`، ويعرّف `window.KNOuXIdentity`). الخطوط والـCSS وThree.js بداخله. لا تنسخ شيئاً من `PREVIEW.html`.

## 3. الاعتماديات
وقت التشغيل: لا شيء. مضمَّن three.js 0.188.0 (الأجزاء المستخدمة فقط). الحجم نحو 755KB، ونحو 247KB بعد gzip. للبناء فقط: three 0.188.0 و esbuild 0.25.0.
إن كانت المنصة تستخدم Three.js فلن يحدث تعارض (نسخة خاصة داخل الحزمة). وإن أردت مشاركتها فابنِ `src/` بـ`external:['three']` واختبر من جديد.

## 4–5. التهيئة والتركيب
حمّلها كسولاً حتى لا تؤخر الموقع:
```js
const { default: KNOuXIdentity } = await import('./knoux-identity.esm.js');
const experience = await KNOuXIdentity.mount({
  container: document.getElementById('knoux-intro'),
  mascotTarget: document.querySelector('[data-k-key]'), // اختياري
  reducedMotion: 'system',
  audioEnabled: true,
  inert: [document.getElementById('app')],               // اختياري
  onComplete({ reason }) {},
  onSkip({ at }) {},
});
```
| الخيار | الافتراضي | المعنى |
|---|---|---|
| `container` | `document.body` | يُلحق به عنصر واحد `.kx-host` |
| `mascotTarget` | `null` | عنصر أو محدِّد. بدونه تقف التميمة أسفل اليسار |
| `mascot` | `true` | `false` لإلغائها |
| `reducedMotion` | `'system'` | أو `true`/`false` |
| `audioEnabled` / `volume` | `true` / `0.5` | |
| `captions` | `true` | الهمستان |
| `quality` | `'auto'` | `high` `medium` `low` |
| `autoStart` | `true` | `false`: لا يظهر شيء حتى تستدعي `play()` |
| `persist` / `storageKey` / `storage` | `true` / `'knoux_seen'` / localStorage | `storage={get(k),set(k,v)}` |
| `gateTimeout` / `safetyTimeout` | `20000` / `45000` | ملّي ثانية، `0` للتعطيل |
| `zIndex` / `homeZIndex` | `2147483000` / `900` | اضبط الثاني تحت قوائمك |
| `walkOnClick` | `false` | تمشي عند ضغط K. القديم كان يفعّلها |
| `idleKnock` | `true` | قفزة واحدة بعد 25ث خمول |
| `hideMascotWhen` | `dialog[open],[aria-modal="true"]` | محدِّد يخفيها |
| `inert` | `null` | عناصر تُعطَّل أثناء المقدمة ثم تُعاد |
| `text` | `null` | استبدال النصوص (مفاتيح `TEXT` في `src/ui.js`) |

`mount` لا يرمي خطأ عند فشل الرسوميات. ونداؤه مرتين على الحاوية نفسها يعيد النسخة نفسها.

## 6. Destroy
`experience.destroy()` يزيل DOM والمستمعين والمؤقتات وحلقة الرسم والعقد الصوتية وموارد WebGL والخطوط. النداء المتكرر آمن، وبعده يمكن `mount` من جديد.

React:
```js
useEffect(() => {
  let api, dead = false;
  import('./knoux-identity.esm.js')
    .then(m => m.default.mount({ container: ref.current }))
    .then(x => { if (dead) x.destroy(); else api = x; });
  return () => { dead = true; api?.destroy(); };
}, []);
```
ملاحظة StrictMode: التركيب المزدوج على **العنصر نفسه** قد يدمّر النسخة المشتركة. ركّبها مرة واحدة على مستوى التطبيق، أو أعطِ كل تركيب عنصراً جديداً. لم تُختبر داخل React.

## 7. Lifecycle API
| الدالة | الأثر |
|---|---|
| `play()` / `start()` | تبدأ الفيلم أو تستأنف |
| `skip()` | إلى Home فوراً |
| `replay({quiet})` | من البداية |
| `enterHome()` | إلى Home بلا `onSkip` |
| `pause()` / `resume()` | الفيلم أو التميمة |
| `setMuted(bool)` | |
| `setPresence('full'\|'calm'\|'hidden'\|'auto')` | |
| `setMascotTarget(el)` | بعد تنقّل داخلي يعيد إنشاء الزر |
| `getState()` | `{state, paused, muted, reducedMotion, quiet, time, presence, quality}` |
| `destroy()` | |

`state`: `idle · gate · film · still · home · destroyed · failed`. `experience.debug` للاختبار فقط.

## 8. Callbacks
`onReady(api)` · `onStart({quiet, reducedMotion?})` · `onSkip({at})` · `onStateChange(state)` · `onError({stage:'render'|'audio', error})`
`onComplete({reason})`: `finished · skipped · seen · timeout · reduced · host · fallback`. يُطلق في كل خروج من المقدمة، ومنها بعد `replay`. قد يُطلق `seen` أو `fallback` **قبل** أن يعود `mount`، فلا تعتمد على المتغير داخلها.

## 9. CSS Isolation
كل DOM داخل Shadow Root، والأصناف بادئتها `kx-`. لا CSS عام، ولا تعديل على `html`/`body`. الاستثناء الوحيد: خطّان باسم `kx-inter` و`kx-plex` يضافان إلى `document.fonts` ويُزالان عند Destroy.

## 10. متطلبات DOM
حاوية **ليس لأسلافها** `transform` أو `filter` أو `perspective` (يكسر `position:fixed`)، وليست داخل عنصر `display:none`. لا يُفترض وجود زر K.

## 11. مسارات الأصول
لا توجد. CSP المطلوب: `script-src` للملف، و`font-src data:`، و`img-src data:`. اختُبرت تحت `default-src 'none'` بهذه الثلاثة.

## 12. الصوت
لا صوت قبل تفاعل. إن استدعيت `play()` من دون ضغطة مستخدم قد يعمل الفيلم صامتاً، وأول ضغطة داخله تعيد المزامنة. «الدخول الهادئ» بلا صوت وبلا هجوم على الشاشة وبومضات مخففة. فشل Web Audio لا يوقف الفيلم.

## 13. لوحة المفاتيح
تعمل **فقط والتركيز داخل المقدمة**: `K` بدء (بأي تخطيط، ومنه العربي) · `Esc` تخطي · `M` كتم · `P` إيقاف · `Tab` محصور. التركيز يوضع على زر البدء ويعود لمكانه بعدها. في Home لا يُقرأ أي مفتاح.

## 14. الاستجابة
من 360px حتى 1920px والوضع الأفقي. Home ترسم مربعاً صغيراً حول التميمة، لا الشاشة كلها. تقليل الحركة: مشهد ثابت واحد بلا حلقة رسم ثم دخول. الجودة التلقائية تنخفض إن تأخرت الإطارات.

## 15. معالجة الأخطاء
لا WebGL أو ضياع السياق أو خطأ رسم: تُزال التجربة كلها، `state='failed'`، ثم `onError` و`onComplete('fallback')`. حظر التخزين لا يضر.

## 16. الاختبارات
`tests/e2e.py` ونتائجها `tests/results.json` (76/76). **نفّذ بعد الدمج**: الفيلم كاملاً بسماعات، هاتف iOS وآخر Android حقيقيان، قياس FPS، التنقل الداخلي، وأن زر K الأصلي ما زال يؤدي وظيفته.

## 17. قيود معروفة
- لم تُختبر على عتاد رسوميات حقيقي أو Safari أو Firefox، ولم يُقَس FPS.
- نسخة واحدة في الصفحة هي الاستخدام المقصود.
- الكلمة `KNOuX.` مرسومة بـInter 800 (القديمة كانت بخط الجهاز فيختلف شكلها بين الأجهزة). إن وُجد ملف شعار رسمي فاستبدلها به.
- فيها ومضات ومشهد مخيف. شاشة البداية تنبّه، ولم تُقَس الومضات بأداة معتمدة.
- `onComplete` لا يعني أن المستخدم شاهد الفيلم؛ اقرأ `reason`.

---

## WHAT THE HOST APP MUST DO
1. تقديم الملف وتحميله بعد محتوى الموقع.
2. توفير حاوية (القسم 10) واستدعاء `mount` في المتصفح فقط.
3. تمرير زر K الحقيقي في `mascotTarget` إن وُجد. وظيفته تبقى كما هي.
4. ضبط `homeZIndex`، وتمرير `inert` إن أردت عزل الصفحة عن قارئ الشاشة.
5. توفير زر «أعد الفيلم» في واجهتك إن أردته (`replay()`)، فالتجربة لا تفرض زراً في Home.
6. استدعاء `destroy()` عند إزالة الحاوية، و`setMascotTarget` إن تغيّر الزر.
7. ضبط CSP.

## WHAT THE EXPERIENCE HANDLES INTERNALLY
لا تُعِد تنفيذ: تذكّر الزيارة الأولى · مهلة الشاشة ومؤقت الأمان · التخطي والدخول الهادئ · الإيقاف عند إخفاء التبويب · الصوت وكتمه · تقليل الحركة · التركيز ومفاتيح المقدمة وARIA · منع التمرير أثناء المقدمة · تغيّر الحجم والدوران · خفض الجودة · fallback عند الأعطال · إخفاء التميمة خلف النوافذ وتهدئتها أثناء الكتابة · تنظيف الموارد.
