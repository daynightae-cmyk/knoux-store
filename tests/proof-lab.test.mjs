import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './helpers.mjs';

/**
 * KNOUX PROOF LAB integration boundaries.
 *
 * The visual layer is allowed to be expressive; these assertions protect the
 * parts that must not be: the gate returns to a same-origin workspace, the
 * engine key stays server-side, every page re-checks the session, and no
 * counter claims a number the engine did not report.
 */

const read = (path) => readFileSync(join(root, path), 'utf8');

test('the account boundary is still protected while the Proof Lab gate is public', () => {
  const proxy = read('proxy.ts');
  assert.match(proxy, /'\/proof-lab'/);
  assert.match(proxy, /'\/build\/proof-lab'/);
  assert.match(proxy, /'\/build\/proof-lab\/:path\*'/);
  assert.match(proxy, /'\/api\/build\/proof-lab\/:path\*'/);
  // The gate itself is not added to a route that would bounce anonymous
  // visitors to /login; the page renders the provider choice.
  assert.doesNotMatch(proxy, /redirect|signInWithOAuth/);
});

test('the gate resolves next through the shared same-origin resolver and falls back to the workspace', () => {
  const page = read('src/app/proof-lab/page.tsx');
  assert.match(page, /resolveRedirect\(candidate/);
  assert.match(page, /const origin = await requestOriginForCallbacks\(\)/);
  assert.match(page, /trustedOrigins\(origin, process\.env\.NEXT_PUBLIC_SITE_URL\)/);
  assert.match(page, /fallback: PROOF_LAB_ENTRY/);
  assert.match(page, /const PROOF_LAB_ENTRY = '\/build\/proof-lab'/);
  assert.match(page, /if \(data\.user\) redirect\(next\)/);
  assert.match(page, /if \(!params\['sign-in'\]\) redirect\(PROOF_LAB_ENTRY\)/);
  assert.match(page, /getAuthCapabilities\(\)/);
  // The gate must not read the evaluation engine.
  assert.doesNotMatch(page, /proof-lab\/engine|getEngine/);
});

test('OAuth sign-in carries the requested destination into the callback', () => {
  const actions = read('src/lib/auth/actions.ts');
  assert.match(actions, /const next = await resolveSignInDestination\(formData\)/);
  assert.match(actions, /requestOriginForCallbacks\(\)/, 'OAuth initiation must use the trusted deployment origin, never a localhost fallback');
  assert.match(actions, /redirectTo: `\$\{origin\}\/auth\/callback\?next=\$\{encodeURIComponent\(next\)\}`/);
  // An absent next still resolves to DEFAULT_REDIRECT rather than an open URL.
  assert.match(actions, /resolveRedirect\(read\(formData, 'next'\)/);
});

test('the anonymous dashboard exposes sections without reading private engine data', () => {
  const page = read('src/app/build/proof-lab/page.tsx');
  assert.match(page, /getProofLabUser\(\)/);
  assert.match(page, /if \(!user\) return <ProofLabDashboard data=\{ANONYMOUS_DASHBOARD\} authenticationRequired \/>/);
  assert.match(page, /const data = await loadDashboardData\(\)/);
  assert.ok(page.indexOf('if (!user)') < page.indexOf('loadDashboardData()'), 'the anonymous return must precede the engine read');
});

test('every privileged Proof Lab page uses the verified-session guard with its own deep link', () => {
  const pages = {
    'src/app/build/proof-lab/new/page.tsx': "'/build/proof-lab/new'",
    'src/app/build/proof-lab/runs/page.tsx': "'/build/proof-lab/runs'",
    'src/app/build/proof-lab/runs/[id]/page.tsx': '`/build/proof-lab/runs/${id}`',
  };

  for (const [path, target] of Object.entries(pages)) {
    assert.ok(existsSync(join(root, path)), `${path} must exist`);
    const source = read(path);
    assert.match(source, /requireProofLabUser\(/, `${path} must guard the session`);
    assert.ok(source.includes(`requireProofLabUser(${target})`), `${path} must preserve its deep link`);
  }

  const session = read('src/lib/proof-lab/session.ts');
  assert.match(session, /supabase\.auth\.getUser\(\)/);
  assert.match(session, /if \(!user\) redirect\(proofLabGateHref\(nextPath\)\)/);
});

test('the engine client is server-only and never publishes its key', () => {
  const engine = read('src/lib/proof-lab/engine.ts');
  assert.match(engine, /^import 'server-only';/m);
  assert.match(engine, /process\.env\.KNOUX_PROOF_LAB_ENGINE_KEY/);
  assert.doesNotMatch(engine, /NEXT_PUBLIC_/);
  assert.doesNotMatch(engine, /localStorage|sessionStorage/);
  assert.match(engine, /cache: 'no-store'/);
  assert.match(engine, /'x-api-key': KEY/);
  assert.match(engine, /if \(!BASE \|\| !KEY\)/);

  // No other module in the surface reads the engine key directly; they all
  // go through this single door.
  for (const path of [
    'src/lib/proof-lab/dashboard.ts',
    'src/lib/proof-lab/actions.ts',
    'src/app/api/build/proof-lab/state/route.ts',
  ]) {
    assert.doesNotMatch(read(path), /KNOUX_PROOF_LAB_ENGINE_KEY/, `${path} must not duplicate key access`);
  }
});

test('an unavailable engine yields null counters, not zeroes', () => {
  const dashboard = read('src/lib/proof-lab/dashboard.ts');
  assert.match(dashboard, /stats: null/);
  assert.match(dashboard, /error: offlineMessage\(failure\.reason\)/);
  assert.match(dashboard, /available: false/);

  const view = read('src/components/proof-lab/dashboard/ProofLabDashboard.tsx');
  assert.match(view, /value === null \? '—' : value\.toLocaleString\('en-US'\)/);
  assert.match(view, /data\.available/);
});

test('VERIFIED is produced by real verification reports, not by state names', () => {
  const model = read('src/lib/proof-lab/model.ts');
  assert.match(model, /verifyReports\.filter\(\(report\) => report\.valid\)\.length/);
  assert.match(model, /report\.valid/);

  const detail = read('src/app/build/proof-lab/runs/[id]/page.tsx');
  assert.match(detail, /verifyEngineRun\(run\.run_id\)/);
  assert.match(detail, /verify\.checks\.filter\(\(check\) => check\.passed\)\.length/);
});

test('the live dashboard endpoint is authenticated and exposes only a ledger fingerprint', () => {
  const route = read('src/app/api/build/proof-lab/state/route.ts');
  assert.match(route, /getProofLabUser\(\)/);
  assert.match(route, /status: 401/);
  assert.match(route, /signature: \[/);
  assert.doesNotMatch(route, /KNOUX_PROOF_LAB_ENGINE_KEY|x-api-key/);
});

test('Proof Lab is the fourteenth destination and its sub-routes stay active', () => {
  const shell = read('src/components/build/dev/DevWorkspaceShell.tsx');
  // Connected 01–17 numbering (VISUAL_R4 §3): FAU took 11 after Providers 10,
  // so Proof Lab is the fourteenth destination and Settings the fifteenth.
  assert.match(shell, /label: 'Proof Lab'[\s\S]*?href: BUILD_ROUTES\.proofLab[\s\S]*?code: '14'/);
  assert.match(shell, /label: 'Settings'[\s\S]*?href: BUILD_ROUTES\.settings[\s\S]*?code: '15'/);
  assert.match(shell, /export function isDestinationActive/);
  assert.match(shell, /href === '\/build\/proof-lab'\) return pathname\.startsWith\('\/build\/proof-lab\/'\)/);
  // R3: the shared shell renders the navigation and marks the active item from
  // the same registry predicate; there is no second legacy crumb to remove.
  const r3 = read('src/components/build/r3/R3Shell.tsx');
  assert.match(r3, /isDestinationActive\(pathname, item\.href\)/);
  assert.doesNotMatch(r3, /dev-crumb/);
});
