import test from 'node:test';
import assert from 'node:assert/strict';
import { enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();

const artifacts = await import('../src/lib/build/generated-artifact.ts');

const plan = (files) => ({ kind: 'static-web', files });

test('a generated plan becomes one renderable document with local assets inlined', () => {
  const artifact = artifacts.artifactFromPlan(plan([
    { path: 'index.html', content: '<!doctype html><link rel="stylesheet" href="./styles.css"><h1>Hello</h1><script src="app.js"></script>' },
    { path: 'styles.css', content: 'h1{color:#7c4dff}' },
    { path: 'app.js', content: 'document.querySelector("h1").dataset.ready="1"' },
  ]));
  assert.ok(artifact);
  assert.equal(artifact.entry, 'index.html');
  assert.equal(artifact.files, 3);
  assert.match(artifact.html, /<style data-knoux-artifact="styles.css">h1\{color:#7c4dff\}<\/style>/);
  assert.match(artifact.html, /<script data-knoux-artifact="app.js">/);
  assert.doesNotMatch(artifact.html, /href="\.\/styles\.css"/);
});

test('an invalid or incomplete plan yields no artifact instead of a mock', () => {
  assert.equal(artifacts.artifactFromPlan(null), null);
  assert.equal(artifacts.artifactFromPlan(undefined), null);
  assert.equal(artifacts.artifactFromPlan({ kind: 'other', files: [] }), null);
  assert.equal(artifacts.artifactFromPlan(plan([])), null);
  assert.equal(artifacts.artifactFromPlan(plan([{ path: 'about.html', content: '<h1>No entry</h1>' }])), null);
});

test('the revision changes when the artifact changes and is stable when it does not', () => {
  const one = artifacts.artifactFromPlan(plan([{ path: 'index.html', content: '<h1>A</h1>' }]));
  const same = artifacts.artifactFromPlan(plan([{ path: 'index.html', content: '<h1>A</h1>' }]));
  const changed = artifacts.artifactFromPlan(plan([{ path: 'index.html', content: '<h1>B</h1>' }]));
  assert.equal(one.revision, same.revision);
  assert.notEqual(one.revision, changed.revision);
});

test('remote assets are left alone; only local files are inlined', () => {
  const artifact = artifacts.artifactFromPlan(plan([
    { path: 'index.html', content: '<link rel="stylesheet" href="https://cdn.example/x.css"><h1>Remote</h1>' },
  ]));
  assert.ok(artifact);
  assert.match(artifact.html, /https:\/\/cdn\.example\/x\.css/);
  assert.doesNotMatch(artifact.html, /data-knoux-artifact/);
});

test('leading ./ and / are normalised so paths match their references', () => {
  const artifact = artifacts.artifactFromPlan(plan([
    { path: '/index.html', content: '<link rel="stylesheet" href="styles.css">' },
    { path: './styles.css', content: 'body{background:#05030a}' },
  ]));
  assert.ok(artifact);
  assert.match(artifact.html, /<style data-knoux-artifact="styles.css">body\{background:#05030a\}<\/style>/);
});