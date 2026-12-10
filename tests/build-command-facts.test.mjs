/**
 * The landing foot strip states only what the workspace read. An unread fact
 * remains unread, the registry is counted only after a server measurement,
 * and no percentage, resource gauge or invented "online" badge is rendered.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { buildCommandStatusBar } = await loadTypeScript(
  '../src/components/build/dev/build-command-facts.ts',
);
const { initialBuildState } = await loadTypeScript('../src/lib/build/workspace-state.ts');

const base = () => structuredClone(initialBuildState);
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
