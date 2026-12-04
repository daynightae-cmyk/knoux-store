// Tests for the deployment inventory's completeness decision.
//
//   node --test tests/deployment-inventory.test.mjs
//
// The Vercel deployments API answers one page at a time and states no
// total, so the number of deployments a project has is the sum of every
// page rather than a number anybody is told. Reading one page therefore
// reads a window, and a window is not a history.
//
// These tests build synthetic histories -- more than fifty records, spread
// over several pages -- and check that the decision program tells the
// difference between a history that was read and a history that was only
// partly read.
//
// The cases that matter most are the ones that used to pass:
//
//   - a cursor that stops advancing is a pagination failure, not the end
//     of the history. The earlier verifier treated the two as the same
//     answer and reported a complete inventory over a truncated one.
//   - a page that could not be read leaves the history incomplete, and an
//     incomplete history must never be reported as a complete one.
//   - a deployment listed twice makes the inventory untrustworthy.
//
// Nothing here touches the network or the real repository: the git
// repository is created in a temporary directory and removed afterwards,
// and the pages are built in memory.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { evaluateInventory } from '../qa/deployment-inventory.mjs';
import { evaluateDeployments } from '../qa/verify-deployment-invariant.mjs';

const git = (repo, ...args) =>
  execFileSync('git', args, {
    cwd: repo,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();

/**
 * A repository with a baseline commit and a descendant that carries a
 * different `src/` tree.
 */
function buildRepository(t) {
  const root = mkdtempSync(path.join(process.env.KNOUX_TEST_TMP || os.tmpdir(), 'knoux-inventory-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const repo = path.join(root, 'repo');
  mkdirSync(path.join(repo, 'src'), { recursive: true });
  git(repo, 'init', '-b', 'main');
  const commit = (message) => {
    git(repo, 'add', '-A');
    git(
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
    return git(repo, 'rev-parse', 'HEAD');
  };

  writeFileSync(path.join(repo, 'src', 'product.txt'), 'the measured product\n');
  const baseline = commit('the measured product');
  writeFileSync(path.join(repo, 'src', 'product.txt'), 'a different product\n');
  const different = commit('a different product');

  return { repo, baseline, different };
}

/** A production deployment built from `sha`. */
const deployment = (uid, sha, overrides = {}) => ({
  uid,
  target: 'production',
  readyState: 'READY',
  readySubstate: 'PROMOTED',
  createdAt: 1700000000000,
  gitSource: { ref: 'main', sha, type: 'github' },
  ...overrides,
});

/**
 * Splits records into pages with a continuous cursor chain, the way the
 * API's own pagination behaves.
 */
const paginate = (records, perPage) => {
  const pages = [];
  for (let index = 0; index < records.length; index += perPage) {
    const slice = records.slice(index, index + perPage);
    const pageNumber = pages.length;
    pages.push({
      cursor: pageNumber === 0 ? null : `cursor-${pageNumber}`,
      next: index + perPage < records.length ? `cursor-${pageNumber + 1}` : null,
      deployments: slice,
    });
  }
  return pages;
};

/** The claim with this label, from a decision. */
const claim = (result, label) => result.claims.find((entry) => entry.label === label);

test('a history of more than fifty records, read to the end, is complete', () => {
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, 'a'.repeat(40)),
  );
  const result = evaluateInventory({ pages: paginate(records, 100) });

  assert.equal(result.ok, true);
  assert.equal(result.counts.pages, 2);
  assert.equal(result.counts.records, 137);
  assert.equal(result.counts.distinct, 137);
  assert.equal(claim(result, 'the deployment inventory reached the end of the deployment history').ok, true);
});

test('a deployment in a middle page is found', () => {
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, 'a'.repeat(40)),
  );
  records[100] = deployment('dpl_in_the_middle', 'b'.repeat(40));

  const result = evaluateInventory({ pages: paginate(records, 100) });
  const found = result.deployments.find((entry) => entry.uid === 'dpl_in_the_middle');

  assert.ok(found, 'the deployment in the middle page was not found');
  assert.equal(found.gitSource.sha, 'b'.repeat(40));
});

test('a deployment on the final page is found', () => {
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, 'a'.repeat(40)),
  );
  records[136] = deployment('dpl_on_the_last_page', 'c'.repeat(40));

  const result = evaluateInventory({ pages: paginate(records, 100) });
  const found = result.deployments.find((entry) => entry.uid === 'dpl_on_the_last_page');

  assert.ok(found, 'the deployment on the final page was not found');
  assert.equal(result.counts.pages, 2);
});

test('a deployment listed on two pages is reported twice and fails', () => {
  const records = Array.from({ length: 120 }, (_, index) =>
    deployment(`dpl_${index}`, 'a'.repeat(40)),
  );
  const pages = paginate(records, 100);
  pages[1].deployments.push(deployment('dpl_0', 'a'.repeat(40)));

  const result = evaluateInventory({ pages });

  assert.equal(result.ok, false);
  assert.equal(claim(result, 'every deployment was listed once').actual, '1');
});

test('a page that was skipped breaks the chain and fails', () => {
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, 'a'.repeat(40)),
  );
  const pages = paginate(records, 100);
  // The second page was requested with a cursor the API never offered.
  pages[1].cursor = 'cursor-nobody-offered';

  const result = evaluateInventory({ pages });

  assert.equal(result.ok, false);
  assert.equal(claim(result, 'the deployment inventory pages form one unbroken chain').actual, '1');
});

test('a document whose first page names a cursor breaks the chain and fails', () => {
  // The first page is the one that was requested with no cursor at all. A
  // document whose first page names one jumped into the middle of the
  // history, and everything older than that jump is missing without
  // anything saying so.
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, 'a'.repeat(40)),
  );
  const pages = paginate(records, 100);
  pages[0].cursor = 'cursor-nobody-offered';

  const result = evaluateInventory({ pages });

  assert.equal(result.ok, false);
  assert.equal(claim(result, 'the deployment inventory pages form one unbroken chain').actual, '1');
});

test('a cursor that stops advancing is not the end of the history', () => {
  // The API keeps offering the same cursor. The history has not ended --
  // the pagination has stalled -- and reporting it as the end is how a
  // truncated inventory comes to look like a complete one.
  const pages = [
    { cursor: null, next: 'cursor-1', deployments: [deployment('dpl_0', 'a'.repeat(40))] },
    { cursor: 'cursor-1', next: 'cursor-1', deployments: [deployment('dpl_1', 'a'.repeat(40))] },
  ];

  const result = evaluateInventory({ pages });

  assert.equal(result.ok, false);
  assert.equal(
    claim(result, 'the deployment inventory reached the end of the deployment history').actual,
    'false',
  );
});

test('a page that could not be read fails the inventory', () => {
  const pages = paginate(
    Array.from({ length: 120 }, (_, index) => deployment(`dpl_${index}`, 'a'.repeat(40))),
    100,
  );

  const result = evaluateInventory({ pages, fetchErrors: ['page 2: the response could not be read'] });

  assert.equal(result.ok, false);
  assert.equal(claim(result, 'every deployment inventory page was read').actual, '1');
});

test('an empty inventory fails', () => {
  const result = evaluateInventory({ pages: [] });

  assert.equal(result.ok, false);
  assert.equal(
    claim(result, 'the deployment inventory holds at least one deployment').actual,
    'false',
  );
  assert.equal(
    claim(result, 'the deployment inventory reached the end of the deployment history').actual,
    'false',
  );
});

test('a complete inventory of matching deployments passes the source invariant', (t) => {
  const { repo, baseline } = buildRepository(t);
  const tree = git(repo, 'rev-parse', `${baseline}:src`);
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, baseline),
  );

  const inventory = evaluateInventory({ pages: paginate(records, 100) });
  const invariant = evaluateDeployments({
    deployments: inventory.deployments,
    baseline,
    tree,
    repo,
  });

  assert.equal(inventory.ok, true);
  assert.equal(invariant.ok, true);
  assert.equal(invariant.counts.covered, 137);
});

test('a deployment carrying a different source fails the invariant over a complete inventory', (t) => {
  const { repo, baseline, different } = buildRepository(t);
  const tree = git(repo, 'rev-parse', `${baseline}:src`);
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, baseline),
  );
  // The wrong source sits on the final page, where a truncated inventory
  // would never have found it.
  records[136] = deployment('dpl_wrong_source', different);

  const inventory = evaluateInventory({ pages: paginate(records, 100) });
  const invariant = evaluateDeployments({
    deployments: inventory.deployments,
    baseline,
    tree,
    repo,
  });

  assert.equal(inventory.ok, true, 'the inventory itself was complete');
  assert.equal(invariant.ok, false);
  assert.equal(invariant.counts.wrongSource, 1);
  assert.equal(
    invariant.claims.find((entry) => entry.label === 'every covered production deployment carries the measured source')
      .actual,
    '1',
  );
});

test('a deployment whose commit cannot be inspected fails the invariant over a complete inventory', (t) => {
  const { repo, baseline } = buildRepository(t);
  const tree = git(repo, 'rev-parse', `${baseline}:src`);
  const records = Array.from({ length: 137 }, (_, index) =>
    deployment(`dpl_${index}`, baseline),
  );
  records[136] = deployment('dpl_uninspectable', '0'.repeat(40));

  const inventory = evaluateInventory({ pages: paginate(records, 100) });
  const invariant = evaluateDeployments({
    deployments: inventory.deployments,
    baseline,
    tree,
    repo,
  });

  assert.equal(inventory.ok, true, 'the inventory itself was complete');
  assert.equal(invariant.ok, false);
  assert.equal(invariant.counts.uninspectable, 1);
  assert.equal(
    invariant.claims.find((entry) => entry.label === "every production deployment's commit could be inspected")
      .actual,
    '1',
  );
});

test('a preview deployment is not a production deployment', () => {
  const records = [
    deployment('dpl_production', 'a'.repeat(40)),
    deployment('dpl_preview', 'a'.repeat(40), { target: 'preview' }),
  ];

  const result = evaluateInventory({ pages: paginate(records, 100) });

  assert.equal(result.counts.production, 1);
  assert.equal(result.counts.productionFromMain, 1);
});
