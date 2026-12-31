import fs from "node:fs";
const t = fs.readFileSync("qa/visual-parity/_site-copy-out.txt", "utf8");
const lines = t.split(/\r?\n/).filter((l) => /Store\\Base\\src\\.*:\d+ "/.test(l) || /Store\\\\Base\\\\.*:\d+ "/.test(l));
const seen = new Set();
for (const raw of lines) {
  const m = raw.match(/Base\\\\+([^:]+):(\d+) "(.*?)"(?:,|$)/);
  if (!m) continue;
  const key = m[1] + ":" + m[2] + " :: " + m[3].replace(/\\\\'/g, "'").slice(0, 150);
  if (seen.has(key)) continue;
  seen.add(key);
  console.log(key);
}
console.log("TOTAL", seen.size);
