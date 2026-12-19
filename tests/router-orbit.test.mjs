import test from 'node:test';
import assert from 'node:assert/strict';
import { enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();

const {
  buildOrbitalProviders,
  computeOrbitalGeometry,
  deriveOrbitalStatus,
  providerIdentity,
  resolveOrbitalLayout,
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

test('orbital layout keeps a typical provider set separated and inside its stage', () => {
  const count = 15;
  const width = 1000;
  const height = 520;
  const pillWidth = 132;
  const pillHeight = 48;
  const layout = resolveOrbitalLayout(
    Array.from({ length: count }, (_, index) => computeOrbitalGeometry(index, count)),
    { stageWidth: width, stageHeight: height, pillWidth, pillHeight },
  );

  assert.equal(layout.length, count);
  for (const point of layout) {
    assert.ok(point.x >= pillWidth / 2 && point.x <= width - pillWidth / 2);
    assert.ok(point.y >= pillHeight / 2 && point.y <= height - pillHeight / 2);
  }
  for (let first = 0; first < layout.length; first += 1) {
    for (let second = first + 1; second < layout.length; second += 1) {
      const horizontalGap = Math.abs(layout[first].x - layout[second].x);
      const verticalGap = Math.abs(layout[first].y - layout[second].y);
      assert.ok(horizontalGap >= pillWidth + 6 || verticalGap >= pillHeight + 6);
    }
  }
});

test('orbital layout stays collision-free on the wide, shallow live stage (1448x1086 / 1440x900)', () => {
  // Regression: at the real desktop stage size (1115x320) with rendered pill
  // widths up to 166px, pairwise nudges cycled between crowded neighbours at
  // the lower arc and left two pills overlapping by ~42px.
  for (const [width, height] of [[1115.0625, 320], [1107.21875, 320], [966, 320], [1034, 320]]) {
    const count = 15;
    const pillWidth = 166;
    const pillHeight = 48.390625;
    const layout = resolveOrbitalLayout(
      Array.from({ length: count }, (_, index) => computeOrbitalGeometry(index, count)),
      { stageWidth: width, stageHeight: height, pillWidth, pillHeight },
    );

    assert.equal(layout.length, count);
    for (const point of layout) {
      assert.ok(point.x >= pillWidth / 2 && point.x <= width - pillWidth / 2);
      assert.ok(point.y >= pillHeight / 2 && point.y <= height - pillHeight / 2);
    }
    for (let first = 0; first < layout.length; first += 1) {
      for (let second = first + 1; second < layout.length; second += 1) {
        const horizontalGap = Math.abs(layout[first].x - layout[second].x);
        const verticalGap = Math.abs(layout[first].y - layout[second].y);
        assert.ok(
          horizontalGap >= pillWidth + 6 || verticalGap >= pillHeight + 6,
          `${width}x${height}: ${first} and ${second} overlap`,
        );
      }
    }
  }
});
