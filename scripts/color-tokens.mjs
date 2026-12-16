import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(process.cwd(), 'src');
const files = [];
const walk = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith('.css') || entry.name.endsWith('.tsx')) files.push(path);
  }
};
walk(root);

// These are not KNOUX theme choices: official third-party brand marks, the
// user's own WordPress colour data, non-emissive rendering, generated-document
// canvas defaults, and browser metadata. A new value in one of these files still
// fails unless its exact semantic exception is recorded here.
const allowedHex = new Map(Object.entries({
  'components/auth/ProviderButtons.tsx': ['#ea4335', '#4285f4', '#fbbc05', '#34a853'],
  'components/proof-lab/icons.tsx': ['#ea4335', '#4285f4', '#fbbc05', '#34a853'],
  'components/wordpress/journeys/SiteIdentity.tsx': ['#a855f7', '#d8b4fe', '#0b0716'],
  'components/build/surfaces/PreviewSurface.tsx': ['#fff'],
  'components/AboutOriginRoomCanvas.tsx': ['#000000'],
  'app/layout.tsx': ['#08090a'],
}).map(([file, colors]) => [file, new Set(colors)]));

const violations = [];
let canonicalRgbLines = 0;
for (const file of files) {
  const name = relative(root, file).replaceAll('\\', '/');
  const allowed = allowedHex.get(name) ?? new Set();
  readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
    for (const match of line.matchAll(/#[\da-f]{3,8}\b/gi)) {
      if (!allowed.has(match[0].toLowerCase())) violations.push(`${name}:${index + 1}: raw hex ${match[0]}`);
    }
    if (/\brgba?\(\s*\d/i.test(line)) {
      if (file.endsWith('.css') && name === 'app/globals.css' && /^--[\w-]+:\s*rgba?\(/.test(trimmed)) {
        canonicalRgbLines += 1;
      } else {
        violations.push(`${name}:${index + 1}: numeric rgb()/rgba() outside the canonical token declaration`);
      }
    }
  });
}

if (violations.length) {
  console.error(`Color token guard FAIL (${violations.length})\n${violations.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Color token guard PASS: ${files.length} CSS/TSX files; ${canonicalRgbLines} canonical RGB token declarations; documented semantic HEX exceptions only.`);
}
