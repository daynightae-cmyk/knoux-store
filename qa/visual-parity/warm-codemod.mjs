/**
 * Unified warm/cool rhythm — pigment retarget.
 *
 * Owner direction: hover and selection answer in the warm end of the ramp on
 * every page, so the whole product reads as one colour rhythm.
 *
 * Scope of this pass: the Build surfaces (`src/components/build/**`), which is
 * where the numbered sections live. Rest states are deliberately NOT touched —
 * they keep the original violet, which is half of the "mixed" instruction. Only
 * the *interaction* pigment moves.
 *
 * The transform is block-aware rather than line-based: it walks the file and
 * only rewrites declarations that sit inside a rule whose selector is an
 * interaction state. A line-based sed cannot tell a `:hover` block from the
 * rule above it, and would silently recolour resting cards too.
 *
 *   node qa/visual-parity/warm-codemod.mjs [--write]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const WRITE = process.argv.includes('--write');
const ROOT = process.cwd();

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (entry.endsWith('.css')) files.push(full);
  }
};
walk(join(ROOT, 'src', 'components', 'build'));

/** A selector is "hover-like" when the pointer or keyboard focus drives it. */
const HOVER = /:hover|:focus-visible|:focus-within/;
/**
 * A selector is "selected-like" when the element carries a committed state.
 * These are the ones the owner means by "عند تحديد أي كارت" — choosing a card
 * must leave it in the product's warm highlight, not in the neutral violet.
 */
const SELECTED =
  /aria-pressed\s*=\s*['"]true['"]|aria-selected\s*=\s*['"]true['"]|aria-current|\[data-active|\[data-selected|\.active\b|\.selected\b|\.current\b|\.is-active\b|\.isSelected\b|--active\b|--selected\b|--current\b/;

/** Pigment tokens that mean "the accent, as authored". */
const PIGMENTS = [/var\(--brand\)/g, /var\(--violet\)/g, /var\(--vivid[a-z-]*\)/g];

/**
 * The neutral pigment the old interaction language used for a hovered border
 * or glow. `--text-2` is a *text* token pressed into service as a surface
 * colour, which is why every hover in the product read as grey-on-violet.
 *
 * It is mapped only on border/shadow properties — never on `color` — so a
 * hovered label keeps its readable text token while the frame warms up.
 */
const NEUTRAL = /var\(--text-2\)/g;
const SURFACE_PROP =
  /^(border|border-color|border-block|border-inline|border-top|border-bottom|border-left|border-right|box-shadow|outline|outline-color|text-shadow)$/;

/** Retargets declarations inside one block; returns [text, hoverHit, selectedHit]. */
const retargetBlock = (body, isSelected) => {
  const target = isSelected ? 'var(--warm-5)' : 'var(--warm-4)';
  let hit = false;
  const out = body
    .split(';')
    .map((declaration) => {
      const colon = declaration.indexOf(':');
      if (colon === -1) return declaration;
      const property = declaration.slice(0, colon).trim().toLowerCase();
      let value = declaration.slice(colon + 1);
      let next = value;
      for (const pattern of PIGMENTS) next = next.replace(pattern, target);
      if (SURFACE_PROP.test(property)) next = next.replace(NEUTRAL, target);
      if (next !== value) hit = true;
      value = next;
      return `${declaration.slice(0, colon)}:${value}`;
    })
    .join(';');
  return [out, hit];
};

const report = [];
for (const file of files) {
  const original = readFileSync(file, 'utf8');
  const counts = { hover: 0, selected: 0 };

  /**
   * Walks a CSS region and retargets declarations inside interaction rules.
   *
   * At-rules are entered by matching their *own* closing brace with a depth
   * counter, then recursing into the inner content. Copying the body up to the
   * first `}` instead would silently skip the first rule of every `@media`
   * block — the responsive half of the rhythm would never be converted, and
   * the mismatch would only show up at a narrow viewport.
   */
  const transform = (css) => {
    let out = '';
    let i = 0;
    while (i < css.length) {
      const open = css.indexOf('{', i);
      if (open === -1) {
        out += css.slice(i);
        break;
      }
      const prefix = css.slice(i, open);
      const selector = prefix.slice(prefix.lastIndexOf('}') + 1).trim();

      // Depth-matched close for this block.
      let depth = 0;
      let close = -1;
      for (let k = open; k < css.length; k++) {
        if (css[k] === '{') depth++;
        else if (css[k] === '}') {
          depth--;
          if (depth === 0) {
            close = k;
            break;
          }
        }
      }
      if (close === -1) {
        out += css.slice(i);
        break;
      }

      const body = css.slice(open + 1, close);

      if (selector.startsWith('@')) {
        // Enter the block: its inner rules are where the interaction lives.
        out += `${prefix}{${transform(body)}}`;
      } else {
        const isSelected = SELECTED.test(selector);
        const isHover = HOVER.test(selector);
        let nextBody = body;
        if (isSelected || isHover) {
          const [transformed, hit] = retargetBlock(body, isSelected);
          if (hit) {
            nextBody = transformed;
            if (isSelected) counts.selected += 1;
            else counts.hover += 1;
          }
        }
        out += `${prefix}{${nextBody}}`;
      }
      i = close + 1;
    }
    return out;
  };

  const out = transform(original);

  if (out !== original) {
    report.push({
      file: relative(ROOT, file).replaceAll('\\', '/'),
      hoverHits: counts.hover,
      selectedHits: counts.selected,
    });
    if (WRITE) writeFileSync(file, out);
  }
}

const total = report.reduce((n, r) => n + r.hoverHits + r.selectedHits, 0);
console.log(`${WRITE ? 'WROTE' : 'DRY-RUN'} — ${report.length} files, ${total} interaction rules retargeted`);
for (const r of report.sort((a, b) => b.hoverHits + b.selectedHits - (a.hoverHits + a.selectedHits))) {
  console.log(`  hover=${String(r.hoverHits).padStart(2)} selected=${String(r.selectedHits).padStart(2)}  ${r.file}`);
}
