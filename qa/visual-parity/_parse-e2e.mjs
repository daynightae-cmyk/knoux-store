import fs from "node:fs";
const t = fs.readFileSync(process.env.TEMP + "/browser-desktop.log", "utf8");
const lines = t.split(/\r?\n/).filter((l) => l.includes("Γ£ÿ") && l.includes("[desktop]"));
const specs = {};
for (const l of lines) {
  const m = l.match(/e2e[\\/]+([a-z0-9-]+\.spec\.ts)/);
  const k = m ? m[1] : "unknown";
  specs[k] = (specs[k] || 0) + 1;
}
console.log("TOTAL:", lines.length);
console.log(Object.entries(specs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v}  ${k}`).join("\n"));
