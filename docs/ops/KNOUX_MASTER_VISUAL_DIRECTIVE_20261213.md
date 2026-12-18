# KNOUX STORE — MASTER VISUAL ENGINEERING DIRECTIVE
## الدليل البصري والهندسي الشامل (الوثيقة التوجيهية للمطور والوكيل)

> **Status:** AUTHORITATIVE · 2026-12-13
> **Repo root:** `K:\Knoux Projects\KNOuX Store\Base`
> **Canonical branch:** `origin/main`
> **Production:** `https://knoux-store.vercel.app`

---

## كيف تقرأ هذه الوثيقة

هذه الوثيقة **دليل تنفيذ حرفي**. كل بند يحتوي على:

1. **النية البصرية (Intent)** — ماذا يجب أن يشعر به المستخدم.
2. **القاعدة القابلة للقياس (Rule)** — قيمة/توقيت/أبعاد محددة، لا اجتهاد.
3. **مثال كود (Code)** — قابل للنسخ، مبني على التوكنات الموجودة فعلاً في المستودع.
4. **كيف تتفوق على المرجع (Beyond)** — تحسين إبداعي لا يكسر الهوية.
5. **معيار القبول (Acceptance)** — كيف تثبت أنها نجحت (قياس، لقطة، اختبار).

### القواعد الصارمة العامة

- **لا تبدأ أي عمل بصري قبل** إغلاق مرحلة **Ph1 (Repository Reconciliation)** في `BASE_AUDIT_REPORT_20261213.md`.
- **كل قيمة لون** تأتي من `globals.css` أو `build-os.css` أو `engineering-workspace.module.css`. لا اختراع ألوان.
- **كل رقم أو حالة معروضة** (مزوّد، نموذج، سعر، حالة اتصال، إحصائية) يجب أن يكون مدعوماً ببيانات حقيقية من registry أو API أو runtime. **صفر بيانات مزيفة**.
- **صفر لقطات شاشة كـ UI حقيقي**، وصفر أزرار ديكورية بدون handler فعلي.
- **حفظ الهوية المعتمدة**: لا إعادة بناء من الصفر، ولا استبدال للأصول الرسمية، ولا تغيير لتخطيطات معتمدة دون قرار مالك.
- **`prefers-reduced-motion: reduce`** تعني حركة صفرية وليس حركة أبطأ.
- **الأداء ميزة وليست رفاهية**: لا WebGL متعدد، ولا صور أكبر من 200KB، ولا animating filters.

## جدول المحتويات

- Ph0 — الحوكمة والتوثيق (Ledger, Branch Policy)
- Ph1 — المصالحة والمحافظة (Reconciliation and Preservation)
- Ph2 — نظام التصميم (Design System foundation)
- Ph3 — الـ Shell والتنقل (Shell and Navigation)
- Ph4 — صفحة /build = مساحة العمل المباشرة (Build Entry)
- Ph5 — الكومبوزر واختيار النموذج (Composer and Model Picker)
- Ph6 — لغة الـ Gold البصرية (Visual Language)
- Ph7 — صفحة Engineering كمرجع ذهبي (Golden Reference)
- Ph8 — Providers / Models / Router / Usage / Arena
- Ph9 — Market + Agents (البيانات والفنون)
- Ph10 — بقية الصفحات العامة
- Ph11 — الحركة (Motion System)
- Ph12 — الأداء (Performance budget)
- Ph13 — الوصولية (A11y)
- Ph14 — RTL و L10n
- Ph15 — OAuth وإصلاح مسار العودة
- Ph16 — الاختبارات (Tests, e2e, visual parity)
- Ph17 — CI و Vercel والإنتاج
- Ph18 — معايير القبول النهائية (Definition of Done)
- ملاحق — أمثلة كود كاملة وقوالب ومراجع بصرية

---

## Ph0 — الحوكمة والتوثيق

### Intent
أي شخص يفتح المستودع بعد 3 أشهر يجب أن يفهم: من يملك ماذا، ما هي الحالة الحقيقية، وما الذي لا يجب لمسه.

### Rule
1. سجل واحد فقط: `docs/ops/KNOUX_SELF_HEALING_LEDGER.md` (append-only).
2. كل run جديد يفصّل:
   - `timestamp`, `repoRoot`, `remote`, `branch`, `HEAD`, `origin/main`
   - `sessionID`, `agentOwner`
   - `worktrees`, `stashes`, `reflog` discoveries
   - `uniqueContributions` مع SHA/paths
   - `testGates` exit codes
   - `vercel` project/team/deployment ID/sourceSHA/aliases
3. **لا يوجد PR بدون Ledger entry**.
4. **لا Merge بدون CI green + Ledger "verified-merged"**.

### Code — Ledger append template
```markdown
## Run N — 2026-12-13 (agent: <name> / session: ses_xxx)

### Git state
| Ref | SHA |
|---|---|
| HEAD | ... |
| origin/main | ... |
| branch | feat/... |

### Contributions this run
| Source | SHA | Verified | In origin/main |
|---|---|---|---|

### Gates
| Gate | Command | Exit | Notes |
|---|---|---|---|

### Vercel
- project: knoux-store / team: team_xxx / deployment: dpl_xxx / source: <sha> / target: production / aliases: [...]

### Blockers
- ...
```

### Beyond
- Ledger يفحص نفسه: script `qa/ledger-lint.mjs` يتحقق أن كل PR مفتوح لديه entry، وأن آخر SHA في ledger يطابق `git rev-parse origin/main`.

### Acceptance
- `npm run ledger:check` ينتهي بـ exit 0 ويطبع mismatch count = 0.

---

## Ph1 — المصالحة والمحافظة (Blockers)

### Intent
صفر عمل ضائع، صفر مساهمة مجهولة.

### Rule
اتبع `BASE_AUDIT_REPORT_20261213.md` قسم 1.6 حرفياً. **لا** `reset --hard`، **لا** `clean`، **لا** `force push`، **لا** stash drop، **لا** branch/worktree delete بدون موافقة صريحة.

### Preservation recipe — dirty worktree
```bash
# 1. Branch + commit dirty worktree (safe — keep everything)
git switch -c preserve/living-signature-<date>
git add -A
git commit -m "chore(preserve): living-signature working tree snapshot <date>"
git push -u origin preserve/living-signature-<date>

# 2. Binary patch outside repo (redundant preservation)
git format-patch origin/main..HEAD --binary -o D:/preserve/patches

# 3. SHA-verified copy of the full tree
git bundle create D:/preserve/base-<sha>.bundle --all
```

### Preserve worktree QA evidence
```bash
# qa/visual-parity/<sha>/ dirs are evidence, not code.
# Keep them; if they must leave git, archive outside:
tar -czf D:/preserve/qa-evidence-<date>.tgz qa/visual-parity/
```

### Acceptance
- `git status --porcelain` on `Base` = empty after preservation push.
- `git rev-parse main == git rev-parse origin/main`.
- Each branch with unique work → pushed branch + Ledger entry; otherwise explicitly listed as "no unique work (proven via `git log origin/main..<branch>` empty or squash-equivalent)".

---

## Ph2 — نظام التصميم (Design System)

### Intent
لغة واحدة: canvas داكن، glass محترم، gold = فعل، violet = غلاف. لا يتغير حسب الصفحة.

### Rule — الألوان
**مسموح فقط من هذه القائمة** (مصدرها `globals.css` + `build-os.css` + `engineering-workspace.module.css`):

| الغرض | التوكن | القيمة |
|---|---|---|
| Canvas | `--bg` | `#08090a` |
| Surface | `--surface` | `#101113` |
| Raised | `--surface-2` | `#16171a` |
| Panel | `--panel` | `#0d0e10` |
| Text | `--text` | `#f1eee8` |
| Text dim | `--text-dim` | `#b8b5b4` |
| Muted | `--muted` | `#9a9899` |
| Line | `--line` | `#292a2d` |
| Line soft | `--line-soft` | `#1c1d20` |
| Line strong | `--line-strong` | `#3d3e43` |
| Violet | `--violet` | `#a78bfa` |
| Violet soft | `--violet-soft` | `#d8b4fe` |
| **Gold accent** | `--signal-amber` | `#fbbf24` |
| Gold soft | local `--gold-soft` | `#fde68a` |
| Gold deep | local `--gold-deep` | `#f59e0b` |
| Success | `--signal-green` | `#86efac` |
| Danger | `--signal-red` | `#c98d7d` |

### Rule — القاعدة الذهبية
- `--signal-amber` **حصرها على**: الحالة النشطة، الاختيار، التركيز (focus ring)، زر CTA أساسي، مؤشر تقدم حقيقي، حد بطاقة "النشاط".
- **ممنوع**: خلفية gold كاملة، gradient ذهبي كخلفية عامة، نص gold على gold، gold لأكثر من 3 عناصر في شاشة واحدة.
- Violet **تبقى** كجو (atmosphere): خلفية nebula، halos ناعمة، خطوط بنفسجية رقيقة. لا تستخدم violet لإشارة حالة.

### Code — التوكنات المحليّة للـ workspace
```css
/* يُضاف إلى build-os.css (لا تغيير في globals.css) */
:root {
  --bo-gold: var(--signal-amber);
  --bo-gold-soft: #fde68a;
  --bo-gold-deep: #f59e0b;
  --bo-gold-edge: rgba(251, 191, 36, .55);
  --bo-gold-glow: 0 0 18px rgba(251, 191, 36, .28);
  --bo-glass: linear-gradient(158deg, rgba(32, 21, 56, .66), rgba(11, 7, 22, .76) 74%);
  --bo-glass-light: linear-gradient(160deg, rgba(40, 26, 66, .62), rgba(14, 9, 26, .72) 72%);
  --bo-blur: blur(20px) saturate(1.08);
  --bo-shadow-lift: 0 16px 42px rgba(3, 2, 8, .55), inset 0 1px 0 rgba(243, 232, 255, .1);
  --bo-shadow-amber: 0 12px 32px rgba(60, 42, 6, .35), inset 0 1px 0 rgba(253, 230, 138, .14);
}
```

### Rule — تدرج الطباعة
```css
/* لا globals scale — تُحدد محلياً بـ clamp() من قيم المرجع (1672x941) */
--t-kicker: clamp(9px, .62vw, 11px);   /* uppercase letterspaced */
--t-h1: clamp(24px, 2.3vw, 34px);
--t-h2: clamp(18px, 1.6vw, 24px);
--t-lede: clamp(12px, .9vw, 14px);
--t-body: 12px;
--t-small: 11px;
--t-mono: 10px;
--t-nano: 9px;
```

### Rule — المسافات والحدود
```css
--r-card: 16px;
--r-panel: 14px;
--r-control: 9px;
--r-pill: 999px;
--b-hair: 1px solid var(--bo-line);
--b-gold: 1px solid var(--bo-gold-edge);
```

### Beyond
- **بطاقة بحدّ ذهبي يلمع فقط عند النشاط**: `transition: box-shadow 220ms`، عند `[data-active=true]` تضيف `--bo-gold-glow`؛ لا glare مزعج.
- **Glass مع احترام رخاوة كافية**: خلفية شبه شفافة + `inset` highlight 1px أعلى فقط (وليس 360° border).
- **الـ hairline الذهبية** (top edge) على البطاقات النشطة: `border-top: 1px solid rgba(253, 230, 138, .35)`، تعطي إيحاء معدن مصقول.

### Acceptance
- فحص grep: لا يوجد `#0f0f0f`, `#1a1a1a` أو أي hex آخر لم يكن في قائمة `TOKENS.md` (evidence: script `qa/check-tokens.mjs`).
- عدد عناصر `--signal-amber` في `/build` ≤ 3 بشكل متزامن عند تحليل DOM.

---

## Ph3 — الـ Shell والتنقل

### Intent
إحساف أن اليوزر داخل منتج واحد، لا موقع صفحات متجاورة.

### Rule
**14 وجهة** في الـ sidebar (ترتيب معتمد):
1. Getting Started `/build`
2. Engineering `/build/engineering`
3. Pipeline `/build/pipeline`
4. Providers `/build/providers`
5. Models `/build/ai/models`
6. Router `/build/ai/router`
7. Control `/build/ai/control`
8. Usage `/build/ai/usage`
9. Arena `/build/ai/arena`
10. Senshial `/build/ai/senshial`
11. Terminal `/build/terminal`
12. PowerShell `/build/powershell`
13. Apps `/build/apps`
14. Deployments `/build/deployments`
(اضافية في shell مختار: Docs `/build/docs`, Services `/build/services`, Platform `/build/platform`, Settings `/build/settings` — قابلة للاختيار لكن غير إلزامية على 14).

**ملاحظة:** الـ 14 الحالية على origin/main تشمل Proof Lab. تحقق قبل أي تعديل (`grep` على `dev-nav`).

### Rule — Geo
| Viewport | Sidebar | Content width |
|---|---|---|
| ≥1280 | 218px fixed | calc(100% - 218px) |
| 1024–1279 | 200px | auto |
| 768–1023 | 76px (icon rail) | auto |
| ≤767 | drawer + FAB | full |

### Code — sidebar active state (gold)
```tsx
// DevWorkspaceShell.tsx
const active = usePathname().startsWith(href);
<a
  href={href}
  aria-current={active ? 'page' : undefined}
  className={cx('dev-nav-link', active && 'dev-nav-link--active')}
  data-active={active}
>
  <Icon/>
  <span>{label}</span>
</a>
```
```css
.dev-nav-link { border-inline-start: 2px solid transparent; transition: border-color 180ms, background 180ms; }
.dev-nav-link--active {
  border-inline-start-color: var(--bo-gold);
  background: linear-gradient(90deg, rgba(251, 191, 36, .10), transparent 72%);
  color: var(--bo-gold-soft);
}
.dev-nav-link--active :global(.dev-nav-icon) { color: var(--bo-gold); }
.dev-nav-link { color: var(--bo-ink-3); }
.dev-nav-link:hover { color: var(--bo-ink); }
```

### Rule — منع الـ 4 rows على الموبايل
```css
@media (max-width: 640px) {
  .bo-statusbar { grid-template-columns: repeat(3, minmax(0,1fr)); }
  .bo-statusbar > * { min-width: 0; overflow-wrap: anywhere; }
  .bo-statusbar small { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
}
```

### Beyond
- **الـ sidebar نفسها تتنفس**: عند 76px icon rail، تُعاد الحروف إلى الظهور في tooltip بمحاذاة ذهبية، مع `aria-label` دائم.
- **Bottom CTA "New build"** ذهبي في sidebar ثابت (`position: sticky; bottom: 0`) — ظاهر دائماً على الديسكتوب.
- **Shortcut hints** صغيرة (`g e` = Engineering، `g p` = Providers) في tooltip فقط بدون ضجيج DOM.

### Acceptance
- Keyboard Tab يقف عند كل وجهة مرة واحدة، `aria-current` صحيح.
- عند 360px لا يوجد scroll أفقي، الـ sidebar drawer يُفتح بإيماءة swipe (optional) وبزر واضح.

---

## Ph4 — صفحة `/build` = مساحة العمل المباشرة

### Intent
"Getting Started" يجب أن يفتح **مساحة عمل جاهزة**، لا شاشة سينمائية تحتاج كليك ثانياً.

### Rule
- `/build` يعرض `DevWorkspaceHome` مباشرة (مع preview + composer).
- `BuildBootSequence` (1.65s) يظهر **مرة واحدة لكل جلسة**: تخزين في `sessionStorage['knoux.bootShown'] = '1'` — بعد أول دخول لا يُعاد.
- `HeroBuild` يبقى كأول بايت لصفحة الـ marketing (`/` أو `/build?intro=1`) — لا يبقى عند `/build` العادية.
- زر "New build" = فتح شيت/الانتقال في التدفق، ليس trigger boot ثاني.

### Code — الكود الحالي vs الجديد
```tsx
// src/app/build/page.tsx — BEFORE
export default async function BuildPage() {
  return <BuildEntry />; // renders HeroBuild, then workspace requires click
}

// AFTER
export default async function BuildPage() {
  return <BuildEntry />;
}

// src/components/build/dev/BuildEntry.tsx — BEFORE
export function BuildEntry() {
  const [entered, setEntered] = useState(false);
  return entered ? <DevWorkspaceHome /> : <HeroBuild onEnter={() => setEntered(true)} />;
}

// AFTER
'use client';
import { useEffect, useState } from 'react';
import { DevWorkspaceHome } from './DevWorkspaceHome';
import { BuildBootSequence } from './BuildBootSequence';

export function BuildEntry() {
  const [booted, setBooted] = useState(true);
  useEffect(() => {
    if (typeof sessionStorage === 'undefined') return;
    if (sessionStorage.getItem('knoux.bootShown')) return;
    sessionStorage.setItem('knoux.bootShown', '1');
    setBooted(false); // show boot once
    const t = setTimeout(() => setBooted(true), 1700);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      {!booted && <BuildBootSequence />}
      <DevWorkspaceHome />
    </>
  );
}
```

### Code — Rename sidebar "Build" → "Pipeline"
```tsx
// dev-nav config
{ href: '/build', label: 'Getting Started' },
{ href: '/build/pipeline', label: 'Pipeline' },       // renamed from "Build"
{ href: '/build/engineering', label: 'Engineering' },
// ...
```

### Beyond
- **الـ boot sequence أصبح overlay فوق الـ workspace الجاهز**، لا بديلاً عنه: البايت الأول يرسم الـ workspace، والـ boot يكون fade. يبدو كأن التطبيق أسرع.
- **Onboarding pill** أول 3 جلسات فقط: "Pick a model below, then press Enter to run" — dismissible، مع `localStorage`.
- **نقل الحدود** بين Shell و Workspace: لا `opacity` على النصف — تظهر معاً، ويتحرك مؤشر ذهبي صغير في الأعلى.

### Acceptance
- `/build` يستجيب `200`، الـ composer قابل للكتابة مباشرة.
- عدد النقرات حتى أول request = 1 (كتابة + Enter).
- Boot لا يظهر مرتين في نفس الجلسة (اختبار باستخدام `sessionStorage`).

---

## Ph5 — الكومبوزر واختيار النموذج

### Intent
مساحة واحدة للكتابة، وكل ما يخص التشغيل (provider/model/profile/routing) في سطر التحكم أسفلها. لا شيء يدفع الـ layout، لا شيء مخفي.

### Rule — هيكل الكومبوزر
```
┌───────────────────────────────────────────────┐
│  textarea  (auto-grow, max 8 lines)           │
│                                               │
├───────────────────────────────────────────────┤
│ [● OpenAI] [gpt-4o ▼] [FAST] [AUTO]   [Run →]│
└───────────────────────────────────────────────┘
```

### Rule — Popover
- **Anchored** أسفل زر الموديل (`position: absolute` نسبةً للأب `position: relative`).
- **لا يقفز** في الـ layout: `Overlay` لا `Space`.
- عرض ثابت `min(360px, calc(100vw - 24px))`.
- يتضمن: Provider mark، اسم الموديل، السعر (فقط لو متاح)، context window (فقط لو متاح)، badge FREE/PAID/UNAVAILABLE (فقط من بيانات حقيقية).
- **Escape** يغلق، **Arrow keys** تتنقل، **Enter** يختار.

### Code — composer skeleton
```tsx
'use client';
export function Composer({ onRun }: { onRun: (req: RunRequest) => void }) {
  const [text, setText] = useState('');
  const [modelId, setModelId] = useState<string>('');
  const registry = useCanonicalModels(); // real data
  const model = registry.find(m => m.id === modelId);

  const snapshotRef = useRef<RunRequest | null>(null);
  const submitting = useRef(false);
  const run = () => {
    if (submitting.current) return;
    submitting.current = true;
    const req: RunRequest = { prompt: text, modelId, profile: 'balanced', routing: 'auto' };
    snapshotRef.current = req;
    onRun(req);
    setTimeout(() => { submitting.current = false; }, 0);
  };

  return (
    <form className={s.composer} onSubmit={e => { e.preventDefault(); run(); }}>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run(); }
        }}
        rows={3}
        placeholder="Describe the build you want…"
      />
      <div className={s.footer}>
        <ModelPicker value={modelId} onChange={setModelId} registry={registry} />
        <ProfilePicker value="balanced" />
        <RoutingToggle value="auto" />
        <button type="submit" disabled={!text.trim() || !modelId} className={s.run}>Run</button>
      </div>
    </form>
  );
}
```

### Code — popover founded CSS
```css
.pickerAnchor { position: relative; }
.popover {
  position: absolute;
  bottom: calc(100% + 6px);   /* opens above, never pushes layout */
  left: 0;
  width: min(360px, calc(100vw - 24px));
  max-height: 320px;
  overflow-y: auto;
  border: 1px solid var(--bo-line);
  border-radius: var(--r-panel);
  background: var(--bo-glass);
  backdrop-filter: var(--bo-blur);
  box-shadow: var(--bo-shadow-lift);
  z-index: 30;
}
.popover [role='option'][aria-selected='true'] {
  border-inline-start: 2px solid var(--bo-gold);
  background: rgba(64, 42, 6, .28);
}
@media (max-width: 640px) {
  .popover {
    position: fixed;
    left: 12px;
    right: 12px;
    width: auto;
    bottom: calc(env(safe-area-inset-bottom) + 68px);
  }
}
```

### Rule — In-flight snapshot
عند `onRun`، تُأخذ نسخة عميقة من `{modelId, providerId, profile, routing}` وتُخزن في state الطلب. تغيير الاختيار أثناء الجريان يؤثر على **الطلب التالي فقط**. لا إعادة اشتقاق من store مباشرة داخل الـ streaming loop.

### Code — in-flight freeze
```ts
// أثناء streaming
const active = useActiveRun(); // snapshot
// لا تقرأ useCanonicalModels داخل التنفيذ
stream({ modelId: active.modelId, providerId: active.providerId, ... });
```

### Beyond
- **بحث فوري داخل popover** (fuzzy match) مع `/` كـ shortcut.
- **last used** section أعلى القائمة + "Suggested for this task" من intent parser (لو موجود).
- **إشارة تكلفة صغيرة** في الزاوية (`~$0.002`) فقط إذا بيانات السعر حقيقية.
- **drag-to-resize** textarea اختياري مع حد أقصى.

### Acceptance
- Build + Preview تستخدمان نفس الكومبوننت `<Composer/>` (تحقق grep: لا يوجد على الأقل 2 implementations).
- تغيير الموديل أثناء جريان لا يغيّر snapshot الطلب الحالي (اختبار: mock stream، غيّر الموديل، تحقق payload).
- popover لا يحرك ارتفاع الصفحة (قياس: `document.body.scrollHeight` قبل/بعد = 0px delta).

---

## Ph6 — لغة الـ Gold البصرية (Visual Language)

### Intent
الـ Engineering/Providers تعطي إحساس "سبائك ذهبية على زجاج داكن". التنقل والفعل يصبح ذهبياً، الغلاف بنفسجي.

### Rule — المادية
| العنصر | الدرجة | ممنوع |
|---|---|---|
| حافة بطاقة نشطة | `1px solid rgba(251,191,36,.55)` + glow ناعم | border 2px gold |
| بطاقة خاملة | `1px solid rgba(196,164,255,.30)`, top edge `rgba(253,230,138,.20)` | border gold كامل |
| زجاج خلفية | `linear-gradient(158deg, rgba(32,21,56,.66), rgba(11,7,22,.76) 74%)` | solid gold fill |
| halo ذهبي | `radial-gradient(circle, rgba(251,191,36,.18), transparent 70%)` 400px max | متعدد halos |
| نص gold | `--bo-gold-soft #fde68a` فقط | `#fbbf24` على نص طويل |
| خط فاصل مضيء | `1px` ساطع | `box-shadow` على حافة عريضة |

### Code — بطاقة الحالة (status card) المعتمدة
```css
.statusCard {
  position: relative;
  display: grid;
  grid-template-rows: auto auto;
  gap: 4px;
  padding: 12px 14px;
  border: 1px solid rgba(196, 164, 255, .26);
  border-top-color: rgba(253, 230, 138, .20);
  border-radius: var(--r-card);
  background: var(--bo-glass);
  box-shadow: var(--bo-shadow-lift);
  backdrop-filter: var(--bo-blur);
  transition: border-color 200ms ease, box-shadow 220ms ease;
}
.statusCard[data-state='active'] {
  border-color: rgba(251, 191, 36, .55);
  box-shadow: var(--bo-shadow-lift), var(--bo-gold-glow);
}
.statusCard small {
  font: 600 9px var(--font-mono);
  letter-spacing: .16em;
  text-transform: uppercase;
  color: var(--bo-ink-3);
}
.statusCard strong {
  font-size: clamp(13px, 1.1vw, 16px);
  font-weight: 500;
  color: var(--bo-ink);
}
.statusCard[data-state='active'] strong { color: var(--bo-gold-soft); }
.statusCard p { margin: 0; font-size: 11px; color: var(--bo-ink-3); }
```

### Rule — بطاقة "لا يوجد runtime" (no-runtime empty state)
بدلاً من الفراغ الرمادي الحالي:
```css
.noRuntime {
  display: grid;
  place-content: center;
  gap: 12px;
  min-height: 240px;
  padding: 28px;
  text-align: center;
  border: 1px dashed rgba(251, 191, 36, .28);
  border-radius: var(--r-card);
  background:
    radial-gradient(ellipse 60% 40% at 50% 0%, rgba(251, 191, 36, .12), transparent 72%),
    radial-gradient(ellipse 80% 60% at 50% 100%, rgba(168, 85, 247, .10), transparent 72%),
    rgba(8, 5, 16, .55);
}
.noRuntime strong { font-size: 15px; font-weight: 500; color: var(--bo-ink); }
.noRuntime p { max-width: 46ch; color: var(--bo-ink-3); font-size: 12px; line-height: 1.6; }
.noRuntime .cta {
  min-height: 36px;
  padding: 8px 16px;
  border-radius: var(--r-pill);
  border: 1px solid rgba(251, 191, 36, .55);
  background: linear-gradient(120deg, #fbbf24, #f59e0b);
  color: #1c1206;
  font-weight: 600;
  box-shadow: 0 0 18px rgba(251, 191, 36, .35);
}
```

### Beyond
- **قطرة ذهبية متحركة** على حدود البطاقة النشطة فقط، `background-position` animation 3s، لكن تحت `prefers-reduced-motion` تتوقف.
- **حبة ضوء** (specular) صغيرة في الزاوية العليا اليمنى للبطاقة النشطة:
  ```css
  .statusCard[data-state='active']::before {
    content: '';
    position: absolute; inset: 0;
    border-radius: inherit;
    background: radial-gradient(circle at 100% 0%, rgba(253, 230, 138, .22), transparent 42%);
    pointer-events: none;
  }
  @media (prefers-reduced-motion: reduce) { .statusCard { transition: none; animation: none; } }
  ```
- **بطاقة حالة مكتفية**: مربع (dot) 6px ذهبي + pulse 1.8s فقط عند حالة `running`.

### Acceptance
- ≤ 3 عناصر `--signal-amber` في الشاشة الواحدة (باستخدام `qa/count-gold.mjs`).
- كل بطاقة `data-state` تعرض الحالة الفعلية من store — لا قيمة hardcode.
- لقطة before/after في `qa/visual-parity/<sha>/gold/`.

---

## Ph7 — Engineering كمرجع ذهبي (Reference Implementation)

### Intent
Engineering هي **أفضل ما وصلت له الـ UI**. لا نعيد تصميمها — نستخدمها كقالب ننسخ منه واضح للتطبيق على صفحات أخرى.

### Rule — ملخص ما تنجح فيه Engineering
1. **Masthead**: statusPill ذهبي + projectCard + runtimeClock margin-inline-start: auto.
2. **Pipeline**: 5 خطوات في شريط واحد، node 28px، active node ذهبي مشع (`box-shadow 0 0 18px rgba(251,191,36,.55)`).
3. **Grid**: 3 أعمدة `minmax(0,1fr) minmax(0,1.06fr) minmax(232px,.62fr)`.
4. **Panel tabs**: active tab `::after` gold line + glow.
5. **Composer**: داخل console كقطاع مستقل، ليس عائماً.
6. **ModSearch / long-lists**: داخل `overflow: auto` محدود، لا implement search مكرر.

### Code — Extract to shared primitives
```tsx
// src/components/build/shared/StatusCard.tsx
export function StatusCard({ label, value, hint, state = 'idle' }: StatusCardProps) {
  return (
    <article className={s.statusCard} data-state={state}>
      <small>{label}</small>
      <strong>{value}</strong>
      {hint && <p>{hint}</p>}
    </article>
  );
}
```

```tsx
// src/components/build/shared/PipelineStrip.tsx
export function PipelineStrip({ stages, activeId }: PipelineStripProps) {
  return (
    <ol className={s.pipeline}>
      {stages.map((stage, i) => (
        <li key={stage.id}
            data-state={stage.id === activeId ? 'active' : stage.done ? 'done' : 'idle'}>
          <span className={s.pipelineNode}><Icon name={stage.icon}/></span>
          <span className={s.pipelineText}>
            <strong>{stage.label}</strong>
            <small>{stage.hint}</small>
          </span>
          {i < stages.length - 1 && <i className={s.pipelineLink} aria-hidden/>}
        </li>
      ))}
    </ol>
  );
}
```

### Beyond
- **Engineering are already the reference**؛ لا تغيير بنيوي. الإضافة الوحيدة: **sticky pipeline** عند scroll ( البايت الثابت أعلى grid) بحجم أصغر (نodes 22px).
- **رابط سريع** داخل masthead: "Reuse in workspace" يفتح نفس المرحلة في بقية صفحات الـ shell للاتساق (اختياري).

### Acceptance
- لا تعديل في `EngineeringWorkspace.tsx` بنيوياً — فقط استخراج primitives مع الحفاظ على كل قيم/حالات.
- كل المكونات الأخرى تستخدم `StatusCard`، `PipelineStrip`، `Panel` المشتركة.

---

## Ph8 — Providers / Models / Router / Usage / Arena

### Intent
كل صفحة AI في الـ Build shell تبدو **شقيقة** لا غريبة. نفس masthead، نفس البطاقات، نفس الذهب للتفاعل.

### Rule — تحويل provider-hero (موجود بالفعل)
`provider-hero.module.css` يستخدم حالياً `--violet #a855f7`, `--line rgba(196,164,255,.22)`. أضف:
```css
.providerHero, .catalogPage {
  --gold: #fbbf24;
  --gold-soft: #fde68a;
  --gold-edge: rgba(251, 191, 36, .5);
}
/* حدّ البطاقة النشطة */
.providerCard[data-connected='true'] {
  border-color: var(--gold-edge);
  box-shadow: inset 0 0 0 1px rgba(251, 191, 36, .18), 0 0 22px rgba(251, 191, 36, .12);
}
.providerCard[data-connected='true'] .statusChip { color: var(--gold-soft); }
```

### Rule — Model picker across /build/ai/models
- نفس `<ModelPicker/>` المشترك من Ph5 داخل نفس الغلاف.
- FREE / PAID / UNAVAILABLE = حالة حقيقية فقط.
- نموذج بدون بيانات = "[unverified]" مسطّحة بدون سعر/مدة سياق.

### Code — حالة سياق نموذج
```tsx
<ModelCard model={m} state={
  m.pricing == null ? 'unverified' :
  m.available === false ? 'unavailable' :
  m.pricing.prompt === 0 ? 'free' : 'paid'
}>
  {m.contextWindow && <span>{Math.round(m.contextWindow/1000)}k ctx</span>}
  {m.pricing && <span>{formatPrice(m.pricing)}</span>}
</ModelCard>
```

### Beyond
- **Arena (side-by-side)**: استعمال `grid grid-cols-2` مع عمود فاصل رقيق الذهب عند ratify.
- **Usage**: رسم شريط أساسي فقط (لا chart lib)، `linear-gradient` من violet إلى gold لمعدل الاستخدام.
- **Router**: خريطة مسار ذهبية (SVG path صغير) من "prompt" إلى "model" مع비용 أقل كـ label.

### Acceptance
- كل صفحات AI تستخدم `StatusCard` مشترك (تحقق grep).
- لا بيانات مزيفة: أي حقل فارغ معروض كـ "—" أو "unverified".

---

## Ph9 — Market + Agents (بيانات + فنون + wiring)

### Intent
Market و Agents يجب أن يبدوا كمتجر ومنصة AI معتبرة، لا monograms.

### Rule — البيانات الحقيقية
- 7 categories، 6 featured (`portfolios websites ui-kits 3d motion knoux-first-party`)
- 18 templates
- 20 agents
- 8 workflows
**لا رقم من عندك**؛ إذا مصدر البيانات مختلف في PR #205، التزم بالـ registry الفعلي.

### Rule — 43 صورة مفقودة

| النوع | عدد | المسار | المقاس | التنسيق |
|---|---|---|---|---|
| Featured category cover | 5 | `public/images/market-agents/categories/<slug>.webp` | 800×600+ | webp ≤ 120KB |
| Template cover | 18 | `public/images/market-agents/templates/<registry-id>.webp` | 1200×900+ | webp ≤ 160KB |
| Agent portrait | 20 | `public/images/market-agents/agents/<registry-id>.webp` | 1024×1024 | webp ≤ 180KB |

### Code — wiring (المطلوب فعلاً في الكود)
```tsx
// MarketHomePage.tsx
import { categoryAsset } from '@/lib/market-agents/assets.generated';

{FEATURED_CATEGORIES.map(cat => (
  <Link key={cat.slug} href={`/build/market?category=${cat.slug}`} className={s.catTile}>
    {categoryAsset(cat.slug) ? (
      <Image src={categoryAsset(cat.slug)!.src} alt="" fill sizes="(max-width:768px) 50vw, 25vw" />
    ) : (
      <CategoryIcon name={cat.icon} />
    )}
    <span>{cat.label}</span>
  </Link>
))}
```
- Template + Agent cards **يستخدمان `templateAsset`/`agentAsset` مسبقاً** — تكفي إضافة الصور إلى manifest.
- regenerate: `npm run market:assets` (سكربت موجود، تحقق منه)؛ يحدّث `assets.generated.ts`.

### Rule — system visual للفنون
- **theme واحدة**: midnight charcoal `#0a0712`/`#140b24`، nebula بنفسجية، gold edge inlays.
- **silhouette أولاً**: التمييز بين البطاقات يكون بالشكل الظلي، لا بالكتابة.
- **لا نص أبداً** في الصورة، ولا شعارات، ولا fake UI، ولا collage.
- **أسلوب خام**: برونزية مصقولة، ضوء دراماتيكي من أعلى يمين.

### Code — التوليد الفعلي عبر NVIDIA NIM (المهارة المتاحة)
استخدم مهارة `knoux-nvidia-visual` (FLUX 3 / TRELLIS) بتِلري برومبت كما يلي:
```text
Prompt pattern (template):
"Premium KNOUX product cover, editorial night-workspace photography style.
Subject: {template.purpose_description}.
Deep midnight charcoal backdrop #0a0712 with a controlled violet nebula (#6d28d9) in the background.
Warm antique gold edge lighting along a brushed metal rim (#fbbf24) with restrained champagne highlights.
Translucent glass panel, soft dimensional top-right illumination, deliberate negative space on the left third.
Composition: 4:3, subject at right third, no text, no logos, no UI, no watermarks, no people.
Cinematic 50mm, shallow depth, subtle film grain, crisp silhouette."
```
للبورتريهات: نفس النمط مع `1:1, subject centered, abstract AI entity — geometry/lattice/sigil; never human face`.
Agent IDs ومحتوى template purpose يُستخرجان من registry فعلي، **لا اختلاق**.

### Beyond
- **Hover parallax صغير**: 4px shift على الصورة + `transform: scale(1.02)` 220ms، honor reduced-motion.
- **Consistent noise**: طبقة `noise.webp` واحدة 24px tile مشتركة بدلاً من noise في كل صورة (يوفر ~18 ملف) — مطبّقة CSS بشكل overlay.
- **Agent card identity**: حرف monogram احتياطي مصمم (Champagne outline + violet fill)، يبدو مقصوداً لا مؤقتاً.

### Acceptance
- 43/43 ملف موجود، كل SHA-256 مسجّل في `manifest.json`، مستخدمة فعلياً في الصفحات.
- `qa/check-market-artwork.mjs` يتأكد أن كل template/agent/category له ملف و width/height/bytes.
- لا `<Image>` يطلب ملفاً مفقوداً (no 404 في network).

---

## Ph10 — بقية الصفحات العامة

### Intent
الـ Store Public Pages (About, Work, Products, Solutions, Web, Creative, Growth, WordPress, Labs, Signal, Docs) يجب أن **تحافظ على هوية واحدة**، حتى لو لم يُلمس تصميمها في هذه الحملة.

### Rule — ما يجب أن يكون موحّداً في كل صفحة عامة
| الالتزام | كيفية التحقق |
|---|---|
| SiteHeader (global) ثابت | يظهر في كل الصفحات العامة، لا في `/build*` |
| Canonical URL + metadata | `generateMetadata` لكل route |
| h1 واحد | grep `<h1` = 1 لكل `page.tsx` |
| prefers-reduced-motion | animations تُعطّل |
| Images`next/image` مع `sizes` | لا `<img>` خام |
| Footer موجود على كل الصفحات العامة | `components/site/SiteFooter` |

### Code — فحص h1 آلي
```js
// qa/check-h1.mjs
import { readdir, readFile } from 'node:fs/promises';
const roots = ['src/app'];
let fails = 0;
for (const root of roots) {
  const files = await walk(root).then(f => f.filter(x => x.endsWith('page.tsx')));
  for (const f of files) {
    const text = await readFile(f, 'utf8');
    const h1 = [...text.matchAll(/<h1\b/g)].length;
    if (h1 !== 1) { console.log(`${f}: h1=${h1}`); fails++; }
  }
}
process.exit(fails ? 1 : 0);
```

### Rule — Public pages: لا مساس بالتصميم
لا تعيد تصميم About/Work/Products/… **في هذه الجولة**. فقط:
- تحقّق من h1 واحد.
- تحقّق من metadata موجودة (`title`, `description`, `openGraph`).
- أصلح أي 4xx أو أخطاء console غير متوقعة.
- أضف لقطات مرجعية إلى `qa/visual-parity/<sha>/public/`.

### Beyond
- **إعادة استخدام StatusCard مشتركة فقط عند وجود activestate واضح** — لا صنعها.
- **تمديد لغة Gold إلى CTAs الرئيسية** في الصفحات العامة بكميات قليلة (button primary واحد لكل صفحة). هذا **يحافظ على التماسك**، لكن لا يعيد تصميمها.
- **مؤشر "Build entry" ثابت** في SiteHeader: زر ذهبي صغير "Open Build OS →" على كل صفحة عامة — يُشير لـ `/build`.

### Acceptance
- `npm run audit:h1` exit 0.
- كل صفحة عامة تعرض `SiteHeader` + `SiteFooter`.
- كل الصفحات العامة تحمل 1 CTA ذهبي فقط للمسار الرائد (Build/Solutions حسب الصفحة).

---

## Ph11 — نظام الحركة

### Intent
حركة هادئة، مقصودة، لا SPA-showoff. تستخدم الذهب كإشارة.

### Rule — المدد والـ easing
```css
:root {
  --m-hover: 180ms ease;
  --m-enter: 220ms cubic-bezier(.16, .84, .34, 1);
  --m-exit: 160ms ease-in;
  --m-spring: cubic-bezier(.22, 1.18, .32, 1);   /* موجود بالفعل في build-signature */
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
  .animate-float, .gold-pulse, .boot-scan { display: none !important; }
}
```

### Code — boot one-shot (reduce-motion safe)
```tsx
useEffect(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { setBooted(true); return; }   // skip entirely
  // ...rest
}, []);
```

### Rule — ممنوع
- `animate` على `width/height` (استخدم `transform/opacity`).
- `filter: blur` متحرك.
- Ring pulse مستمر على أكثر من عنصر واحد في الشاشة.
- أي animation لا تنطفئ عند reduce.

### Beyond
- **Ease مخصص**: `--m-enter` (cubic-bezier(.16,.84,.34,1)) موجود بالفعل، يعني "يظهر بسرعة، يستقر بلطف".
- **Stagger خفيف** للبطاقات: `transition-delay: calc(var(--i) * 24ms)` بحد أقصى 4 بطاقات.
- **Focus ring ذهبي**: `outline: 2px solid rgba(251,191,36,.55); outline-offset: 2px;` — لا يزول عند mouse.

### Acceptance
- `qa/motion-audit.mjs` يفحص: عدد الـ animations النشطة في الصفحة ≤ 4، كل واحدة لها `prefers-reduced-motion` counterpart.

---

## Ph12 — الأداء (Performance budget)

### Intent
موقع فخم لكن سريع. الفخامة لا تُبرر 6MB من الصور.

### Rule — الميزانيات (per-route hard limits)
| الميّة | الحد الأقصى |
|---|---|
| JS initial (gzip) | ≤ 220KB |
| Route change JS | ≤ 80KB |
| Largest image (hero) | ≤ 200KB (webp/avif) |
| Number of images in viewport | ≤ 12 |
| LCP | ≤ 2.5s (4G, 1672×941) |
| CLS | ≤ 0.05 |
| INP | ≤ 200ms |
| WebGL contexts | ≤ 1 نشط |
| Animating layers | ≤ 4 |

### Code — image pipeline
```tsx
import Image from 'next/image';

<Image
  src={hero.src}
  alt=""
  width={1672} height={941}
  sizes="(max-width: 767px) 100vw, min(1200px, 60vw)"
  priority
  quality={82}
  placeholder="blur"
  blurDataURL={hero.blur}
/>
```
- `public/` يجب أن يحوي **webp/avif فقط** للصور البطلة، والحجم محسوب.
- `qa/check-assets.mjs` يفحص الحجم والامتداد.

### Code — WebGL lifecycle management
```tsx
// مرة واحدة فقط، مع dispose عند unmount
useEffect(() => {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
  // ...
  return () => { renderer.dispose(); };
}, []);
```
- أي `canvas` غير ظاهر (`display:none`) يجب أن يوقف `requestAnimationFrame` من `IntersectionObserver`.

### Beyond
- **Preload preflight**: `link rel=preload` للخطوط والـ LCP image فقط.
- **Code-split**: كل `/build/ai/*` route في chunk مستقل.
- **CSS split**: `build-os.css` (27KB) يمكن أن يُحمّل فقط عند `/build*` — عبر layout بدلاً من root.
- **Compress the noise tile** (24x24 webp) لا صور full.

### Acceptance
- `next build` يعطي أول 5 routes: First Load JS < 220KB gzip.
- Lighthouse mobile على production: Performance ≥ 90.

---

## Ph13 — الوصولية (A11y)

### Rule — الأساسيات (AA)
- Contrast: نص أساسي ≥ 4.5:1، نص كبير ≥ 3:1، UI/icons ≥ 3:1.
- `--dim #8a8c8f` على `--bg` = 4.77:1 ✅ (موثق في alread).
- Gold `#fbbf24` على `#08090a` = 10.2:1 ✅.
- Gold-soft `#fde68a` على `#08090a` = 14.9:1 ✅.
- Gold-deep `#f59e0b` على خلفية `#1c1206` (زر) — تحقق يدوياً.
- Focus ring: `2px solid rgba(251,191,36,.55)` offset 2px؛ لا يزول عند الماوس.
- كل form control له `<label>` مرتبط أو `aria-label`.
- كل زر أيقونة له `aria-label`.
- Errors تُعلَن عبر `aria-live="polite"`.
- Modals: focus trap + `Escape` + `aria-modal="true"`.
- Tab order منطقي (لا `tabindex` موجب).

### Code — focus ring
```css
:where(a, button, input, textarea, select, [tabindex]):focus-visible {
  outline: 2px solid rgba(251, 191, 36, .55);
  outline-offset: 2px;
  border-radius: 6px;
}
```

### Code — live region
```tsx
<div role="status" aria-live="polite" className="srOnly">
  {generating ? 'Generating…' : 'Ready'}
</div>
```

### Beyond
- **Skip links**: روابط "Skip to composer / Skip to preview" في أعلى `/build`.
- **prefers-contrast: more** → يزيل الـ glass transparency ويجعل الحدود أكبر.
- **forced-colors** → الحفاظ على square borders (no reliance on background-color).

### Acceptance
- axe-core: 0 critical/serious violations على `/build`، `/build/engineering`، `/build/providers`، `/` , `/products`.
- Keyboard-only sweep ينجح في كل تدفق رئيسي.

---

## Ph14 — RTL / L10n

### Rule
- Direction from route/component language state (لا global RTL switch — موثّق في TOKENS.md).
- كل الـ positioning يستخدم `inset-inline`, `border-inline-start`, `padding-inline`, `margin-inline`.
- Icons التي تشير لاتجاه (chevron) يُعكس عبر `[dir='rtl'] .chevron { transform: scaleX(-1); }`.
- Layout الـ grid بدون `left/right` ثابتة.
- Routes مع RTL: `growth`, `wordpress` (Arabic pages).

### Code
```css
.address { padding-inline: 10px; }
.statusCard[data-active] { border-inline-start: 2px solid var(--bo-gold); }
[dir='rtl'] .iconChevron { transform: scaleX(-1); }
```

### Acceptance
- كل صفحة عربية تحمل `dir="rtl"`، والـ grid متراصّ بدون overflow.
- Screenshot في `qa/visual-parity/<sha>/rtl/`.

---

## Ph15 — OAuth: إصلاح مسار العودة

### Intent
"سجّل الدخول من Build ⇒ ترجع لـ Build، بنفس الـ workspace." هذه ليست رفاهية، هي عقد.

### Rule — السبب الجذري (source-confirmed)
```
LoginForm.tsx (has next)  →  ProviderButtons.tsx (drops next)  →  oauthSignInAction (hardcodes next=/account)
→ callback/route.ts (validates correctly)  →  /account (outside Build shell)
```

### Code — الإصلاح
```tsx
// 1. src/components/auth/ProviderButtons.tsx — يمرر next فعلاً
export function ProviderButtons({ next }: { next?: string }) {
  return (
    <div className="providerRow">
      <form action={oauthSignInAction}>
        <input type="hidden" name="provider" value="google" />
        <input type="hidden" name="next" value={next ?? ''} />
        <button type="submit" aria-label="Continue with Google">…</button>
      </form>
      <form action={oauthSignInAction}>
        <input type="hidden" name="provider" value="github" />
        <input type="hidden" name="next" value={next ?? ''} />
        <button type="submit" aria-label="Continue with GitHub">…</button>
      </form>
    </div>
  );
}
```

```ts
// 2. src/lib/auth/actions.ts
'use server';
import { safeRedirect } from '@/lib/auth/redirect';

export async function oauthSignInAction(formData: FormData) {
  const provider = String(formData.get('provider') || '');
  const raw = String(formData.get('next') || '');
  const next = safeRedirect(raw, '/account');   // internal-only, matches allowlist
  // ...supabase OAuth call with `redirectTo = origin + /auth/callback?next=` + encodeURIComponent(next)
}
```

```ts
// 3. src/lib/auth/redirect.ts (shared)
import { NextRequest } from 'next/server';

export function safeRedirect(raw: string | null | undefined, fallback = '/account') {
  if (!raw) return fallback;
  try {
    // internal-only (starts with single '/', not '//' and no protocol)
    if (raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')) return raw;
  } catch {}
  return fallback;
}

export function resolveOrigin(req: NextRequest) {
  // respect VERCEL_URL + forwarded headers, fallback to request origin
  const envOrigin = process.env.NEXT_PUBLIC_SITE_ORIGIN;
  if (envOrigin) return envOrigin.replace(/\/$/, '');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? 'localhost:3000';
  const proto = req.headers.get('x-forwarded-proto') ?? 'https';
  return `${proto}://${host}`;
}
```

```ts
// 4. src/app/auth/callback/route.ts (لا تغيير — التحقق موجود صحيح)
const next = safeRedirect(req.nextUrl.searchParams.get('next'), '/account');
return NextResponse.redirect(new URL(next, req.url));
```

```tsx
// 5. src/components/auth/LoginForm.tsx — يمرر next
<ProviderButtons next={safeRedirect(searchParams.get('next'))} />
```

### Tests
```js
// tests/oauth-return-path.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeRedirect } from '../src/lib/auth/redirect.ts';

test('internal build path allowed', () => assert.equal(safeRedirect('/build/engineering'), '/build/engineering'));
test('open redirect blocked (//)', () => assert.equal(safeRedirect('//evil.com'), '/account'));
test('open redirect blocked (absolute)', () => assert.equal(safeRedirect('https://evil.com'), '/account'));
test('backslash blocked', () => assert.equal(safeRedirect('/\\evil.com'), '/account'));
test('fallback for empty', () => assert.equal(safeRedirect(''), '/account'));
```

### Beyond
- **حفظ state الـ Build**: عند تمرير `next`، ضمّن `?project=<id>&workspace=...` إن وُجد، بحيث يعود المستخدم لنفس النافذة.
- **Return-path banner**: إن لم يكن هناك `next`، لا redirect صامت — أخبر المستخدم "You are signed in" مع CTA للعودة إلى Build.

### Acceptance
- E2E: sign-in Google + GitHub من `/build` و `/build/engineering` → URL هو نفس `next` بعد العودة.
- Open redirect tests كلها pass.
- لا تغيير في سياسة `allowed redirect hosts` في Supabase.

---

## Ph16 — الإختبارات

### Rule — هيكل الاختبارات
| النوع | الأمر | Must-pass |
|---|---|---|
| Lint | `npm run lint` | exit 0, 0 errors |
| TypeCheck | `npm run typecheck` | exit 0 |
| Unit | `npm test` | 100% pass |
| Build | `npm run build` | exit 0، الأول 5 routes JS ≤ 220KB |
| CSS Integrity | `npm run audit:css-integrity` | PASS |
| Dead-Code | ضمن build/CI | PASS |
| E2E (Playwright) | `npm run e2e` أو `npx playwright test` | كل specs في main route matrix |
| Visual parity | `npm run audit:visual` (playwright screenshots diff) | ≥90/100 |

### Code — visual parity test skeleton
```ts
// e2e/visual-parity.spec.ts
import { test, expect } from '@playwright/test';
test.describe('Build entry visual parity', () => {
  const shots = [
    { name: 'desktop', vp: { width: 1672, height: 941 } },
    { name: 'tablet', vp: { width: 768, height: 1024 } },
    { name: 'mobile', vp: { width: 390, height: 844 } },
  ];
  for (const s of shots) {
    test(`build entry — ${s.name}`, async ({ page }) => {
      await page.setViewportSize(s.vp);
      await page.goto('/build');
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`build-entry-${s.name}.png`, { maxDiffPixelRatio: 0.02 });
    });
  }
});
```
**ملاحظة:** الفحص الأول يُولّد baselines عبر `--update-snapshots` مرة واحدة بعد إقرار المالك على التصميم. بعد ذلك يُصبح gate.

### Code — axe a11y gate
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const route of ['/build', '/build/engineering', '/build/providers', '/', '/products']) {
  test(`a11y ${route}`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter(v => ['critical','serious'].includes(v.impact!));
    expect(serious).toEqual([]);
  });
}
```

### Rule — كل PR يضيف
- اختبار واحد على الأقل للـ behavior الجديد.
- baseline visual screenshot (عند تعديل visual).
- ledger entry.

### Acceptance
- CI required checks كلها green.
- Local sweep (lint, typecheck, test, build, css-integrity) exit 0.

---

## Ph17 — CI، Vercel، الإنتاج

### Rule — branch policy
- كل تغيير → PR من `<type>/<slug>` إلى `origin/main`.
- PR مع مالك approval واحد على الأقل.
- merge: squash فقط (لا merge commits — التاريخ خطي).
- بعد merge، أي فرع قديم → deleted بعد 7 أيام.

### Rule — Vercel verification (verified SHA, target=production)
```powershell
# 1. اقرأ الهوية من الـ binding المحلي
$proj = Get-Content .vercel/project.json | ConvertFrom-Json
$proj.projectId, $proj.orgId
# 2. بعد merge، تحقق من deployment
vercel ls knoux-store --prod
vercel inspect <deployment-url>
# 3. تحقق أن source SHA = merge SHA
vercel inspect <deployment-url> --json | ConvertFrom-Json | Select -Expand source
```

### Code — production smoke test
```js
// qa/production-smoke.mjs
const ROUTES = ['/', '/build', '/build/engineering', '/build/providers',
                '/build/ai/models', '/products', '/about', '/work', '/login', '/register'];
const BASE = process.argv.includes('--base')
  ? process.argv[process.argv.indexOf('--base') + 1]
  : 'https://knoux-store.vercel.app';
let fails = 0;
for (const r of ROUTES) {
  const res = await fetch(`${BASE}${r}`, { redirect: 'manual' });
  const status = res.status;
  const ok = status === 200 || (status >= 300 && status < 400);
  if (!ok) { console.log(`FAIL ${r}: ${status}`); fails++; }
  else console.log(`OK   ${r}: ${status}`);
}
console.log(`\n${fails === 0 ? 'PASS' : 'FAIL'} — ${fails} failures`);
process.exit(fails ? 1 : 0);
```

### Rule — pre-release gate
1. Local: lint + typecheck + test + build + css-integrity → exit 0.
2. Browser: Playwright على desktop + tablet + mobile → pass.
3. GitHub CI: كل required checks green.
4. Vercel: `target=production`, `sourceCommitSHA` = merge SHA, aliases محدّثة.
5. Smoke: production routes كلها 200/redirect.
6. Ledger entry مكتمل.

### Rule — rollback
- إن فشل smoke على production: `vercel rollback <previous-deployment-url>` (Vercel يدعمها). **لا** `git revert` على main قبل التحقق الحقيقي من سبب الفشل.
- لا force push أبداً على main.

### Beyond
- **CI notification**: زر/slack webhook على PR failure + deployment failure.
- **Synthetic uptime**: endpoint `/api/health` صغير يعيد commit SHA النشط.

### Acceptance
- الإنتاج SHA مطابق لـ merge SHA (verified via `qa/verify-prod-sha.mjs`).
- كل routes في smoke test تعيد 200 أو redirect صحيح.
- لا console errors في production (سحب عبر `vercel logs --prod`).

---

## Ph18 — Definition of Done

### Policy / Governance
- [ ] `BASE_AUDIT_REPORT_20261213.md` Ph1 مكتمل — لا dirty tree، لا divergence.
- [ ] Ledger run جديد يحوي كل التغييرات والـ SHA والأدلة.

### OAuth
- [ ] Google + GitHub من `/build` يعودان لـ `/build`.
- [ ] Google + GitHub من `/build/engineering` يعودان لـ `/build/engineering`.
- [ ] open-redirect blocked (اختبارات).
- [ ] build state (`project/workspace`) محفوظ عبر return.

### Build entry
- [ ] `/build` = workspace مباشرة (preview + composer في الشاشة).
- [ ] boot يظهر مرة واحدة per session (sessionStorage).
- [ ] sidebar: "Build" renamed to "Pipeline"، الرابط `/build/pipeline` فعّال.
- [ ] "New build" prominent CTA في sidebar + workspace.

### Visual language
- [ ] Gold `--signal-amber` في ≤3 عناصر per screen.
- [ ] Status cards (4–6) بحالات حقيقية.
- [ ] no-runtime: empty state ذهبي مصقول، ليس فراغ.
- [ ] 3-zone layout desktop: Preview | Workbench | Context.
- [ ] mobile: composer مباشرة، لا خلف tab.
- [ ] ≥90/100 visual parity على 9 viewports.

### Composer / Model picker
- [ ] Build + Preview = نفس `<Composer/>`.
- [ ] popover anchored، لا layout shift (0px delta in body scrollHeight).
- [ ] in-flight snapshot: تغيير الموديل لا يغيّر الطلب الحالي.
- [ ] بيانات حقيقية فقط (لا fake prices/context).

### Market + Agents
- [ ] 43 صورة موجودة، manifest محدّث، `.generated.ts` محدّث.
- [ ] categoryAsset/templateAsset/agentAsset كلها مستخدمة فعلياً.
- [ ] لا 404 على الصور في network.
- [ ] PR #205 merged بعد CI green.

### Quality gates
- [ ] lint/typecheck/test/build/css-integrity exit 0.
- [ ] axe-core: 0 critical/serious على 5 routes رئيسية.
- [ ] Playwright 3 viewports × 5 routes pass.

### Production
- [ ] Vercel deployment target=production، SHA = merge SHA.
- [ ] aliases محدّثة إلى deployment الجديد.
- [ ] `/` , `/build`, `/build/engineering`, `/build/providers`, `/products` 200 في production.
- [ ] لا console errors على production /build.

### Documentation
- [ ] Ledger entry آخر run.
- [ ] `docs/visual-parity/DECISIONS.md` محدّث بأي تغيير token.
- [ ] `docs/ops/KNOUX_MASTER_VISUAL_DIRECTIVE_20261213.md` مُستَشهَد في PR description.

---

## ملحق A — الكود الحالي في Engineering (المرجع الفعلي)

هذه المقتطفات مأخوذة من `engineering-workspace.module.css` (HEAD `3db6a33`) — استخدمها حرفياً كسابقة.

```css
/* Masthead */
.masthead {
  display: flex;
  align-items: center;
  gap: clamp(8px, 1vw, 14px);
  flex-wrap: wrap;
}
.statusPill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 6px 14px;
  border: 1px solid rgba(251, 191, 36, .5);
  border-radius: 999px;
  background: rgba(64, 42, 6, .45);
  color: #fde68a;
  font: 600 10px var(--font-mono);
  letter-spacing: .14em;
}
.statusPill i {
  width: 6px; height: 6px; border-radius: 50%;
  background: #fbbf24; box-shadow: 0 0 10px rgba(251, 191, 36, .8);
}

/* Pipeline active node */
.pipeline li[data-state="active"] .pipelineNode {
  border-color: #fbbf24;
  color: #1c1206;
  background: radial-gradient(circle at 35% 30%, #fde68a, #f59e0b);
  box-shadow: 0 0 18px rgba(251, 191, 36, .55);
}

/* Panel active tab */
.panelTabs a[aria-selected="true"] {
  background: rgba(64, 42, 6, .35);
  color: #fde68a;
}
.panelTabs a[aria-selected="true"]::after {
  content: ""; position: absolute;
  inset-inline: 8px; bottom: 0; height: 2px;
  background: linear-gradient(90deg, #fbbf24, #f59e0b);
  box-shadow: 0 0 12px rgba(251, 191, 36, .7);
}

/* No-runtime canvas */
.noRuntime {
  display: grid; align-content: center; justify-items: center;
  gap: 10px; min-height: 220px; padding: 24px;
  text-align: center;
  border: 1px dashed rgba(251, 191, 36, .3);
  border-radius: 14px;
  background:
    radial-gradient(ellipse 60% 50% at 50% 0%, rgba(251, 191, 36, .12), transparent 70%),
    repeating-linear-gradient(0deg, rgba(196, 164, 255, .05) 0 1px, transparent 1px 28px),
    repeating-linear-gradient(90deg, rgba(196, 164, 255, .05) 0 1px, transparent 1px 28px),
    rgba(8, 5, 16, .6);
}
```

### الكود الحالي في `BuildEntry` (نقطة العطل)
```tsx
// BuildEntry.tsx — مبني على clicked enter
export function BuildEntry() {
  // ...state, no forced mount of DevWorkspaceHome
  return <HeroBuild onEnter={...} />;
}
```
**ملاحظة حرجة:** لا تعدل هذا بدون فحص استيراداته. التحقق: `grep -r "BuildEntry" src/` يجب أن يعطي `page.tsx` فقط.

---

## ملحق B — أمثلة كود "إبداع فوق المرجع" (خلاصة)

### 1. حافة ذهبية قابلة للتنفس (non-animated fail-safe)
```css
.card[data-active] {
  border-color: rgba(251,191,36,.55);
  background-image:
    linear-gradient(90deg, rgba(251,191,36,.14), transparent 40%);
  background-size: 200% 100%;
  background-position: 0 0;
  transition: background-position 400ms ease;
}
.card[data-active]:hover { background-position: 30% 0; }
```

### 2. مؤشر النبضة الذهبية (run only on state change)
```css
@keyframes kn-pulse { 0%,100%{opacity:.35} 50%{opacity:1} }
.statusDot[data-live] { animation: kn-pulse 1.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .statusDot[data-live] { animation: none; opacity: .8; } }
```

### 3. Glass مع حافة معدن مصقول (hairline via ::before)
```css
.panel { position: relative; background: var(--bo-glass); backdrop-filter: var(--bo-blur); border-radius: 16px; }
.panel::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  padding: 1px;
  background: linear-gradient(160deg, rgba(253,230,138,.28), rgba(168,85,247,.10) 42%, rgba(255,255,255,0) 74%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
```

### 4. Focus ring ذهبي ناعم
```css
:where(button, a, input, textarea, select):focus-visible {
  outline: 2px solid rgba(251, 191, 36, .55);
  outline-offset: 2px;
  border-radius: 6px;
}
```

### 5. Node glow of active pipeline (لقطة لـ 1.8s فقط)
```css
@keyframes kn-scan { from { box-shadow: 0 0 0 rgba(251,191,36,0); } 50% { box-shadow: 0 0 22px 4px rgba(251,191,36,.55); } to { box-shadow: 0 0 0 rgba(251,191,36,0); } }
.pipelineNode--entering { animation: kn-scan 1.8s ease-out 1; }
```

### 6. Type scale — clamp تجريبي
```css
:root {
  --t-kicker: clamp(9px, .62vw, 11px);
  --t-h1: clamp(24px, 2.3vw, 34px);
  --t-h2: clamp(18px, 1.6vw, 24px);
  --t-lede: clamp(12px, .9vw, 14px);
  --t-body: 12px;
  --t-small: 11px;
  --t-mono: 10px;
  --t-nano: 9px;
}
```

---

## ملحق C — خريطة الأدلة والمراجع

| المرجع | المسار | الغرض |
|---|---|---|
| Visual master map | `references/KNOuX_VISUAL_REFERENCE_MASTER_MAP.md` | Authority/allowlist |
| Approved store 2026-11-23 | `references/approved/store-20261123/` (13 صور, manifest.json) | المرجع العام |
| Engineering owner reference | `refwork/engineering-stage/engineering-workspace-owner-reference.png` | المرجع الأساسي لـ workspace |
| Providers gold reference | `refwork/providers-stage/after-1672x941.png` | لغة الـ gold |
| Build experience baseline | `refwork/build-experience-audit-20261212/current/` | قبل/بعد |
| Market + Agents shots | `refwork/market-agents-shots/` | 10 لقطات |
| Build OS architecture | `references/build/KNOuX_BUILD_OS_ARCHITECTURE.md` | معمارية الـ Build |
| Build capability matrix | `references/build/KNOUX_BUILD_OS_CAPABILITY_MATRIX.md` | حدود القدرات الحقيقية |
| Build verification | `references/build/KNOUX_BUILD_OS_VERIFICATION.md` | كيف يعرّف "PASS" |
| Integration contracts | `docs/BUILD_INTEGRATION_CONTRACTS.md` | عقود الوظائف |
| Forensic audit | `docs/visual-parity/KNOUX_BUILD_WORKSPACE_FORENSIC_AUDIT_20261212.md` | السبب الجذري والتصميم |
| Visual generation brief | `docs/visual-parity/KNOUX_BUILD_WORKSPACE_VISUAL_GENERATION_BRIEF_20261212.md` | توليد الفنون |
| Tokens | `docs/visual-parity/TOKENS.md` | قائمة الألوان المعتمدة |
| Defects ledger | `docs/visual-parity/DEFECTS.md` | ما تم وما لم يتم قياسه |
| Audit report | `BASE_AUDIT_REPORT_20261213.md` | ملخص الواقع، خريطة المساهمات |

---

## ملحق D — أوامر الجاهزية السريعة

```powershell
# 1. نظرة الحالة
cd "K:\Knoux Projects\KNOuX Store\Base"
git fetch origin
git rev-parse HEAD; git rev-parse origin/main; git status --porcelain

# 2. بوابات كاملة (exit codes)
npm run lint; echo "LINT=$LASTEXITCODE"
npm run typecheck; echo "TYPES=$LASTEXITCODE"
npm test; echo "TEST=$LASTEXITCODE"
npm run build; echo "BUILD=$LASTEXITCODE"
npm run audit:css-integrity; echo "CSS=$LASTEXITCODE"

# 3. فحوص خاصة
node qa/check-h1.mjs
node qa/check-tokens.mjs
node qa/check-market-artwork.mjs
node qa/count-gold.mjs

# 4. Playwright على 5 routes
npx playwright test e2e/visual-parity.spec.ts e2e/oauth-return-path.spec.ts

# 5. Smoke على production
node qa/production-smoke.mjs --base https://knoux-store.vercel.app
```

---

## ملحق E — قواعد النسخ الاحتياطي

- لا تشغّل أي أمر من قائمة "destructive" في `BASE_AUDIT_REPORT` Ph1.
- كل dirty worktree → commit + push قبل نظرة أخرى.
- كل bundle خارج الريبو (D:/preserve/) قبل أي عملية كبيرة.

---

**END OF DIRECTIVE**

*Every commit must cite the phase and section it implements and confirm that section's Acceptance criteria are met. Any deviation requires a written owner decision.*


# OWNER VISUAL ADDENDUM — GLOBAL RULES FOR EVERY SCREEN (2026-12-13)

**Priority:** Mandatory owner decision for all current and future KNOUX Store screens and agents. Apply this addendum together with the existing Ph1 preservation contract, Ph2 design tokens, Ph3 shell rules, performance limits and accessibility requirements. Where older generic visual wording conflicts with the explicit requirements below, follow this addendum without changing the approved token palette or architecture.

## A. Persistent sidebar and safe content bounds
- Every complete screen capture, before/after comparison and visual QA artifact must show the existing shared Build sidebar. On desktop it must be fully visible, with its real brand block and navigation context. Do not hide, crop, replace, duplicate or cover it.
- At responsive widths, preserve the existing responsive navigation behavior and keep a visible navigation affordance (compact rail or an open drawer in the evidence). Do not remove the sidebar from the application.
- Reserve the actual sidebar width before laying out screen content. Main content must never sit underneath it, overlap it, or extend beyond the viewport's left/right safe bounds.
- Screen-specific pages must consume the shared shell. Never create a new page-specific navigation rail.

## B. Breathing room and panel separation
- Independent cards/panels must have unmistakable negative space. Desktop target: at least 16px between major panels; 12–16px between stacked sections in dense columns; 18–24px inner padding for substantial panels. Use the repository's established spacing tokens and responsive adjustments.
- Dense right-side content (registries, filters, inspector/status cards, project information) must be laid out with explicit grid/flex gaps, stable column sizing, min-width: 0, non-overlapping controls and clear section headings.
- Never allow borders, shadows, labels or controls from adjacent cards to collide. Never compress typography as a substitute for layout correction.

## C. Preserve the cosmic background — remove the page-sized box
- Keep the existing cosmic/nebula canvas visible around the content and through the intentional negative spaces between panels.
- The page-level shell/canvas must not be wrapped in one large opaque/glass card. Do not add a giant enclosing panel, full-screen opaque rectangle or solid overlay that hides the existing background.
- Apply glass/surface fills only to the individual panels that need them. The outer page background remains the existing section background.

## D. Reference images are not global backgrounds
- Do not use a full reference screenshot as a CSS background or mount it as one opaque page-sized image.
- Reproduce only the required foreground elements and composition from the reference (cards, panels, controls, artwork, glows, devices, light trails) over the existing section canvas.
- If a local component in the reference has its own background treatment, reproduce it inside that component's bounded region only. Never replace the existing global/section background with the reference's screenshot background.

## E. Visible violet/gold atmosphere around edges
- Add a clearly perceptible, cinematic edge treatment around the page-content boundary and selected key panels: violet nebula/smoke, warm gold/amber flame-like glow, restrained embers or light trails.
- It must be visible at 100% screenshot scale, but must remain behind the content and must not reduce text/control contrast. Use the already-approved --violet, --violet-soft, --signal-amber tokens and opacity derivatives; do not invent a competing global palette.
- Prefer contained static radial/linear gradients, pseudo-elements and clipped edge layers. Avoid expensive WebGL, continuously animated filters, heavy blur stacks or uncontrolled particles. Follow the existing reduced-motion rule.

## F. Visual acceptance checklist (mandatory)
- [ ] Full existing sidebar is visible in every desktop screen screenshot.
- [ ] Main content respects the sidebar and viewport safe bounds; no left/right clipping or overlap.
- [ ] Major cards/panels have visible breathing room and do not collide.
- [ ] Existing cosmic section background remains visible; no giant opaque page wrapper.
- [ ] The reference's foreground composition is integrated without replacing the global background.
- [ ] Violet and gold edge atmosphere is visibly present and does not obscure content.
- [ ] Reference-only sample facts have not been copied into production UI.
- [ ] Full-viewport and responsive screenshots demonstrate the above at actual runtime.

Every screen-specific prompt must include this checklist and the exact source reference filename. A screenshot that hides the sidebar, masks the cosmic canvas, crowds panels or omits the edge atmosphere is not an acceptable visual deliverable.

---
