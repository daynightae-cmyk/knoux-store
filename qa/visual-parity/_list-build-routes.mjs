import fs from "node:fs";
import path from "node:path";
const app = "src/app";
const out = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name.startsWith("@")) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (fs.existsSync(path.join(full, "page.tsx")) || fs.existsSync(path.join(full, "page.ts"))) out.push("/" + path.relative(app, full).split(path.sep).join("/"));
      walk(full);
    }
  }
}
walk(path.join(app, "build"));
console.log(out.filter((r) => !r.includes("[")).sort().join("\n"));
console.log("COUNT", out.filter((r) => !r.includes("[")).length);
