// Identify tables created in supabase/migrations and whether RLS is enabled for them anywhere.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = "K:/Knoux Projects/KNOuX Store/Base/supabase/migrations";
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const tableRls = new Map(); // tableName -> { createdIn, rlsIn: [], policies: [] }

const createRe = /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?["']?([a-zA-Z0-9_]+)["']?/gi;
const rlsRe = /alter\s+table\s+(?:if\s+exists\s+)?(?:public\.)?["']?([a-zA-Z0-9_]+)["']?\s+enable\s+row\s+level\s+security/gi;
const policyRe = /create\s+policy\s+["']?([^"']+)["']?\s+on\s+(?:public\.)?["']?([a-zA-Z0-9_]+)["']?/gi;

for (const f of files) {
  const sql = readFileSync(join(dir, f), "utf8");
  let m;
  while ((m = createRe.exec(sql))) {
    const t = m[1].toLowerCase();
    if (!tableRls.has(t)) tableRls.set(t, { createdIn: f, rlsIn: [], policies: [] });
    tableRls.get(t).createdIn ??= f;
  }
  while ((m = rlsRe.exec(sql))) {
    const t = m[1].toLowerCase();
    if (!tableRls.has(t)) tableRls.set(t, { createdIn: "(alter-only)", rlsIn: [], policies: [] });
    tableRls.get(t).rlsIn.push(f);
  }
  while ((m = policyRe.exec(sql))) {
    const t = m[2].toLowerCase();
    if (!tableRls.has(t)) tableRls.set(t, { createdIn: "(policy-only)", rlsIn: [], policies: [] });
    tableRls.get(t).policies.push(`${m[1].trim()} (@${f})`);
  }
}

const noRls = [];
for (const [t, info] of tableRls) {
  if (info.rlsIn.length === 0) noRls.push({ table: t, createdIn: info.createdIn, policies: info.policies.length });
}
console.log(JSON.stringify({ totalTables: tableRls.size, withRls: tableRls.size - noRls.length, noRls }, null, 1));
