// Overlay evidence: 50/50 blend of the approved reference and the live after
// capture at identical viewport, plus a side-by-side sheet. Uses sharp only.
import sharp from 'sharp';
import path from 'node:path';

const [referencePath, afterPath, outDir] = process.argv.slice(2);
if (!referencePath || !afterPath || !outDir) {
  console.error('usage: node providers-overlay.mjs <reference.png> <after.png> <outDir>');
  process.exit(1);
}

const ref = sharp(referencePath);
const after = sharp(afterPath);
const [refMeta, afterMeta] = await Promise.all([ref.metadata(), after.metadata()]);
if (refMeta.width !== afterMeta.width || refMeta.height !== afterMeta.height) {
  console.error(`size mismatch: reference ${refMeta.width}x${refMeta.height} vs after ${afterMeta.width}x${afterMeta.height}`);
  process.exit(1);
}
const { width, height } = refMeta;

const afterSemi = await sharp(afterPath)
  .ensureAlpha()
  .composite([{ input: Buffer.from([255, 255, 255, 128]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: 'dest-in' }])
  .png()
  .toBuffer();

await sharp(referencePath)
  .composite([{ input: afterSemi, blend: 'over' }])
  .png()
  .toFile(path.join(outDir, 'overlay-reference-after.png'));

const label = (text) => Buffer.from(
  `<svg width="${width}" height="36"><rect width="100%" height="100%" fill="#101014"/><text x="12" y="24" font-family="monospace" font-size="16" fill="#e8e8ec">${text}</text></svg>`,
);
const sheet = sharp({ create: { width: width * 2 + 12, height: height + 36, channels: 3, background: '#101014' } });
await sheet
  .composite([
    { input: await sharp(referencePath).png().toBuffer(), left: 0, top: 36 },
    { input: await sharp(afterPath).png().toBuffer(), left: width + 12, top: 36 },
    { input: await sharp(label('REFERENCE (approved V5)')).png().toBuffer(), left: 0, top: 0 },
    { input: await sharp(label('AFTER (live /build/providers)')).png().toBuffer(), left: width + 12, top: 0 },
  ])
  .png()
  .toFile(path.join(outDir, 'side-by-side-reference-after.png'));

console.log(JSON.stringify({ overlay: path.join(outDir, 'overlay-reference-after.png'), sideBySide: path.join(outDir, 'side-by-side-reference-after.png'), width, height }));
