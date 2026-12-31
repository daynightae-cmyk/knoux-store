// Replaces the inline snapshot block in a prototype HTML file with the real
// snapshot JSON from data/*.json. The data is emitted as a plain object literal
// assigned to window.__THAWRA_DATA__ (never parsed from DOM text), so the page
// opens straight from disk (file://) and CodeQL sees no DOM-text-to-HTML path.
//
// Run: node docs/design/thawra/tools/inline-snapshot.mjs <html> <json>
import fs from 'node:fs';

const [htmlFile, jsonFile] = process.argv.slice(2);
if (!htmlFile || !jsonFile) {
  console.error('usage: node inline-snapshot.mjs <html> <json>');
  process.exit(1);
}

const html = fs.readFileSync(htmlFile, 'utf8');
const json = fs.readFileSync(jsonFile, 'utf8');
JSON.parse(json); // fail early on a broken snapshot
const safe = json.trim().replace(/</g, '\\u003c');
const block = '<script id="snapshot-data">window.__THAWRA_DATA__ = ' + safe + ';</script>';
const pattern = /<script id="snapshot-data">window\.__THAWRA_DATA__ = [\s\S]*?;<\/script>/;

if (pattern.test(html)) {
  fs.writeFileSync(htmlFile, html.replace(pattern, () => block), 'utf8');
} else if (html.includes('__SNAPSHOT_JSON__')) {
  const legacy = '<script id="snapshot-data">window.__THAWRA_DATA__ = ' + safe + ';</script>';
  fs.writeFileSync(htmlFile, html.replace('__SNAPSHOT_JSON__', () => legacy), 'utf8');
} else {
  console.error(`snapshot block not found in ${htmlFile}`);
  process.exit(1);
}
console.log(`inlined ${jsonFile} (${json.length} bytes) -> ${htmlFile}`);
