import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { loadTypeScript } from './load.mjs';

const {
  GlobalTransitionController,
  isInternalPageNavigation,
  shouldUseSignatureTransition,
  normalizePathname,
} = await loadTypeScript('../src/lib/navigation/signature-transition.ts');
const {
  assemblyAt,
  dissolutionAt,
  particleBudget,
  seededRandom,
} = await loadTypeScript('../src/lib/navigation/particle-wordmark.ts');

const url = (path, origin = 'https://knoux.store') => new URL(path, origin);
const timings = { revealDelay: 6, assemblyLead: 5, assembly: 40, hold: 10, dissolve: 12, watchdog: 120 };

function controller() {
  let now = 100;
  const instance = new GlobalTransitionController({ now: () => now, timings });
  return { instance, advance: (amount) => { now += amount; } };
}

async function until(predicate, timeout = 180) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (predicate()) return;
    await wait(2);
  }
  assert.ok(predicate(), 'condition was not reached before the test timeout');
}

test('only a same-origin pathname change is a genuine page navigation', () => {
  assert.equal(isInternalPageNavigation(url('/about?x=1'), url('/products')), true);
  assert.equal(isInternalPageNavigation(url('/products'), url('/products?system=knoux-clipboard-ai')), false);
  assert.equal(isInternalPageNavigation(url('/products'), url('/products#foundry-ledger')), false);
  assert.equal(isInternalPageNavigation(url('/about'), url('https://example.com/products')), false);
  assert.equal(isInternalPageNavigation(url('/about'), url('mailto:hello@example.com')), false);
  assert.equal(normalizePathname('/products/'), '/products');
});

test('Build-to-Build keeps its existing persistent transition instead of running two systems', () => {
  assert.equal(shouldUseSignatureTransition(url('/about'), url('/build')), true);
  assert.equal(shouldUseSignatureTransition(url('/build'), url('/build/apps')), false);
  assert.equal(shouldUseSignatureTransition(url('/build/apps'), url('/products')), true);
});

test('assembly starts at K and completes across the authentic horizontal wordmark', () => {
  assert.ok(assemblyAt(0.04, 0.25) > 0);
  assert.equal(assemblyAt(0.82, 0.25), 0);
  assert.equal(assemblyAt(0.04, 1), 1);
  assert.equal(assemblyAt(0.96, 1), 1);
  assert.ok(dissolutionAt(0.04, 0.72) > dissolutionAt(0.96, 0.72));
  assert.equal(dissolutionAt(0.96, 1), 1);
});

test('particle streams and budgets are deterministic and device-bounded', () => {
  const first = seededRandom(42), second = seededRandom(42);
  assert.deepEqual(Array.from({ length: 24 }, first), Array.from({ length: 24 }, second));
  assert.equal(particleBudget(390, 2), 720);
  assert.equal(particleBudget(820, 8), 1250);
  assert.equal(particleBudget(1440, 16), 1900);
});

test('a fast destination commit never paints a transition overlay', async () => {
  const { instance } = controller();
  const id = instance.begin(url('/about'), url('/products'));
  instance.commit('/products', id);
  assert.equal(instance.getSnapshot().phase, 'idle');
  assert.equal(instance.getSnapshot().visibleAt, null);
  await wait(15);
  assert.equal(instance.getSnapshot().phase, 'idle');
  instance.dispose();
});

test('a slow navigation presents, holds for readiness, dissolves and releases', async () => {
  const { instance, advance } = controller();
  const id = instance.begin(url('/about'), url('/products'));
  await wait(12);
  assert.equal(instance.getSnapshot().phase, 'pending');
  assert.notEqual(instance.getSnapshot().visibleAt, null);
  advance(5);
  instance.commit('/products', id);
  await until(() => instance.getSnapshot().phase === 'revealing');
  assert.notEqual(instance.getSnapshot().revealAt, null);
  await until(() => instance.getSnapshot().phase === 'idle');
  instance.dispose();
});

test('rapid navigation invalidates obsolete commits and only the latest destination completes', async () => {
  const { instance } = controller();
  const first = instance.begin(url('/about'), url('/products'));
  await wait(10);
  const second = instance.begin(url('/about'), url('/wordpress'));
  instance.commit('/products', first);
  assert.equal(instance.getSnapshot().phase, 'pending');
  assert.equal(instance.getSnapshot().toPath, '/wordpress');
  await wait(10);
  instance.commit('/wordpress', second);
  await until(() => instance.getSnapshot().phase === 'revealing');
  assert.equal(instance.getSnapshot().transitionCount, 2);
  await until(() => instance.getSnapshot().phase === 'idle');
  instance.dispose();
});

test('failure cancellation and watchdog both release an already visible overlay', async () => {
  const first = controller();
  first.instance.begin(url('/about'), url('/products'));
  await wait(10);
  first.instance.cancel();
  assert.equal(first.instance.getSnapshot().phase, 'revealing');
  await until(() => first.instance.getSnapshot().phase === 'idle');
  first.instance.dispose();

  const second = new GlobalTransitionController({
    now: () => 100,
    timings: { ...timings, revealDelay: 1, watchdog: 12 },
  });
  second.begin(url('/about'), url('/products'));
  // The watchdog is a timer, so its delivery is allowed to be later than the
  // nominal duration when the test runner is busy. The contract is that it
  // releases the veil, not that Node schedules it exactly on the millisecond.
  await until(() => second.getSnapshot().phase === 'idle', 500);
  second.dispose();
});

test('programmatic arrival uses the same controller and duplicate commits are harmless', async () => {
  const { instance } = controller();
  const id = instance.arrive(url('/about'), url('/products/knoux-one'));
  assert.equal(instance.getSnapshot().phase, 'pending');
  assert.notEqual(instance.getSnapshot().visibleAt, null);
  instance.commit('/products/knoux-one', id);
  await until(() => instance.getSnapshot().phase === 'revealing');
  const ready = instance.getSnapshot().revealAt;
  instance.commit('/products/knoux-one', id);
  assert.equal(instance.getSnapshot().phase, 'revealing');
  assert.equal(instance.getSnapshot().revealAt, ready);
  await until(() => instance.getSnapshot().phase === 'idle');
  instance.dispose();
});
