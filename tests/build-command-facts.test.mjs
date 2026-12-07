/**
 * The landing command rails state only what the workspace read.
 *
 * The reference composition carries side rails with build status, project,
 * pipeline, providers and agents. The pre-remediation failure mode was to fill
 * those rails with plausible numbers -- CPU and memory percentages, a disk
 * figure, an agent head-count, a green "connected" badge -- none of which the
 * workspace measures. These assertions pin the opposite: every value is either
 * a field the reducer holds or an explicit statement that it was not read.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { buildCommandCards, buildCommandStatusBar } = await loadTypeScript(
  '../src/components/build/dev/build-command-facts.ts',
);
const { initialBuildState } = await loadTypeScript('../src/lib/build/workspace-state.ts');

const base = () => structuredClone(initialBuildState);
const card = (cards, id) => cards.find((entry) => entry.id === id);
const value = (cards, id, label) =>
  card(cards, id)?.rows.find((row) => row.label === label)?.value;
const allValues = (cards) => cards.flatMap((entry) => entry.rows.map((row) => row.value));

test('an unread workspace reports absence rather than a plausible zero', () => {
  const cards = buildCommandCards(base());

  assert.equal(value(cards, 'status', 'Workspace'), 'NO PROJECT');
  assert.equal(value(cards, 'status', 'Runtime'), 'NO RUNTIME REPORTED');
  assert.equal(value(cards, 'project', 'HEAD'), 'NOT REPORTED');
  assert.equal(value(cards, 'project', 'Branch'), 'NOT REPORTED');
  assert.equal(value(cards, 'project', 'Working tree'), 'NOT MEASURED');
  assert.equal(value(cards, 'providers', 'Configured'), 'NONE DETECTED');
  assert.equal(value(cards, 'providers', 'Detected'), 'NONE DETECTED');
  assert.equal(value(cards, 'agents', 'Default agent'), 'NONE SELECTED');
  assert.equal(value(cards, 'pipeline', 'Plan'), 'NO PLAN');
});

test('the rails never invent a metric the workspace does not measure', () => {
  const populated = {
    ...base(),
    status: 'ready',
    project: {
      id: 'one',
      name: 'KNOuX ONE',
      root: 'K:\\KNOUX-ONE',
      type: 'web',
      framework: 'Next.js',
      packageManager: 'npm',
      currentBranch: 'main',
      headSha: '965a92d5d6c85ffe589580260f4ec3339e02709b',
    },
    runtime: { status: 'running', pid: 1234, port: 3210, url: 'http://127.0.0.1:3210', command: 'npm run dev', startedAt: null, blocker: null },
    git: { available: true, branch: 'main', headSha: '965a92d5d6c85ffe589580260f4ec3339e02709b', originMainSha: null, dirty: true, ahead: 1, behind: 0, files: [], commits: [], blocker: null },
  };

  const values = allValues(buildCommandCards(populated));
  // A percentage, a resource gauge or an "N agents"/"5 providers online" badge
  // would be a fabricated measurement: the state holds no such field.
  for (const entry of values) {
    assert.doesNotMatch(entry, /%/, `a percentage was rendered: ${entry}`);
    assert.doesNotMatch(entry, /\b(cpu|ram|disk|memory)\b/i, `a resource gauge was rendered: ${entry}`);
    assert.doesNotMatch(entry, /\bonline\b/i, `an invented connection state was rendered: ${entry}`);
    assert.doesNotMatch(entry, /^\s*\d+\s+agents?\b/i, `an agent head-count was rendered: ${entry}`);
  }
});

test('the rails render the facts the workspace actually holds', () => {
  const populated = {
    ...base(),
    status: 'ready',
    adapter: { id: 'local-node', label: 'Local Node', environment: 'local', capabilities: base().adapter.capabilities, blockers: {} },
    project: {
      id: 'one',
      name: 'KNOuX ONE',
      root: 'K:\\KNOUX-ONE',
      type: 'web',
      framework: 'Next.js',
      packageManager: 'npm',
      currentBranch: 'release/one',
      headSha: '965a92d5d6c85ffe589580260f4ec3339e02709b',
    },
    runtime: { status: 'running', pid: 1234, port: 3210, url: 'http://127.0.0.1:3210', command: 'npm run dev', startedAt: null, blocker: null },
    git: { available: true, branch: 'release/one', headSha: '965a92d5d6c85ffe589580260f4ec3339e02709b', originMainSha: null, dirty: true, ahead: 1, behind: 0, files: [], commits: [], blocker: null },
    ai: {
      ...base().ai,
      providers: [
        { id: 'google', displayName: 'Google', configured: true, requiredEnv: [], capabilities: {}, models: [], status: 'available', reason: '' },
        { id: 'anthropic', displayName: 'Anthropic', configured: false, requiredEnv: ['ANTHROPIC_API_KEY'], capabilities: {}, models: [], status: 'unconfigured', reason: '' },
      ],
      providerId: 'google',
      modelId: 'gemini-2.5-pro',
      defaultAgentId: 'google',
      buildMode: 'PRO',
      mode: 'execute',
      executionMode: 'max',
    },
    engineering: {
      ...base().engineering,
      stage: 'PLANNED',
      plan: {},
      selection: { providerId: 'google', modelId: 'gemini-2.5-pro', reasons: [] },
    },
  };

  const cards = buildCommandCards(populated);

  assert.equal(value(cards, 'status', 'Workspace'), 'MOUNTED');
  assert.equal(value(cards, 'status', 'Engine'), 'Local Node');
  assert.equal(value(cards, 'project', 'Name'), 'KNOuX ONE');
  assert.equal(value(cards, 'project', 'Root'), 'K:\\KNOUX-ONE');
  assert.equal(value(cards, 'project', 'Branch'), 'release/one');
  assert.equal(value(cards, 'project', 'HEAD'), '965a92d');
  assert.equal(value(cards, 'project', 'Working tree'), 'UNCOMMITTED');
  assert.equal(value(cards, 'pipeline', 'Plan'), 'PLANNED');
  assert.equal(value(cards, 'pipeline', 'Route'), 'google / gemini-2.5-pro \u00b7 GENERATION_VERIFIED');
  assert.equal(value(cards, 'providers', 'Configured'), '1/2');
  assert.equal(value(cards, 'providers', 'Anthropic'), 'UNCONFIGURED');
  assert.equal(value(cards, 'agents', 'Default agent'), 'google');
  assert.equal(value(cards, 'agents', 'Build mode'), 'PRO');
  assert.equal(value(cards, 'agents', 'Execution'), 'MAX');
});

test('a refused workspace withholds project facts instead of rendering blanks', () => {
  const refused = { ...base(), access: 'refused' };
  const cards = buildCommandCards(refused);

  assert.equal(value(cards, 'status', 'Workspace'), 'SIGN-IN REQUIRED');
  assert.equal(value(cards, 'status', 'Engine'), 'SIGN IN REQUIRED');
  assert.equal(value(cards, 'project', 'Root'), 'WITHHELD');
  assert.equal(value(cards, 'providers', 'Detected'), 'STATE WITHHELD');
});

test('the registry count is stated only when the server measured it', () => {
  const unmeasured = buildCommandCards(base());
  assert.equal(value(unmeasured, 'project', 'Registry'), 'NOT MEASURED');

  const measured = buildCommandCards(base(), { registryCount: 12 });
  assert.equal(value(measured, 'project', 'Registry'), '12 PRODUCTS');
});

/**
 * The landing foot strip reads the same facts as the rails. These assertions
 * pin the same contract for the strip: an unread fact is stated as unread, the
 * registry is counted only when the caller measured it, and no fabricated
 * metric (percentage, resource gauge, "online" badge) is ever rendered.
 */
const statusValue = (items, id) => items.find((entry) => entry.id === id)?.value;

test('the foot strip states absence for an unread workspace', () => {
  const bar = buildCommandStatusBar(base());
  assert.deepEqual(
    bar.map((entry) => entry.id),
    ['engine', 'runtime', 'registry', 'verification', 'deployment'],
  );
  assert.equal(statusValue(bar, 'runtime'), 'NO RUNTIME REPORTED');
  assert.equal(statusValue(bar, 'registry'), 'NOT MEASURED');
  assert.equal(statusValue(bar, 'verification'), 'VERIFICATION NOT RUN');
});

test('the foot strip never invents a metric the workspace does not measure', () => {
  const bar = buildCommandStatusBar(base(), { registryCount: 7 });
  for (const entry of bar) {
    assert.doesNotMatch(entry.value, /%/, `a percentage was rendered: ${entry.value}`);
    assert.doesNotMatch(entry.value, /\b(cpu|ram|disk|memory)\b/i, `a resource gauge was rendered: ${entry.value}`);
    assert.doesNotMatch(entry.value, /\bonline\b/i, `an invented connection state was rendered: ${entry.value}`);
  }
  assert.equal(statusValue(bar, 'registry'), '7 PRODUCTS');
});

test('the foot strip withholds a refused workspace', () => {
  const bar = buildCommandStatusBar({ ...base(), access: 'refused' });
  assert.equal(statusValue(bar, 'engine'), 'SIGN IN REQUIRED');
});
