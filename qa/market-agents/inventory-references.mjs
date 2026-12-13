import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const A = 'K:/Knoux Projects/the last ref';
const B = 'K:/Knoux Projects/KNOuX Store/refwork/market-agents-shots';
const P = 'K:/Knoux Projects/KNOuX Store/refwork/market-agents-execution-20261212/references';

function pngSize(buffer) {
  if (buffer.length < 24 || buffer.readUInt32BE(0) !== 0x89504e47) return null;
  return `${buffer.readUInt32BE(16)}x${buffer.readUInt32BE(20)}`;
}

function scan(dir, filter) {
  const rows = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      rows.push(...scan(full, filter));
      continue;
    }
    if (!filter(entry.name)) continue;
    const buffer = readFileSync(full);
    rows.push({
      path: full,
      name: entry.name,
      bytes: statSync(full).size,
      size: pngSize(buffer),
      sha256: createHash('sha256').update(buffer).digest('hex'),
      modified: statSync(full).mtime.toISOString(),
    });
  }
  return rows;
}

const isPng = (name) => name.toLowerCase().endsWith('.png');

console.log('=== A: the last ref ===');
for (const row of scan(A, isPng).sort((a, b) => a.name.localeCompare(b.name))) {
  console.log(`${row.name} | ${row.size} | ${row.bytes} | ${row.sha256}`);
}
console.log('=== P: execution package references (true originals) ===');
for (const row of scan(P, isPng).sort((a, b) => a.path.localeCompare(b.path))) {
  console.log(`${row.name} | ${row.size} | ${row.sha256}`);
}
console.log('=== B: shots dir (current contents) ===');
for (const row of scan(B, isPng).sort((a, b) => a.name.localeCompare(b.name))) {
  console.log(`${row.name} | ${row.size} | ${row.sha256} | ${row.modified}`);
}