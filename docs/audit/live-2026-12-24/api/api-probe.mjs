// KNOUX AI audit — read-only live API probe (no mutations, no provider calls).
import fs from 'node:fs';
import path from 'node:path';

const base = 'http://127.0.0.1:3001';
const keyDir = path.join(process.env.LOCALAPPDATA, 'KNOUX');
const keyFile = fs.readdirSync(keyDir).find((f) => /^dev-api-key-.*\.txt$/.test(f));
const key = fs.readFileSync(path.join(keyDir, keyFile), 'utf8').trim();

const results = [];
async function call(name, url, opts = {}) {
  const t0 = Date.now();
  try {
    const r = await fetch(base + url, { signal: AbortSignal.timeout(10000), ...opts });
    const text = await r.text();
    let body = null;
    try { body = JSON.parse(text); } catch { /* not json */ }
    let summary = '';
    if (body && typeof body === 'object') {
      if (Array.isArray(body.data)) summary = `data[${body.data.length}]`;
      else if (body.data && typeof body.data === 'object') summary = `data{${Object.keys(body.data).slice(0, 6).join(',')}}`;
      else if (body.error) summary = `error:${body.error.code || body.error.type || ''}`;
      else summary = Object.keys(body).slice(0, 8).join(',');
      if (name === 'settings' && body.data) summary += ' locale=' + body.data.locale + ' theme=' + body.data.theme;
      if (name === 'ready') summary = `status=${body.status} chat_ready=${body.checks?.chat_ready} providers=${(body.checks?.providers_detail || []).map((p) => p.name + ':' + p.status).join(';')}`;
      if (name === 'usage-summary' && body.data) summary = JSON.stringify(body.data).slice(0, 160);
      if (name === 'diagnostics' && body.subsystems) summary = `subsystems[${body.subsystems.length}] ` + body.subsystems.map((s) => s.name + ':' + (s.status || s.ok)).join(',');
    }
    results.push({ name, method: opts.method || 'GET', url, status: r.status, ms: Date.now() - t0, summary, allowOrigin: r.headers.get('access-control-allow-origin') || undefined });
    return { r, body };
  } catch (e) {
    results.push({ name, method: opts.method || 'GET', url, status: 'ERR', ms: Date.now() - t0, summary: String(e.message) });
    return { r: null, body: null };
  }
}

const auth = { headers: { Authorization: `Bearer ${key}` } };
const authList = [
  ['models', '/v1/models'],
  ['providers', '/v1/providers'],
  ['model-profiles', '/v1/model-profiles'],
  ['tools', '/v1/tools'],
  ['agents', '/v1/agents'],
  ['settings', '/v1/settings'],
  ['marketplace-items', '/v1/marketplace/items'],
  ['marketplace-library', '/v1/marketplace/library'],
  ['connectors', '/v1/connectors'],
  ['keys', '/v1/keys'],
  ['admin-keys', '/v1/admin/api-keys'],
  ['conversations', '/v1/conversations'],
  ['plans', '/v1/plans'],
  ['workspace-artifacts', '/v1/workspace/artifacts'],
  ['diagnostics', '/v1/diagnostics/health'],
  ['usage-summary', '/v1/evaluation/usage-summary'],
];

await call('health', '/v1/health');
await call('ready', '/v1/ready');
for (const [name, url] of authList) await call(name, url, auth);

// Auth enforcement
await call('no-auth-models', '/v1/models');
await call('wrong-key-models', '/v1/models', { headers: { Authorization: 'Bearer knoux_00000000_bogus' } });
await call('unknown-route', '/v1/does-not-exist', auth);

// CORS preflight
await call('cors-5199', '/v1/models', { method: 'OPTIONS', headers: { Origin: 'http://127.0.0.1:5199', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
await call('cors-evil', '/v1/models', { method: 'OPTIONS', headers: { Origin: 'http://evil.example', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });

// Contract base alias
await call('api-v1-health', '/api/v1/health');

for (const r of results) {
  console.log(`${String(r.status).padEnd(4)} ${r.name.padEnd(22)} ${r.method.padEnd(7)} ${r.url.padEnd(34)} ${r.ms}ms ${r.summary}${r.allowOrigin ? ' | allow-origin=' + r.allowOrigin : ''}`);
}
fs.writeFileSync(process.argv[2] || 'D:\\Temp\\opencode\\knoux-audit\\api-probe.json', JSON.stringify(results, null, 2));
