import fs from "node:fs";
const j = JSON.parse(fs.readFileSync(process.env.TEMP + "/jobs2.json", "utf8"));
for (const job of j.jobs) console.log(job.name, "=>", job.conclusion);
