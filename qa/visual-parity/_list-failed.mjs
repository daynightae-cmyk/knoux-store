import fs from "node:fs";
const t = fs.readFileSync(process.env.TEMP + "/browser-desktop.log", "utf8");
const lines = t.split(/\r?\n/).filter((l) => l.includes("Γ£ÿ") && l.includes("[desktop]"));
const out = lines.map((l) => l.replace(/^.*?Z\s*/, "").replace(/ΓÇ║/g, ">").replace(/Γ£ÿ/g, "x").trim());
fs.writeFileSync("qa/visual-parity/_failed-desktop.txt", out.join("\n"));
console.log(out.slice(0, 60).join("\n"));
