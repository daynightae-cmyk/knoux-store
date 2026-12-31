import fs from "node:fs";
const t = fs.readFileSync(process.env.TEMP + "/browser-desktop.log", "utf8");
const markers = ["=================================== FAILURES", "1 failed", "Error: expect", "Test timeout", "toHaveCount"];
for (const m of markers) {
  const i = t.indexOf(m);
  console.log("MARKER", m, "=>", i);
}
const i = t.indexOf("Error: expect");
if (i >= 0) console.log(t.slice(i, i + 900).replace(/^.*?Z\s*/gm, ""));
