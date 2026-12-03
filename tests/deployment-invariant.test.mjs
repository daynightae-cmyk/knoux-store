// Tests for the production-deployment source-integrity invariant.
//
//   node --test tests/deployment-invariant.test.mjs
//
// The invariant is the one claim that cannot be checked by reading the
// repository: that every production deployment built from `main` since the
// measured commit carries the product source that was measured. It is
// decided against a list of deployments, and a decision that takes a list as
// input can be tested against a list that has been deliberately broken.
//
// So these tests build a throwaway git repository with a known history --
// a commit before the baseline, the baseline itself, two descendants (one
// carrying the same source, one carrying different source), and a descendant
// whose product source has been removed -- and then feed the invariant
// inventories that should pass and inventories that must fail.
//
// Nothing here touches the network or the real repository: the git
// repository is created in a temporary directory and removed afterwards.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { evaluateDeployments } from '../qa/verify-deployment-invariant.mjs';

const git = (repo, ...args) =>
  execFileSync('git', args, {
    cwd: repo,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();

/**
 * A repository with this history:
 *
 *   history  --  baseline  --  same        --  another
 *                      \--  different
 *                          \--  no-product
 *
 * `baseline` and `same` carry the same `src/` tree. `different` carries a
 * different one. `no-product` has no `src/` directory at all, which is a
 * covered deployment carrying the wrong source rather than an uninspectable
 * one -- the commit exists, so it can be judged, and it is judged.
 */
function buildRepository(t) {
  const root = mkdtempSync(path.join(process.env.KNOUX_TEST_TMP || os.tmpdir(), 'knoux-invariant-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const repo = path.join(root, 'repo');
  mkdirSync(path.join(repo, 'src'), { recursive: true });
  git(repo, 'init', '-b', 'main');
  const commit = (message) => {
    // The changes have to be staged: `git commit` on its own commits the
    // index, and an unstaged edit is not in it. Without this every commit
    // would be empty and every tree would be the same.
    git(repo, 'add', '-A');
    return git(
      repo,
      '-c',
      'user.name=KNOuX test',
      '-c',
      'user.email=test@example.invalid',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '--allow-empty',
      '--quiet',
      '-m',
      message,
    );
  };

  writeFileSync(path.join(repo, 'src', 'product.txt'), 'the measured source\n');
  commit('history');
  const history = git(repo, 'rev-parse', 'HEAD');

  commit('baseline');
  const baseline = git(repo, 'rev-parse', 'HEAD');

  commit('same source');
  const same = git(repo, 'rev-parse', 'HEAD');

  writeFileSync(path.join(repo, 'src', 'product.txt'), 'a different source\n');
  commit('different source');
  const different = git(repo, 'rev-parse', 'HEAD');

  rmSync(path.join(repo, 'src'), { recursive: true, force: true });
  commit('removed product source');
  const noProduct = git(repo, 'rev-parse', 'HEAD');

  mkdirSync(path.join(repo, 'src'), { recursive: true });
  writeFileSync(path.join(repo, 'src', 'product.txt'), 'the measured source\n');
  commit('another same source');
  const another = git(repo, 'rev-parse', 'HEAD');

  return {
    repo,
    baseline,
    history,
    same,
    different,
    noProduct,
    another,
    tree: git(repo, 'rev-parse', `${baseline}:src`),
  };
}

/** A Vercel deployment record, shaped the way the API returns them. */
function deployment(sha, overrides = {}) {
  return {
    uid: `dpl_${sha.slice(0, 12)}`,
    target: 'production',
    readyState: 'READY',
    readySubstate: 'PROMOTED',
    gitSource: { ref: 'main', sha, type: 'github' },
    ...overrides,
  };
}

const claim = (result, label) => result.claims.find((entry) => entry.label === label);

function evaluate(world, deployments, options = {}) {
  return evaluateDeployments({
    deployments,
    baseline: world.baseline,
    tree: world.tree,
    repo: world.repo,
    ...options,
  });
}

test('a deployment carrying the measured source passes the invariant', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [deployment(world.same)]);

  assert.equal(result.ok, true, JSON.stringify(result.claims, null, 2));
  assert.equal(result.counts.covered, 1);
  assert.equal(result.counts.wrongSource, 0);
  assert.equal(result.counts.uninspectable, 0);
});

test('a deployment carrying a different source fails the invariant', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [deployment(world.same), deployment(world.different)]);

  assert.equal(result.ok, false);
  assert.equal(result.counts.covered, 2);
  assert.equal(result.counts.wrongSource, 1);
  assert.equal(result.counts.wrongSource, result.details.wrongSource.length);

  const failing = claim(result, 'every covered production deployment carries the measured source');
  assert.equal(failing.ok, false);
  assert.equal(failing.actual, '1');
});

test('a deployment whose product source was removed fails the invariant', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [deployment(world.noProduct)]);

  assert.equal(result.ok, false);
  assert.equal(result.counts.covered, 1);
  assert.equal(result.counts.wrongSource, 1);
});

test("a deployment whose commit cannot be inspected fails the invariant", (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [
    deployment(world.same),
    deployment('0000000000000000000000000000000000000000'),
  ]);

  assert.equal(result.ok, false);
  assert.equal(result.counts.uninspectable, 1);
  assert.equal(result.counts.wrongSource, 0, 'an uninspectable commit is not a wrong source');

  const failing = claim(result, "every production deployment's commit could be inspected");
  assert.equal(failing.ok, false);
  assert.equal(failing.actual, '1');
});

test('a production deployment built from another ref fails the invariant', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [
    deployment(world.same),
    deployment(world.different, { gitSource: { ref: 'hotfix/other', sha: world.different, type: 'github' } }),
  ]);

  assert.equal(result.ok, false);
  assert.equal(result.counts.uncovered, 1);
  assert.equal(claim(result, 'every production deployment was built from main').ok, false);
});

test('a production deployment with no recorded source fails the invariant', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [
    deployment(world.same),
    { uid: 'dpl_nosource', target: 'production', readyState: 'READY', readySubstate: 'PROMOTED' },
  ]);

  assert.equal(result.ok, false);
  assert.equal(result.counts.uncovered, 1);
});

test('a deployment built before the baseline is history and is not covered', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [deployment(world.same), deployment(world.history)]);

  assert.equal(result.ok, true, JSON.stringify(result.claims, null, 2));
  assert.equal(result.counts.covered, 1);
  assert.equal(result.counts.history, 1);
});

test('a preview deployment is not part of the invariant', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, [
    deployment(world.same),
    deployment(world.different, { target: '' }),
  ]);

  assert.equal(result.ok, true, JSON.stringify(result.claims, null, 2));
  assert.equal(result.counts.production, 1);
});

test('an empty inventory fails rather than passing vacuously', (t) => {
  const world = buildRepository(t);
  const result = evaluate(world, []);

  assert.equal(result.ok, false);
  assert.equal(claim(result, 'the deployment inventory was read').ok, false);
  assert.equal(claim(result, 'the invariant covers at least one production deployment').ok, false);
});

test('an uninspectable baseline fails rather than clearing every deployment', (t) => {
  const world = buildRepository(t);
  const result = evaluateDeployments({
    deployments: [deployment(world.same)],
    baseline: '1111111111111111111111111111111111111111',
    tree: world.tree,
    repo: world.repo,
  });

  assert.equal(result.ok, false);
  assert.equal(claim(result, 'the baseline commit could be inspected').ok, false);
  assert.equal(result.counts.uninspectable, 1, 'nothing can be cleared without a baseline');
});

test('another deployment is picked up without any constant changing', (t) => {
  const world = buildRepository(t);
  const before = evaluate(world, [deployment(world.same)]);
  const after = evaluate(world, [deployment(world.same), deployment(world.another)]);

  assert.equal(before.ok, true);
  assert.equal(after.ok, true);
  assert.equal(after.counts.covered, before.counts.covered + 1);
  assert.equal(after.counts.production, before.counts.production + 1);

  // The decision is the same shape either way: the claims are properties,
  // and the counts are read off the inventory.
  assert.deepEqual(
    after.claims.map((entry) => entry.label),
    before.claims.map((entry) => entry.label),
  );
});
