const fs = require('fs');
const lines = fs.readFileSync('qa/visual-parity/_ci-tablet-5c8c.log', 'utf8').split(/\r?\n/).map((l) => l.replace(/^.*?Z\s+/, ''));
for (let i = 2020; i < 2062; i++) {
  const l = lines[i].trim();
  if (!l) continue;
  console.log(`@${i} ${l.slice(0, 220)}`);
}
console.log('==== starfield');
for (let i = 2548; i < 2588; i++) {
  const l = lines[i].trim();
  if (!l || /\[pid=|dbus/.test(l)) continue;
  console.log(`@${i} ${l.slice(0, 200)}`);
}
