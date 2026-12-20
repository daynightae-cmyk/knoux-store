/**
 * Living Sentinel state machine — contracts.
 *
 * The mascot may only ever show a state that a real event caused, and may only
 * ever say a sentence assembled from that event's own fields. These tests pin
 * that down transition by transition.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { initial, reduce, reasonFor } = await loadTypeScript('@/components/mascot/mascot-state.ts');
const { toFailure } = await loadTypeScript('@/components/mascot/mascot-bridge.ts');

const started = (runId = 't1') => reduce(initial, { type: 'gen.started', runId });

test('initial state is dormant with no anger', () => {
  assert.equal(initial.pose, 'dormant');
  assert.equal(initial.anger, 0);
  assert.deepEqual(initial.lineLengths, []);
});

test('gen.started resets to idle and records the run', () => {
  const m = started('run-a');
  assert.equal(m.pose, 'idle');
  assert.equal(m.runId, 'run-a');
  assert.equal(m.anger, 0);
  assert.deepEqual(m.caption, { tag: 'بدأت', text: 'بدأ التوليد' });
});

test('gen.thinking without a provider summary says only "…"', () => {
  const m = reduce(started(), { type: 'gen.thinking', runId: 't1' });
  assert.equal(m.pose, 'writing');
  assert.deepEqual(m.caption, { tag: 'أفكر', text: '…' });
});

test('gen.file.begin names the real path', () => {
  const m = reduce(started(), { type: 'gen.file.begin', runId: 't1', path: 'src/Hub.tsx' });
  assert.equal(m.pose, 'writing');
  assert.deepEqual(m.caption, { tag: 'أكتب', text: 'src/Hub.tsx' });
});

test('gen.chunk keeps only the last six real line lengths', () => {
  const m = reduce(started(), {
    type: 'gen.chunk',
    runId: 't1',
    path: 'src/Hub.tsx',
    line: 9,
    lineLengths: [1, 2, 3, 4, 5, 6, 7, 8],
  });
  assert.deepEqual(m.lineLengths, [3, 4, 5, 6, 7, 8]);
  assert.deepEqual(m.caption, { tag: 'أكتب', text: 'src/Hub.tsx · سطر 9' });
});

test('gen.needs-input switches to waiting with the real reason', () => {
  const m = reduce(started(), { type: 'gen.needs-input', runId: 't1', reason: 'الخطة جاهزة للمراجعة' });
  assert.equal(m.pose, 'waiting');
  assert.deepEqual(m.caption, { tag: 'أحتاج منك', text: 'الخطة جاهزة للمراجعة' });
});

test('gate.result only speaks on exit 0; a failing gate leaves the state alone', () => {
  const ok = reduce(started(), { type: 'gate.result', runId: 't1', gate: 'typecheck', exit: 0 });
  assert.deepEqual(ok.caption, { tag: 'نجح', text: 'typecheck · exit 0' });
  const before = started();
  const failed = reduce(before, { type: 'gate.result', runId: 't1', gate: 'lint', exit: 1 });
  assert.equal(failed, before);
});

test('gen.failed shows the real failure, with the file and line', () => {
  const failure = {
    kind: 'typecheck',
    code: 'TS2322',
    file: 'src/Hub.tsx',
    line: 42,
    message: "Type 'string' is not assignable to type 'number'",
    attempt: 1,
  };
  const m = reduce(started(), { type: 'gen.failed', runId: 't1', failure });
  assert.equal(m.pose, 'error');
  assert.equal(m.anger, 1);
  assert.equal(m.caption.tag, 'غاضب لأن');
  assert.match(m.caption.text, /TS2322/);
  assert.match(m.caption.text, /src\/Hub\.tsx:42/);
  assert.match(m.caption.text, /Type 'string' is not assignable to type 'number'/);
});

test('anger climbs 1 → 2 → 3 with real attempts and clamps at 3', () => {
  let m = started();
  const failure = (attempt) => ({ kind: 'build', message: 'failed to compile', attempt });
  m = reduce(m, { type: 'gen.failed', runId: 't1', failure: failure(1) });
  assert.equal(m.anger, 1);
  m = reduce(m, { type: 'gen.failed', runId: 't1', failure: failure(2) });
  assert.equal(m.anger, 2);
  m = reduce(m, { type: 'gen.failed', runId: 't1', failure: failure(3) });
  assert.equal(m.anger, 3);
  m = reduce(m, { type: 'gen.failed', runId: 't1', failure: failure(9) });
  assert.equal(m.anger, 3);
});

test('a real success cools anger back to 0 and remembers what was fixed', () => {
  let m = started();
  m = reduce(m, {
    type: 'gen.failed',
    runId: 't1',
    failure: { kind: 'lint', code: 'no-unused-vars', message: 'unused variable', attempt: 2 },
  });
  assert.equal(m.anger, 2);
  const done = reduce(m, { type: 'preview.ready', runId: 't1' });
  assert.equal(done.pose, 'success');
  assert.equal(done.anger, 0);
  assert.equal(done.lastFailure, undefined);
  assert.match(done.caption.text, /المعاينة جاهزة/);
  assert.match(done.caption.text, /أصلحتُ: قاعدة lint no-unused-vars: unused variable/);
});

test('gen.completed and preview.ready are distinct real successes', () => {
  const completed = reduce(started(), { type: 'gen.completed', runId: 't1' });
  assert.equal(completed.pose, 'success');
  assert.match(completed.caption.text, /اكتمل التوليد/);
  const preview = reduce(started(), { type: 'preview.ready', runId: 't1' });
  assert.match(preview.caption.text, /المعاينة جاهزة/);
});

test('cancellation cools anger and says it was cancelled', () => {
  let m = reduce(started(), { type: 'gen.failed', runId: 't1', failure: { kind: 'unknown', message: 'x', attempt: 3 } });
  m = reduce(m, { type: 'gen.cancelled', runId: 't1' });
  assert.equal(m.pose, 'cancelled');
  assert.equal(m.anger, 0);
  assert.deepEqual(m.caption, { tag: 'أُلغي', text: 'أُلغي التوليد' });
});

test('navigation flies and resumes the exact pose it left', () => {
  const waiting = reduce(started(), { type: 'gen.needs-input', runId: 't1', reason: 'r' });
  const flying = reduce(waiting, { type: 'nav.start', to: '/build/code' });
  assert.equal(flying.pose, 'flying');
  assert.equal(flying.resume, 'waiting');
  const landed = reduce(flying, { type: 'nav.end', to: '/build/code' });
  assert.equal(landed.pose, 'waiting');
  assert.equal(landed.resume, undefined);
});

test('an old run never changes the current run', () => {
  let m = started('t1');
  m = reduce(m, { type: 'gen.started', runId: 't2' });
  const before = m;
  m = reduce(m, {
    type: 'gen.failed',
    runId: 't1',
    failure: { kind: 'typecheck', code: 'TS2322', message: 'old failure', attempt: 2 },
  });
  assert.equal(m, before);
  assert.equal(m.pose, 'idle');
});

test('events without a runId are rejected', () => {
  const m = started('t1');
  assert.equal(reduce(m, { type: 'gen.file.begin', runId: '', path: 'a.ts' }), m);
  assert.equal(reduce(m, { type: 'gen.failed', runId: '', failure: { kind: 'build', message: 'x', attempt: 1 } }), m);
  assert.equal(reduce(m, { type: 'gen.started', runId: '' }), m);
});

test('reasonFor is the literal failure, truncated at 80 characters', () => {
  assert.equal(
    reasonFor({ kind: 'typecheck', code: 'TS2322', file: 'src/Hub.tsx', line: 42, message: 'bad', attempt: 1 }),
    'خطأ أنواع TS2322 — src/Hub.tsx:42: bad',
  );
  const long = reasonFor({ kind: 'unknown', message: 'x'.repeat(120), attempt: 1 });
  assert.equal(long.length, 'فشل غير مصنّف: '.length + 80);
  assert.ok(long.endsWith('…'));
});

test('toFailure classifies from the real error fields only', () => {
  assert.equal(toFailure({ message: "error TS2322: Type 'string' is not assignable", attempt: 1 }).kind, 'typecheck');
  assert.equal(toFailure({ message: 'unauthorized', status: 401, attempt: 1 }).kind, 'provider-auth');
  assert.equal(toFailure({ message: 'slow down', status: 429, attempt: 1 }).kind, 'provider-rate');
  assert.equal(toFailure({ message: 'Failed to fetch', attempt: 1 }).kind, 'network');
  assert.equal(toFailure({ message: 'eslint: no-unused-vars', attempt: 1 }).kind, 'lint');
  assert.equal(toFailure({ message: 'The preview iframe reported an error', attempt: 1 }).kind, 'preview');
  assert.equal(toFailure({ message: 'Build failed: compilation error', attempt: 1 }).kind, 'build');
  assert.equal(toFailure({ message: 'something odd happened', attempt: 1 }).kind, 'unknown');
});

test('toFailure keeps the literal message and extracts the real location', () => {
  const f = toFailure({ message: 'Type error at src/app/page.tsx:17 — nope', attempt: 2 });
  assert.equal(f.message, 'Type error at src/app/page.tsx:17 — nope');
  assert.equal(f.file, 'src/app/page.tsx');
  assert.equal(f.line, 17);
  assert.equal(f.attempt, 2);
});
