const { execFileSync } = require('node:child_process');
const run = JSON.parse(execFileSync('gh', ['run', 'view', '52250611512', '--json', 'jobs'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
for (const name of ['Browser (desktop)', 'Browser (mobile)']) {
  const job = run.jobs.find(j => j.name === name);
  let log;
  try { log = execFileSync('gh', ['run', 'view', '52250611512', '--job', String(job.databaseId), '--log'], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 }); }
  catch (e) { console.log(name, 'log fetch failed', String(e).slice(0, 200)); continue; }
  const lines = log.split(/\r?\n/);
  const progress = lines.filter(l => /\[\d+\/\d+\]/.test(l));
  const total = progress.length ? progress[progress.length - 1].match(/\[(\d+)\/(\d+)\]/) : null;
  const first = progress[0] ? progress[0].slice(0, 80) : '';
  const last = progress[progress.length - 1] ? progress[progress.length - 1].replace(/^.*?Z\s+/, '').slice(0, 160) : '';
  const summary = lines.filter(l => /^\s*\d+ (passed|failed|flaky|skipped|did not run)/.test(l.replace(/^.*?Z\s+/, ''))).slice(-6);
  const lastTs = lines[lines.length - 1].slice(0, 28);
  console.log('==', name, 'log lines', lines.length, 'progress', progress.length, 'last', total ? total[0] : 'none', 'lastTs', lastTs);
  console.log('   last:', last);
  for (const s of summary) console.log('   sum:', s.slice(0, 140));
}
