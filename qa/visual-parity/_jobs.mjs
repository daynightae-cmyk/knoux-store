import fs from "node:fs";
const j = JSON.parse(fs.readFileSync(process.env.TEMP + "/jobs.json", "utf8"));
for (const job of j.jobs) {
  const failed = (job.steps || []).filter((s) => s.conclusion === "failure").map((s) => s.name);
  console.log(job.name, "=>", job.conclusion, failed.length ? "FAILED STEP: " + failed.join(" | ") : "");
}
