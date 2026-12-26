# 00 — Baseline Evidence (Pre-Change) — KNOuX Store Splash V3 Task

- **Timestamp:** 2026-12-22 (local +04:00), captured before any source edit.
- **Canonical checkout:** `K:\Knoux Projects\KNOuX Store\Base`
- **Branch / HEAD:** `main` @ `1026d4f5e236e42906c9dd29c4b77dc5f235d75b` (`origin/main` = `0320b3f80012da15f95cb3b541ab5c215c8d0c04`, local ahead 73 / behind 3 — untouched)
- **Worktrees:** only `K:/Knoux Projects/KNOuX Store/Base 1026d4f5 [main]`. No stashes.
- **Nested old copy:** `Base\knoux-store` (ignored via `.gitignore` `/knoux-store/`) — read-only, no commands run inside it.
- **Pre-existing dirty state (preserved, not modified by this task):**
  - `M next-env.d.ts`, `M tsconfig.json` (`.next-dev/dev/types` + other `.next-*` type globs were already present / touched by `next dev` before this run).
  - Untracked work preserved as-is, including `e2e/splash-*.ts`, `qa/visual-parity/*`, `src/components/build/r3/LumenRing.tsx`, `src/components/identity/KnouxSplash.pace.ts`, `src/components/identity/KnouxSplash.ready.ts`, `src/components/cosmic/*`, `.workbuddy-ai/`.

## 1. Preview / dev server

Command (real, exit status checked via listener + HTTP):

```powershell
Set-Location 'K:\Knoux Projects\KNOuX Store\Base'
$env:NEXT_DIST_DIR = '.next-dev'
$env:NEXT_TELEMETRY_DISABLED = '1'
npm run dev -- --port 3342
```

- Log: `reverify/splash/_logs/dev-3342.log` — `▲ Next.js 16.5.0 (Turbopack)`, `- Local: http://localhost:3342`, `✓ Ready in 1520ms`.
- Port check `Get-NetTCPConnection -LocalPort 3342 -State Listen`:
  - `:: : 3342` → **PID 14080** `node.exe` — `"C:\Program Files\nodejs\node.exe" "K:\Knoux Projects\KNOuX Store\Base\node_modules\next\dist\server\lib\start-server.js"` (our dev server, started from `Base`, 18:57:54 local).
- Ports 3337 / 3338: **no listeners** at preflight (other project's ports, not used).
- `GET http://127.0.0.1:3342/` → `200`, len 96712.

## 2. Captured evidence

Capture script: `reverify/splash/_capture-baseline.mjs` (Playwright Chromium headless, viewport 1672×941, `reducedMotion: no-preference`, fresh storage per context). Exit code `0`.
Raw data: `reverify/splash/baseline/baseline.json`.

| File | What it shows |
|---|---|
| `reverify/splash/baseline/01-old-splash.png` | Old first-paint splash: Sentinel mascot + gold/violet `KNOUX` wordmark, `KNOuX STORE`, `الحارس · SENTINEL`, `استجابة — دائماً معك`, `ALWAYS WITH YOU`, charge bar, corners, `ESC TO ENTER`, `KNOUx / ARRIVAL`. No gate / no owner logo / no skip logic. |
| `reverify/splash/baseline/02-home.png` | Home after old splash: shared header, Sentinel hero + `K استيقظ` tile, cosmic canvas, bottom `EXPERIENCE` rail. Title `Digital Headquarters — KNOuX`. |
| `reverify/splash/baseline/03-build.png` | `/build`: Build Studio shell with shared sidebar visible, Project Hub loaded (`knoux-digital-headquarters`, `LOCAL`, `main`, `RUNNING`). Title `Welcome to KNOUX STORE — KNOuX`. |

### Old splash behavior observed

- Inline arm script in `src/app/layout.tsx` sets `html[data-site-splash="armed"]` before paint for fresh non-`/build` visits (not reduced-motion, no `knoux-site-splash` session flag).
- First-paint overlay (captured in isolated context with CDP script-execution paused while armed):
  - `data-site-splash = "armed"`, computed `display: grid`, `opacity: 1`, `sessionFlag = null`.
  - Text: `KاستجابةKNOUXKNOuX STOREالحارس · SENTINELاستجابة — دائماً معكALWAYS WITH YOUKNOUx / ARRIVALESC TO ENTER`.
  - Visible ~982 ms after `commit` navigation; shot at ~1952 ms (CDP capture 1044 ms).
- Normal fresh visit (context B):
  - Arm flag cleared at ~1698 ms after `domcontentloaded` (dev React StrictMode cleanup clears it on hydration; old `KnouxSplash.tsx` then keeps `done=false` DOM node with `display:none`).
  - After exit: `data-site-splash = null`, `sessionStorage["knoux-site-splash"] = "seen"`, `[data-splash]` still in DOM with `display: none`, home `scrollHeight = 10109`.
  - Home body renders normally (header, hero, sections). `/build` never arms the site splash (`data-site-splash = null`, `[data-splash]` `display:none`).

### Console / errors (context B: `/` then `/build`)

- Console messages: 9 total, **0 errors**:
  - `info`: React DevTools download hint (×2)
  - `log`: `[HMR] connected` (×2)
  - `warning`: `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.`
  - `warning`: `[.WebGL-…]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels` (×4, last says it will not repeat)
- `pageErrors`: 0.
- `requestfailed`: 2 (`net::ERR_ABORTED` for `/api/build/ai/models` and `/api/build/ai/providers` while `/build` was still compiling; server log later shows both returned `200`).
- Splash-context console: only React DevTools hint + HMR connected; no errors.

## 3. Dev log excerpt (real)

```
> knoux-digital-headquarters@0.1.0 dev
> next dev --port 3342

▲ Next.js 16.5.0 (Turbopack)
- Local:         http://localhost:3342
- Network:       http://192.168.137.1:3342
- Environments: .env.local
✓ Ready in 1520ms
✓ Running next.config.mjs took 204ms
- Experiments (use with caution):
  ⨯ serverSourceMaps
  ⨯ turbopackSourceMaps
```

Server log tail also shows `/build` APIs (`/api/build/project`, `/environment`, `/integrations`, `/git`, `/ai/providers`, `/ai/models`) returning `200`.

## 4. Status

- **Baseline captured — PASS (evidence above).**
- No source file edited before this file was written. Next: read `02_AGENT_PROMPT.md` §0.0.0 + §0.0 and `05_SPLASH_V3` docs, then implement Task Zero.
