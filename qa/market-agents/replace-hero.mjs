import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Replace one hero artwork with a new generation, keeping the file path stable
// and refreshing dimensions / byte size / SHA-256 in the image manifest so every
// entry stays verifiable against the file on disk.

const src = process.argv[2];
const app = process.argv[3] || '.';
const id = process.argv[4] || 'market-hero';
const purpose = process.argv[5] || '';
const alt = process.argv[6] || '';

const manifestPath = path.join(app, 'public/images/market-agents/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const entry = manifest.assets.find((a) => a.id === id);
if (!entry) throw new Error(`no manifest entry ${id}`);

const dest = path.join(app, 'public', entry.path.replace(/^\//, ''));
fs.mkdirSync(path.dirname(dest), { recursive: true });

const out = await sharp(src)
  .resize(2048, 1024, { fit: 'cover', position: 'right' })
  .webp({ quality: 84, effort: 6 })
  .toBuffer();

fs.writeFileSync(dest, out);
const meta = await sharp(out).metadata();
const buf = fs.readFileSync(dest);

entry.width = meta.width;
entry.height = meta.height;
entry.bytes = buf.length;
entry.sha256 = crypto.createHash('sha256').update(buf).digest('hex');
entry.format = 'webp';
if (purpose) entry.purpose = purpose;
if (alt) entry.alt = alt;
entry.repairNote = 'regenerated to match the approved reference art direction';

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${id} -> ${entry.path} ${entry.width}x${entry.height} ${entry.bytes}B ${entry.sha256.slice(0, 12)}`);