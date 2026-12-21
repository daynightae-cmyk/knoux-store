/** Deterministic store-only ZIP of the files changed for VISUAL_R3.
 *  Same CRC32/store format as lib/build/generated-project-executor.ts.
 *  Usage: node qa/visual-parity/pack-r3.mjs [output.zip]
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const output = process.argv[2] ?? 'KNOuX_VISUAL_R3_changes.zip';
const raw = execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' });
const changed = raw.split('\n').map((line) => line.slice(3)).filter(Boolean);
const EXCLUDE = new Set([
  'next-env.d.ts', 'tsconfig.json', 'repair/REPAIR_REPORT_VISUAL_R2.md',
  'KNOuX_VISUAL_R2_changes.zip',
]);
const dirs = ['qa/visual-parity/r3-production/', 'qa/visual-parity/r3-before/', 'qa/visual-parity/region-maps/', 'src/components/build/r3/'];
const files = changed.filter((p) => !EXCLUDE.has(p) && !p.startsWith('qa/visual-parity/r3-check') && !p.startsWith('qa/visual-parity/r3-iter') && !p.startsWith('qa/visual-parity/r3-final') && !p.startsWith('qa/visual-parity/r3-verify') && !p.endsWith('.png') && !p.endsWith('.mjs.map') && statSync(p).isFile());
for (const dir of dirs) {
  // Untracked directories appear as a single line; walk their files explicitly.
  if (!raw.includes(`?? ${dir}`)) continue;
}

// Walk untracked R3 directories for their real files.
function walk(dir, out = []) {
  for (const name of fsReaddirSync(dir, { withFileTypes: true })) {
    const path = join(dir, name.name).replaceAll('\\', '/');
    if (name.isDirectory()) walk(path, out);
    else if (!name.name.endsWith('.png')) out.push(path);
  }
  return out;
}
import { readdirSync as fsReaddirSync } from 'node:fs';
for (const dir of ['qa/visual-parity/region-maps', 'src/components/build/r3']) {
  if (statSync(dir, { throwIfNoEntry: false })?.isDirectory()) files.push(...walk(dir));
}
files.push(
  'qa/visual-parity/audit-r3.mjs', 'qa/visual-parity/parity-r3.mjs', 'qa/visual-parity/warp-r3.mjs',
  'qa/visual-parity/_textovl.mjs', 'qa/visual-parity/_rtl4.mjs', 'qa/visual-parity/verify-studio-modes.mjs',
  'repair/REPAIR_REPORT_VISUAL_R3.md',
  'qa/visual-parity/r3-pass6/_results.json', 'qa/visual-parity/r3-region-parity.json',
  'qa/visual-parity/warp-frames/chrome-stable.json',
);
const unique = [...new Set(files)].filter((p) => statSync(p, { throwIfNoEntry: false })?.isFile());
unique.sort();

const table = new Uint32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
const crc = (b) => { let v = 0xffffffff; for (const x of b) v = table[(v ^ x) & 0xff] ^ (v >>> 8); return (v ^ 0xffffffff) >>> 0; };
const local = [], central = [], enc = new TextEncoder();
let offset = 0;
for (const path of unique) {
  const data = readFileSync(path);
  const name = enc.encode(path);
  const h = Buffer.alloc(30 + name.length); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt32LE(crc(data), 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(name.length, 26); name.forEach((b, i) => { h[30 + i] = b; });
  local.push(h, data);
  const d = Buffer.alloc(46 + name.length); d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(20, 4); d.writeUInt16LE(20, 6); d.writeUInt16LE(0x0800, 8); d.writeUInt32LE(crc(data), 16); d.writeUInt32LE(data.length, 20); d.writeUInt32LE(data.length, 24); d.writeUInt16LE(name.length, 28); d.writeUInt32LE(offset, 42); name.forEach((b, i) => { d[46 + i] = b; });
  central.push(d);
  offset += h.length + data.length;
}
const cSize = central.reduce((s, b) => s + b.length, 0);
const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(unique.length, 8); end.writeUInt16LE(unique.length, 10); end.writeUInt32LE(cSize, 12); end.writeUInt32LE(offset, 16);
writeFileSync(output, Buffer.concat([...local, ...central, end]));
console.log(`wrote ${output}: ${unique.length} files, ${offset} bytes uncompressed`);
for (const p of unique) console.log(' ', p);
