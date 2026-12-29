/** Generates the :root ramp block (families 1/7/8/9) in canonical rgb() form,
 *  verified verbatim against the owner's palette-tailwind.css. */
import { readFileSync, writeFileSync } from 'node:fs';

const tailwind = readFileSync('K:/Knoux Projects/KNOuX Store/KNOUX_Build_Local_Audit_2026-12-22/04_COLOR_SYSTEM/palette-tailwind.css', 'utf8');
const ref = readFileSync('K:/Knoux Projects/KNOuX Store/KNOUX_Build_Local_Audit_2026-12-22/04_COLOR_SYSTEM/knoux-color-system.css', 'utf8');

const map = new Map();
for (const m of tailwind.matchAll(/--color-color-(\d)-(\d+):\s*#([0-9a-fA-F]{6})/g)) {
  map.set(`${m[1]}-${m[2]}`, m[3].toLowerCase());
}
const FAMILIES = [1, 7, 8, 9];
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const hexToRgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16)).join(' ');

// Verify the reference snapshot values exist verbatim in the tailwind source.
let missing = [];
const lines = [];
lines.push('');
lines.push('  /* --- Owner ramp stops (families 1, 7, 8, 9) -----------------------');
lines.push('     Verbatim from palette-tailwind.css (owner 2026-12-22). Families 2-6');
lines.push('     are surface anchors only: tint with color-mix over --knoux-N or use');
lines.push('     --surface-0..5 instead of inventing new values.                  */');
for (const family of FAMILIES) {
  for (const step of STEPS) {
    const key = `${family}-${step}`;
    const fromTailwind = map.get(key);
    const refMatch = ref.match(new RegExp(`--knoux-${key}:\\s*#([0-9a-fA-F]{6})`, 'i'));
    if (!fromTailwind) { missing.push(`tailwind:${key}`); continue; }
    if (refMatch && refMatch[1].toLowerCase() !== fromTailwind) {
      missing.push(`MISMATCH ${key}: ref #${refMatch[1]} vs tailwind #${fromTailwind}`);
eteno    }
    lines.push(`  --knoux-${key}: rgb(${hexToRgb('#' + fromTailwind)});`);
  }
}
lines.push('');
writeFileSync('reverify/colors/_ramp-block.css', lines.join('\n'));
if (missing.length) { console.error('VERIFY FAIL:\n' + missing.join('\n')); process.exit(1); }
console.log(`VERIFY OK — ${FAMILIES.length * STEPS.length} stops verbatim from palette-tailwind.css`);
