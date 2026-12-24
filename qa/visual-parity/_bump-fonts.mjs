import fs from 'node:fs';

const files = process.argv.slice(2);
for (const file of files) {
  let s = fs.readFileSync(file, 'utf8');
  let n = 0;
  s = s.replace(/(font-size:\s*)([0-9]*\.?[0-9]+)px/g, (m, a, v) => {
    if (parseFloat(v) < 12) { n++; return a + '12px'; }
    return m;
  });
  s = s.replace(/(font:\s*(?:[0-9]{3}\s+)?)([0-9]*\.?[0-9]+)px/g, (m, a, v) => {
    if (parseFloat(v) < 12) { n++; return a + '12px'; }
    return m;
  });
  fs.writeFileSync(file, s);
  console.log(file, 'bumped', n);
}
