import fs from "node:fs";
const s = fs.readFileSync("src/lib/i18n/site-copy.ts", "utf8");
for (const k of ["DELIVERABLES","PRINCIPLES","Request this","MADE WITH","Explore discipline","Archive","Back to the building","Choose a room","No project archive is published.","Case studies require"]) {
  console.log(k, "=>", s.includes(k));
}
