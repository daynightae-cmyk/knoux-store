const { execFileSync } = require('node:child_process');
const runs = JSON.parse(execFileSync('gh', ['run', 'list', '--branch', 'delivery/unified-2026-12-25', '--limit', '14', '--json', 'databaseId,headSha,conclusion,createdAt'], { encoding: 'utf8' }));
for (const r of runs) {
  let info;
  try { info = JSON.parse(execFileSync('gh', ['run', 'view', String(r.databaseId), '--json', 'jobs'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })); } catch { continue; }
  const b = info.jobs.filter(j => /^Browser /.test(j.name)).map(j => `${j.name.replace('Browser ', '')}=${j.conclusion || j.status}(${j.completedAt ? Math.round((new Date(j.completedAt) - new Date(j.startedAt)) / 60000) + 'm' : '?'})`);
  console.log(r.databaseId, r.headSha.slice(0, 8), r.conclusion, r.createdAt.slice(5, 16), '|', b.join(' '));
}
