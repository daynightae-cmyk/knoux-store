import test from 'node:test';
import assert from 'node:assert/strict';
import { enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();

const {
  buildOrbitalProviders,
  computeOrbitalGeometry,
  deriveOrbitalStatus,
  providerIdentity,
} = await import('../src/lib/ai/router-orbit.ts');

const sampleRegistry = [
  { providerId: 'openai', displayName: 'OpenAI', transport: 'OpenAI API' },
  { providerId: 'anthropic', displayName: 'Anthropic', transport: 'Messages API' },
  { providerId: 'gemini', displayName: 'Google Gemini', transport: 'Gemini API' },
  { providerId: 'nvidia', displayName: 'NVIDIA NIM', transport: 'NVIDIA NIM' },
  { providerId: 'ollama', displayName: 'Ollama', transport: 'Local' },
];

test('honest empty/default state keeps all registered providers visible and unconfigured', () => {
  const nodes = buildOrbitalProviders(sampleRegistry, [], []);
  assert.equal(nodes.length, sampleRegistry.length);
  assert.equal(nodes.filter((n) => n.configured).length, 0);
  for (const node of nodes) {
    assert.equal(node.configured, false);
    assert.equal(node.statusLabel, 'UNCONFIGURED');
    assert.equal(node.auth, 'UNCONFIGURED');
    assert.equal(node.modelCount, null);
  }
});

test('configured providers are ordered first ahead of unconfigured providers', () => {
  const health = [
    { providerId: 'openai', configured: false, auth: 'UNCONFIGURED', discovery: 'UNCONFIGURED', generation: 'UNCONFIGURED' },
    { providerId: 'gemini', configured: true, auth: 'AUTHENTICATED', discovery: 'DISCOVERY_VERIFIED', generation: 'GENERATION_VERIFIED', modelCount: 12, latencyMs: 140 },
    { providerId: 'nvidia', configured: true, auth: 'CONFIGURED_UNTESTED', discovery: 'CONFIGURED_UNTESTED', generation: 'CONFIGURED_UNTESTED', modelCount: null },
  ];
  const nodes = buildOrbitalProviders(sampleRegistry, health, []);
  assert.deepEqual(
    nodes.map((n) => [n.providerId, n.configured, n.statusLabel]),
    [
      ['gemini', true, 'VERIFIED'],
      ['nvidia', true, 'CONFIGURED'],
      ['openai', false, 'UNCONFIGURED'],
      ['anthropic', false, 'UNCONFIGURED'],
      ['ollama', false, 'UNCONFIGURED'],
    ],
  );
  assert.equal(nodes[0].modelCount, 12);
  assert.equal(nodes[0].latencyMs, 140);
});

test('workspace state models and degraded/failed health states are projected truthfully', () => {
  const nodes = buildOrbitalProviders(
    sampleRegistry,
    [{ providerId: 'anthropic', configured: true, auth: 'AUTHENTICATED', discovery: 'DISCOVERY_VERIFIED', generation: 'DEGRADED' }],
    [{ id: 'anthropic', displayName: 'Anthropic', configured: true, models: [{ id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' }] }],
  );
  assert.equal(nodes[0].providerId, 'anthropic');
  assert.equal(nodes[0].statusLabel, 'DEGRADED');
  assert.equal(nodes[0].modelCount, 1);
  assert.equal(nodes[0].sampleModelId, 'claude-sonnet-4-5');
  assert.equal(deriveOrbitalStatus({ configured: true, auth: 'FAILED', discovery: 'UNTESTED', generation: 'UNTESTED' }), 'FAILED');
});

test('provider identity accents and orbital geometry are deterministic and bounded', () => {
  assert.equal(providerIdentity('openai').accent, '#10a37f');
  assert.equal(providerIdentity('nvidia').accent, '#76b900');
  assert.equal(providerIdentity('custom-new', 'New Vendor').shortCode, 'NEW');

  const coords = Array.from({ length: 15 }, (_, index) => computeOrbitalGeometry(index, 15));
  for (const point of coords) {
    assert.ok(Number.isFinite(point.xPct) && point.xPct >= 0 && point.xPct <= 100);
    assert.ok(Number.isFinite(point.yPct) && point.yPct >= 0 && point.yPct <= 100);
    assert.ok(Number.isFinite(point.svgX) && Number.isFinite(point.svgY));
  }
});
