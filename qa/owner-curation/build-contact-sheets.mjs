import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const originals = path.join(root, 'references', 'owner-curation-20261124', 'originals');
const outDir = path.join(root, 'qa', 'owner-curation', 'contact-sheets');
await mkdir(outDir, { recursive: true });

const groups = {
  'a-generic': /^ChatGPT Image/,
  'b-build-ai': /^(KNOUX Build|KNOUX Cosmic Provider Router)/,
  'c-growth': /^KNOUX Growth/,
  'd-wordpress': /^KNOUX (Neon WordPress|WordPress)/,
  'e-platform-providers': /(KNOUX One Platform|knoux_provider_)/,
};

const files = (await readdir(originals)).filter((name) => name.endsWith('.png'));

const esc = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

for (const [group, pattern] of Object.entries(groups)) {
  const selected = files.filter((name) => pattern.test(name)).sort();
  if (selected.length === 0) continue;

  const cellW = 760;
  const cellH = 520;
  const labelH = 76;
  const cols = 2;
  const rows = Math.ceil(selected.length / cols);
  const width = cols * cellW;
  const height = rows * (cellH + labelH);

  const composite = [];
  for (let index = 0; index < selected.length; index += 1) {
    const file = selected[index];
    const left = (index % cols) * cellW;
    const top = Math.floor(index / cols) * (cellH + labelH);
    const meta = await sharp(path.join(originals, file)).metadata();
    const image = await sharp(path.join(originals, file))
      .resize({ width: cellW - 24, height: cellH - 24, fit: 'inside', withoutEnlargement: true })
      .png()
      .toBuffer();
    composite.push({ input: image, left: left + 12, top: top + labelH + 12 });
    const code = String(index + 1).padStart(2, '0');
    const label = `${code} · ${file}`;
    const subtitle = `${meta.width} × ${meta.height}  ·  ${group.toUpperCase()}`;
    const svg = `<svg width="${cellW}" height="${labelH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#0b0b12"/>
      <text x="16" y="28" fill="#f4f1ff" font-family="Segoe UI, Arial" font-size="16" font-weight="600">${esc(label)}</text>
      <text x="16" y="52" fill="#9ea0b5" font-family="Segoe UI, Arial" font-size="13">${esc(subtitle)}</text>
      <line x1="0" y1="${labelH - 1}" x2="${cellW}" y2="${labelH - 1}" stroke="#2a2740"/>
    </svg>`;
    composite.push({ input: Buffer.from(svg), left, top });
  }

  const sheet = sharp({ create: { width, height, channels: 3, background: '#08080d' } }).composite(composite);
  const outFile = path.join(outDir, `${group}.png`);
  await sheet.png({ compressionLevel: 9 }).toFile(outFile);
  await writeFile(
    path.join(outDir, `${group}.json`),
    JSON.stringify({ group, count: selected.length, generatedAt: new Date().toISOString(), files: selected }, null, 2),
  );
  console.log(`${group}: ${selected.length} refs -> ${path.relative(root, outFile)}`);
}

// One per-image proof sheet for close comparison: 4 per page at deliverable resolution.
const detailDir = path.join(outDir, 'detail');
await mkdir(detailDir, { recursive: true });
const detailManifest = [];
for (const file of files.sort()) {
  const base = path.basename(file, '.png').replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase();
  const out = path.join(detailDir, `${base}.jpg`);
  const meta = await sharp(path.join(originals, file)).metadata();
  await sharp(path.join(originals, file))
    .resize({ width: 1672, withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(out);
  detailManifest.push({ file, detail: path.relative(root, out).replaceAll('\\', '/'), width: meta.width, height: meta.height });
}
await writeFile(path.join(outDir, 'detail-manifest.json'), JSON.stringify(detailManifest, null, 2));
console.log(`detail copies: ${detailManifest.length}`);
