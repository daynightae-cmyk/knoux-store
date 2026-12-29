// Lock guard: fails if any locked path changed since BASE.
// Usage: node docs/audit/check-locks.mjs <BASE_SHA>
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const base = process.argv[2];
if (!base) throw new Error("usage: node check-locks.mjs <BASE_SHA>");
const files = readFileSync("docs/audit/LOCKS.txt", "utf8").split(/\r?\n/).filter(Boolean);
if (!files.length) throw new Error("LOCKS.txt فارغ");
const changed = execFileSync("git", ["diff", "--name-only", base, "--", ...files], { encoding: "utf8" }).trim();
if (changed) { console.error("ملفات مقفولة تغيّرت:\n" + changed); process.exit(1); }
console.log("الأقفال سليمة");
