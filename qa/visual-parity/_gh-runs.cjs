const { execFileSync } = require('node:child_process');
const runs = JSON.parse(execFileSync('gh', ['run', 'list', '--branch', 'delivery/unified-2026-12-25', '--limit', '6', '--json', 'databaseId,headSha,status,conclusion,createdAt,name'], { encoding: 'utf8' }));
for (const r of runs) console.log(r.databaseId, r.headSha.slice(0, 8), r.name, r.status, r.conclusion, r.createdAt);
