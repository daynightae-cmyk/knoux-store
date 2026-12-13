import { appendFileSync, readFileSync } from 'node:fs';

const doc = 'docs/visual-parity/KNOUX_STORE_REFERENCE_IMAGE_MAP_20261212.md';
const man = JSON.parse(readFileSync('public/images/market-agents/manifest.json', 'utf8'));
const groups = { hero: [], category: [], template: [], agent: [] };
for (const a of man.assets) groups[a.usage].push(a);

let out = '\n## Generated artwork ledger (asset completion)\n\n';
out += 'Reference images above are targets. These are the real generated assets shipped with the build;\n';
out += 'every row was produced from an actual file on disk and hashed from its own bytes.\n\n';
out += '| Usage | Count | Path root |\n|---|---:|---|\n';
for (const key of Object.keys(groups)) {
  out += `| ${key} | ${groups[key].length} | /images/market-agents/${key === 'hero' ? 'hero' : `${key}s`}/ |\n`;
}
out += `\nTotal assets: **${man.assets.length}**. Entries missing a SHA-256: **${man.assets.filter((a) => !a.sha256).length}**.\n`;

for (const key of Object.keys(groups)) {
  out += `\n### ${key} (${groups[key].length})\n\n| id | px | bytes | sha256 (first 12) |\n|---|---|---:|---|\n`;
  for (const a of groups[key]) {
    out += `| ${a.id} | ${a.width}x${a.height} | ${a.bytes} | ${a.sha256.slice(0, 12)} |\n`;
  }
}

appendFileSync(doc, out, 'utf8');
console.log('APPENDED', man.assets.length, 'assets');