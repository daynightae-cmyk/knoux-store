// Replaces the __SNAPSHOT_JSON__ marker in a prototype HTML file with the real
// snapshot JSON from data/*.json, so the page opens straight from disk (file://)
// without a fetch and always shows the same recorded snapshot.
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
const safe = json.replace(/<\/script/gi, '<\\/script');
if (!html.includes('__SNAPSHOT_JSON__')) {
  console.error(`marker __SNAPSHOT_JSON__ not found in ${htmlFile}`);
  process.exit(1);
}
fs.writeFileSync(htmlFile, html.replace('__SNAPSHOT_JSON__', () => safe), 'utf8');
console.log(`inlined ${jsonFile} (${json.length} bytes) -> ${htmlFile}`);
