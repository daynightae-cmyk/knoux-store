const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const run = JSON.parse(execFileSync('gh', ['run', 'view', '52250611512', '--json', 'jobs,status,conclusion,headSha'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
for (const j of run.jobs) console.log(j.databaseId, '|', j.name, '|', j.status, j.conclusion, '|', j.startedAt, '->', j.completedAt);
const tablet = run.jobs.find(j => j.name === 'Browser (tablet)' && j.conclusion === 'failure');
if (tablet) {
  let log = execFileSync('gh', ['run', 'view', '52250611512', '--job', String(tablet.databaseId), '--log-failed'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  fs.writeFileSync('qa/visual-parity/_ci-tablet-5111ca8d.log', log);
  console.log('saved tablet failed log', log.length);
  const lines = log.split(/\r?\n/);
  const summaryIdx = lines.findIndex(l => /passed|failed|flaky/.test(l) && /^\s*\d+ (passed|failed)/.test(l.replace(/^.*?\t/, '')));
  const heads = lines.filter(l => /\d+\)\s+\[tablet\]/.test(l));
  console.log('FAILED TEST HEADERS:');
  for (const h of heads) console.log(h.replace(/^.*?\t/, '').slice(0, 200));
}
