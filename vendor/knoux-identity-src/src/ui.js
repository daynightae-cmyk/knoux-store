/* All DOM lives in one shadow root: host CSS cannot reach in, ours cannot leak out. */
import css from '../styles/knoux-identity.css';
import inter from '../assets/fonts/inter-latin-800-normal.woff2';
import plex from '../assets/fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2';

export const FONTS = {
  latin: "'kx-inter', system-ui, sans-serif",
  arabic: "'kx-plex', 'IBM Plex Sans Arabic', system-ui, sans-serif",
};
let fontUsers = 0, faces = null;
export async function loadFonts() {
  if (!window.FontFace || !document.fonts) return () => {};
  if (!faces) {
    faces = [new FontFace('kx-inter', `url(${inter})`, { weight: '800' }), new FontFace('kx-plex', `url(${plex})`, { weight: '500' })];
    faces.forEach((f) => document.fonts.add(f));
  }
  fontUsers++;
  await Promise.race([Promise.all(faces.map((f) => f.load().catch(() => null))), new Promise((r) => setTimeout(r, 1500))]);
  let released = false;
  return () => { if (released) return; released = true; if (--fontUsers <= 0 && faces) { faces.forEach((f) => document.fonts.delete(f)); faces = null; fontUsers = 0; } };
}

/* Official KNOuX mark geometry, copied verbatim from src/lib/knouxMark.ts
   (MARK_PATHS / MARK_VIEW_BOX, viewBox 0 0 312 532). The four paths are the
   canonical symbol; never redraw or regenerate them by hand. */
const MARK_VIEWBOX = '0 0 312 532';
const MARK_PATHS = [
  'M 5 39 L 1 53 L 1 73 L 4 85 L 10 97 L 17 106 L 73 157 L 124 106 L 135 99 L 149 94 L 171 93 L 186 97 L 198 103 L 212 116 L 105 17 L 96 10 L 86 5 L 71 1 L 55 1 L 37 6 L 24 14 L 14 24 Z',
  'M 200 104 L 199 105 L 187 98 L 172 94 L 154 94 L 139 98 L 125 106 L 20 211 L 9 228 L 5 242 L 4 254 L 5 264 L 9 277 L 17 291 L 28 302 L 41 310 L 59 315 L 80 314 L 100 306 L 108 300 L 210 198 L 218 187 L 222 178 L 225 167 L 226 152 L 224 140 L 217 123 L 213 119 L 213 117 L 200 106 Z',
  'M 242 210 L 241 211 L 233 213 L 229 216 L 224 218 L 219 223 L 218 223 L 210 232 L 209 235 L 207 237 L 204 243 L 203 249 L 201 253 L 201 262 L 200 263 L 200 265 L 201 266 L 201 275 L 202 276 L 204 284 L 209 294 L 212 297 L 212 298 L 225 310 L 230 312 L 234 315 L 237 315 L 244 318 L 251 318 L 252 319 L 267 318 L 274 315 L 277 315 L 279 313 L 286 310 L 289 307 L 290 307 L 302 294 L 307 284 L 307 282 L 309 278 L 309 275 L 310 274 L 310 265 L 311 264 L 310 262 L 310 254 L 309 253 L 309 250 L 307 246 L 307 243 L 305 239 L 303 237 L 301 232 L 296 227 L 296 226 L 287 218 L 280 215 L 278 213 L 276 213 L 269 210 L 265 210 L 264 209 L 247 209 L 246 210 Z',
  'M 204 325 L 186 314 L 169 310 L 150 311 L 130 319 L 123 324 L 19 428 L 9 444 L 5 458 L 4 470 L 5 480 L 9 493 L 18 508 L 28 518 L 39 525 L 60 531 L 80 530 L 100 522 L 109 515 L 209 415 L 216 406 L 223 391 L 225 382 L 225 363 L 219 344 L 211 332 Z',
];
const MARK_SVG = `<svg class="kx-mark-svg" viewBox="${MARK_VIEWBOX}" role="img" aria-label="KNOuX" focusable="false"><defs><linearGradient id="kx-mark-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ceb3fa"/><stop offset=".55" stop-color="#8a5cf3"/><stop offset="1" stop-color="#e5a63b"/></linearGradient></defs>${MARK_PATHS.map((d) => `<path d="${d}" fill="url(#kx-mark-grad)"/>`).join('')}</svg>`;

const HTML = `
<div class="kx-root" dir="rtl" lang="ar">
  <div class="kx-stage" tabindex="-1">
    <div class="kx-backstop"></div>
    <div class="kx-canvas-slot"></div>
    <div class="kx-rain" aria-hidden="true"></div>
    <div class="kx-grain" aria-hidden="true"></div>
    <div class="kx-vig" aria-hidden="true"></div>
    <div class="kx-bar kx-bar-top" aria-hidden="true"></div>
    <div class="kx-bar kx-bar-bottom" aria-hidden="true"></div>
    <h2 class="kx-name" aria-label="KNOuX" dir="ltr"></h2>
    <p class="kx-tag"></p>
    <p class="kx-whisper" aria-live="polite"></p>
    <div class="kx-gate">
      <div class="kx-mark">${MARK_SVG}</div>
      <p class="kx-hint" id="kx-hint"></p>
      <div class="kx-row">
        <button type="button" class="kx-btn kx-primary kx-enter"></button>
        <button type="button" class="kx-btn kx-quiet"></button>
      </div>
      <p class="kx-note"></p>
    </div>
    <div class="kx-controls">
      <button type="button" class="kx-btn kx-mute" aria-pressed="false"></button>
      <button type="button" class="kx-btn kx-pause" aria-pressed="false"></button>
      <button type="button" class="kx-btn kx-skip"></button>
    </div>
    <p class="kx-status" role="status"></p>
  </div>
</div>`;

export const TEXT = {
  dialog: 'مقدمة KNOuX', tag: 'كل برقة… أقرب', hint: 'اضغط K — فيه صوت ومفاجآت', hintStill: 'وضع الحركة الهادئة',
  enter: 'ابدأ الفيلم', enterStill: 'دخول', quiet: 'دخول هادئ', note: 'يحتوي على ومضات ضوئية ومشهد مفاجئ · الدخول الهادئ يخففها',
  skip: 'تخطي', mute: 'كتم الصوت', unmute: 'تشغيل الصوت', pause: 'إيقاف مؤقت', resume: 'استئناف',
};

export function createUI(container, { zIndex, homeZIndex, text }) {
  const T = { ...TEXT, ...text };
  const host = document.createElement('div');
  host.className = 'kx-host';
  const shadow = host.attachShadow({ mode: 'open' });
  let sheet = null;
  if (shadow.adoptedStyleSheets !== undefined && window.CSSStyleSheet && CSSStyleSheet.prototype.replaceSync) {
    sheet = new CSSStyleSheet(); sheet.replaceSync(css); shadow.adoptedStyleSheets = [sheet];
  }
  shadow.innerHTML = HTML;                        /* static template only: no host data is interpolated */
  if (!sheet) { const st = document.createElement('style'); st.textContent = css; shadow.prepend(st); }
  const q = (c) => shadow.querySelector('.kx-' + c);
  const el = { host, shadow, root: q('root'), stage: q('stage'), slot: q('canvas-slot'), rain: q('rain'), grain: q('grain'), vig: q('vig'),
    barTop: q('bar-top'), barBottom: q('bar-bottom'), name: q('name'), tag: q('tag'), whisper: q('whisper'), gate: q('gate'), hint: q('hint'), note: q('note'),
    enter: q('enter'), quiet: q('quiet'), controls: q('controls'), mute: q('mute'), pause: q('pause'), skip: q('skip'), status: q('status'), backstop: q('backstop') };
  el.root.style.setProperty('--kx-z', zIndex); el.root.style.setProperty('--kx-z-home', homeZIndex);
  [...'KNOuX.'].forEach((c) => { const s = document.createElement('span'); s.textContent = c; el.name.append(s); });
  el.tag.textContent = T.tag; el.note.textContent = T.note; el.quiet.textContent = T.quiet; el.skip.textContent = T.skip;
  el.mute.textContent = T.mute; el.pause.textContent = T.pause;
  container.appendChild(host);

  /* sample the laid-out wordmark so the particles land exactly on it */
  function wordmarkTargets(fontSize) {
    const spans = [...el.name.children], base = el.stage.getBoundingClientRect(), out = [];
    const c = document.createElement('canvas'); c.width = c.height = Math.ceil(fontSize * 1.6);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = `800 ${fontSize}px ${FONTS.latin}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff';
    const step = Math.max(2, Math.round(fontSize / 40));
    spans.forEach((s) => {
      const r = s.getBoundingClientRect(), cx = r.left - base.left + r.width / 2, cy = r.top - base.top + r.height / 2;
      g.clearRect(0, 0, c.width, c.height); g.fillText(s.textContent, c.width / 2, c.height / 2);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step)
        if (d[(y * c.width + x) * 4 + 3] > 140) out.push(cx + x - c.width / 2, cy + y - c.height / 2);
    });
    return out;
  }
  return { el, text: T, wordmarkTargets, remove() { host.remove(); if (sheet) shadow.adoptedStyleSheets = []; } };
}
