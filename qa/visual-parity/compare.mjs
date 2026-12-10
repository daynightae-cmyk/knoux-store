import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const value = name => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : null;
};
const required = name => {
  const result = value(name);
  if (!result) throw new Error('Missing required argument: ' + name);
  return result;
};
const parsePoint = text => {
  if (!text) return null;
  const parts = text.split(',').map(Number);
  if (parts.length !== 2 || parts.some(number => !Number.isFinite(number) || number < 0)) throw new Error('Anchor must be non-negative x,y pixels');
  return { x: Math.round(parts[0]), y: Math.round(parts[1]) };
};
const referencePath = resolve(required('--reference'));
const capturePath = resolve(required('--capture'));
const outDir = resolve(required('--out'));
const anchorName = required('--anchor');
const referenceAnchor = parsePoint(required('--reference-anchor'));
const captureAnchor = parsePoint(required('--capture-anchor'));
const threshold = Number(value('--threshold') ?? 16);
const scale = Number(value('--diff-scale') ?? 4);
if (!Number.isFinite(threshold) || threshold < 0 || threshold > 255) throw new Error('Threshold must be 0..255');
if (!Number.isFinite(scale) || scale <= 0 || scale > 16) throw new Error('Diff scale must be 0..16');

await mkdir(outDir, { recursive: true });
const referenceMeta = await sharp(referencePath).metadata();
const captureMeta = await sharp(capturePath).metadata();
if (!referenceMeta.width || !referenceMeta.height || !captureMeta.width || !captureMeta.height) throw new Error('Could not read image dimensions');
const width = captureMeta.width;
const height = captureMeta.height;

const background = value('--background') ?? '#08090a';
const reference = await sharp(referencePath)
  .rotate()
  .resize(width, height, { fit: 'contain', background })
  .flatten({ background })
  .toColourspace('srgb')
  .removeAlpha()
  .raw()
  .toBuffer();

const capture = await sharp(capturePath)
  .rotate()
  .resize(width, height, { fit: 'fill' })
  .flatten({ background })
  .toColourspace('srgb')
  .removeAlpha()
  .raw()
  .toBuffer();

const dx = referenceAnchor.x - captureAnchor.x;
const dy = referenceAnchor.y - captureAnchor.y;
const sourceLeft = Math.max(0, -dx);
const sourceTop = Math.max(0, -dy);
const targetLeft = Math.max(0, dx);
const targetTop = Math.max(0, dy);
const copyWidth = Math.max(0, Math.min(width - sourceLeft, width - targetLeft));
const copyHeight = Math.max(0, Math.min(height - sourceTop, height - targetTop));
if (!copyWidth || !copyHeight) throw new Error('Anchor shift leaves no overlapping image area');

const cropped = await sharp(capture, { raw: { width, height, channels: 3 } })
  .extract({ left: sourceLeft, top: sourceTop, width: copyWidth, height: copyHeight })
  .png()
  .toBuffer();
const alignedCanvas = await sharp({
  create: { width, height, channels: 3, background }
}).composite([{ input: cropped, left: targetLeft, top: targetTop }]).png().toBuffer();
const aligned = await sharp(alignedCanvas).removeAlpha().raw().toBuffer();

const pixelCount = width * height;
let totalAbsolute = 0;
let maxAbsolute = 0;
let changedPixels = 0;
let changedChannels = 0;
const diff = Buffer.alloc(pixelCount * 4);
for (let pixel = 0; pixel < pixelCount; pixel++) {
  const refOffset = pixel * 3;
  const diffOffset = pixel * 4;
  let pixelMax = 0;
  let pixelSum = 0;
  for (let channel = 0; channel < 3; channel++) {
    const delta = Math.abs(reference[refOffset + channel] - aligned[refOffset + channel]);
    totalAbsolute += delta;
    pixelSum += delta;
    pixelMax = Math.max(pixelMax, delta);
    maxAbsolute = Math.max(maxAbsolute, delta);
    if (delta >= threshold) changedChannels++;
    diff[diffOffset + channel] = Math.min(255, delta * scale);
  }
  if (pixelSum / 3 >= threshold) changedPixels++;
  diff[diffOffset + 3] = 255;
}

const overlay = await sharp(reference, { raw: { width, height, channels: 3 } })
  .composite([{ input: alignedCanvas, blend: 'over', opacity: 0.5 }])
  .png()
  .toBuffer();
const sideBySide = await sharp({
  create: { width: width * 2, height, channels: 3, background: '#08090a' }
}).composite([
  { input: await sharp(reference, { raw: { width, height, channels: 3 } }).png().toBuffer(), left: 0, top: 0 },
  { input: alignedCanvas, left: width, top: 0 }
]).png().toBuffer();

const metrics = {
  generatedAt: new Date().toISOString(),
  reference: { path: referencePath, width: referenceMeta.width, height: referenceMeta.height },
  capture: { path: capturePath, width: captureMeta.width, height: captureMeta.height },
  normalizedDimensions: { width, height },
  alignment: {
    anchor: anchorName,
    referenceAnchor,
    captureAnchor,
    translation: { x: dx, y: dy },
    overlap: { width: copyWidth, height: copyHeight }
  },
  pixelMetric: {
    colorSpace: 'sRGB',
    threshold,
    diffScale: scale,
    meanAbsoluteRgb: totalAbsolute / (pixelCount * 3),
    meanAbsoluteRgbNormalized: totalAbsolute / (pixelCount * 3 * 255),
    maximumChannelDifference: maxAbsolute,
    changedPixelCount: changedPixels,
    changedPixelPercent: changedPixels / pixelCount * 100,
    changedChannelCount: changedChannels,
    changedChannelPercent: changedChannels / (pixelCount * 3) * 100
  },
  note: 'This is a deterministic sRGB channel-difference metric, not perceptual/semantic proof. Compare identical UI state, language, content and viewport. Record intentional deviations separately.'
};

await Promise.all([
  writeFile(resolve(outDir, 'reference-normalized.png'), await sharp(reference, { raw: { width, height, channels: 3 } }).png().toBuffer()),
  writeFile(resolve(outDir, 'capture-aligned.png'), alignedCanvas),
  writeFile(resolve(outDir, 'overlay.png'), overlay),
  writeFile(resolve(outDir, 'diff.png'), await sharp(diff, { raw: { width, height, channels: 4 } }).png().toBuffer()),
  writeFile(resolve(outDir, 'side-by-side.png'), sideBySide),
  writeFile(resolve(outDir, 'metrics.json'), JSON.stringify(metrics, null, 2) + '\n')
]);
console.log(JSON.stringify(metrics, null, 2));
