// Decides the production-deployment source-integrity invariant.
//
//   node qa/verify-deployment-invariant.mjs \
//     --deployments <inventory.json> --baseline <sha> --tree <src-tree-sha>
//
// The property:
//
//   Every production deployment built from `main` since the baseline commit
//   carries the product source that was measured.
//
// The baseline is a commit whose `src/` tree is the source that was measured;
// the tree is that tree's object id. A deployment is covered by the property
// when its commit contains the baseline. The deployments built before the
// baseline are history: they carry older source on purpose, and the property
// does not claim anything about them.
//
// Why this is a program of its own rather than a block inside the report
// verifier: the thing that decides the property is a list of deployments, and
// a decision that takes a list as input can be tested against a list that has
// been deliberately broken. A verifier that has never been shown to fail is
// not known to be a verifier. `tests/deployment-invariant.test.mjs` hands it
// one deployment with the wrong source and one with a commit nobody can
// inspect, and requires both to fail.
//
// Two rules shape the implementation:
//
//   1. Nothing is cleared by omission. A deployment whose commit cannot be
//      inspected is not "probably fine" -- it is uninspectable, and an
//      uninspectable deployment fails the check. The earlier version of this
//      logic dropped any deployment whose commit was missing from the local
//      clone, because `git merge-base --is-ancestor` fails for an unknown
//      commit and for a known non-descendant alike, and it treated the two
//      failures as the same answer. They are not: one means "not covered",
//      the other means "cannot tell".
//
//   2. No count is a threshold. The counts are printed as evidence. A new
//      deployment must not require a constant to change, in this program or
//      in the report that quotes it.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';

const ROOT = process.cwd();

/**
 * Runs git and returns its output, or null when the command failed.
 *
 * A failed git command is not an error here: "this commit does not exist" and
 * "this commit is not a descendant" are both answers, and the caller has to
 * be able to tell them apart, so the failure is the return value rather than
 * an exception.
 */
const git = (repo, args, options = {}) => {
  try {
    return execFileSync('git', args, {
      cwd: repo,
      encoding: 'utf8',
      maxBuffer: 128 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
      ...options,
    });
  } catch {
    return null;
  }
};

/** Whether a commit exists in the repository. */
const commitExists = (repo, sha) =>
  Boolean(sha) && git(repo, ['cat-file', '-e', `${sha}^{commit}`]) !== null;

/** Whether `sha` contains `baseline` -- that is, whether it is a descendant. */
const contains = (repo, baseline, sha) => {
  if (!baseline || !sha) return false;
  return git(repo, ['merge-base', '--is-ancestor', baseline, sha]) !== null;
};

/**
 * The object id of the `src/` tree at a commit.
 *
 * Null when the commit has no `src/` directory. That is deliberately not the
 * same as "the tree is empty": a covered deployment whose commit has no
 * product source is a covered deployment carrying the wrong source.
 */
const srcTree = (repo, sha) => {
  if (!sha) return null;
  const out = git(repo, ['rev-parse', '--verify', `${sha}:src`]);
  if (out === null) return null;
  const first = out.trim().split(/\r?\n/)[0]?.trim();
  return first ? first : null;
};

/**
 * The git facts about a commit, asked once.
 *
 * Every answer here is a property of the commit, not of the deployment that
 * points at it, and a deployment history points at the same commit many
 * times over: a project with seven merges has seven distinct source commits
 * across dozens of deployments. Asking git three times per deployment --
 * once per question -- made a hundred-and-thirty-record synthetic history
 * cost four hundred git processes and twenty seconds. The cache turns that
 * into three processes per distinct commit.
 *
 * The cache is per decision, not per process, so it can never answer for a
 * repository it has not looked at.
 */
const commitFacts = (repo, sha, cache) => {
  if (!sha) return { known: false, tree: null };
  const cached = cache.get(sha);
  if (cached) return cached;
  const known = commitExists(repo, sha);
  const facts = { known, tree: known ? srcTree(repo, sha) : null };
  cache.set(sha, facts);
  return facts;
};

/**
 * Asks the remote for a commit that is missing locally.
 *
 * Used only when `--resolve-unknown` is given. A failure here is not fatal:
 * the commit stays unknown, and an unknown commit fails the check.
 */
const fetchCommit = (repo, sha) => {
  git(repo, ['fetch', '--no-tags', '--quiet', 'origin', sha], { timeout: 60_000 });
  return commitExists(repo, sha);
};

/**
 * Decides the invariant against a list of deployments.
 *
 * @param {object} options
 * @param {object[]} options.deployments  the Vercel deployment records.
 * @param {string} options.baseline       the commit whose source was measured.
 * @param {string} options.tree           the object id of that commit's `src/` tree.
 * @param {string} [options.repo]         the repository to resolve commits in.
 * @param {boolean} [options.resolveUnknown] ask the remote for a missing commit.
 */
export function evaluateDeployments({
  deployments = [],
  baseline,
  tree,
  repo = ROOT,
  resolveUnknown = false,
}) {
  const claims = [];
  const record = (label, expected, actual, note) =>
    claims.push({
      label,
      expected: String(expected),
      actual: String(actual),
      note,
      ok: String(expected) === String(actual),
    });

  const baselineKnown = commitExists(repo, baseline);
  record(
    'the baseline commit could be inspected',
    'true',
    String(baselineKnown),
    'git cat-file -e on the baseline',
  );

  const production = (deployments || []).filter(
    (deployment) => deployment && deployment.target === 'production',
  );

  // A production deployment that was not built from `main` is outside the
  // property's scope, and a production deployment with no recorded source at
  // all cannot be inside it either. Both are counted as uncovered, because
  // "not covered" is exactly the thing that must not happen quietly.
  const uncovered = production.filter(
    (deployment) => !deployment.gitSource || deployment.gitSource.ref !== 'main',
  );

  const covered = [];
  const history = [];
  const uninspectable = [];
  const wrongSource = [];

  // The commit facts and the ancestry answers are cached for this decision.
  // A deployment history names the same commit repeatedly, and git does not
  // need to be asked the same question twice.
  const facts = new Map();
  const ancestry = new Map();

  for (const deployment of production) {
    if (!deployment.gitSource || deployment.gitSource.ref !== 'main') continue;
    const sha = deployment.gitSource.sha;

    if (!sha) {
      uninspectable.push({ uid: deployment.uid, sha: null, reason: 'no recorded commit' });
      continue;
    }

    let known = commitFacts(repo, sha, facts).known;
    if (!known && resolveUnknown) {
      known = fetchCommit(repo, sha);
      // The fetch may have brought the commit in, so the cached answer for
      // it is stale and has to go.
      facts.delete(sha);
      ancestry.delete(sha);
    }
    if (!known) {
      uninspectable.push({ uid: deployment.uid, sha, reason: 'the commit is not in the repository' });
      continue;
    }

    // Without an inspectable baseline there is no way to tell a covered
    // deployment from a historical one, so nothing can be cleared.
    if (!baselineKnown) {
      uninspectable.push({ uid: deployment.uid, sha, reason: 'the baseline could not be inspected' });
      continue;
    }

    if (!ancestry.has(sha)) {
      ancestry.set(sha, contains(repo, baseline, sha));
    }
    if (!ancestry.get(sha)) {
      history.push({ uid: deployment.uid, sha });
      continue;
    }

    const deployed = commitFacts(repo, sha, facts).tree;
    covered.push({ uid: deployment.uid, sha, tree: deployed });
    if (deployed !== tree) {
      wrongSource.push({ uid: deployment.uid, sha, tree: deployed });
    }
  }

  record(
    'the deployment inventory was read',
    'true',
    String((deployments || []).length > 0),
    'the inventory handed to this program',
  );
  record(
    'every production deployment was built from main',
    0,
    uncovered.length,
    'a production deployment from another ref is not covered by the invariant',
  );
  record(
    "every production deployment's commit could be inspected",
    0,
    uninspectable.length,
    'an uninspectable commit cannot be cleared',
  );
  record(
    'the invariant covers at least one production deployment',
    'true',
    String(covered.length >= 1),
    'the property must cover something',
  );
  record(
    'every covered production deployment carries the measured source',
    0,
    wrongSource.length,
    "the src/ tree object of the deployment's commit",
  );

  return {
    ok: claims.every((claim) => claim.ok),
    claims,
    counts: {
      deployments: (deployments || []).length,
      production: production.length,
      covered: covered.length,
      history: history.length,
      uncovered: uncovered.length,
      uninspectable: uninspectable.length,
      wrongSource: wrongSource.length,
    },
    details: { covered, history, uncovered, uninspectable, wrongSource },
  };
}

const argument = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  const value = process.argv[index + 1];
  return value === undefined ? fallback : value;
};

const flag = (name) => process.argv.includes(name);

const main = () => {
  const path = argument('--deployments');
  if (!path) {
    console.error('usage: node qa/verify-deployment-invariant.mjs --deployments <file> --baseline <sha> --tree <sha>');
    process.exitCode = 2;
    return;
  }
  const parsed = JSON.parse(readFileSync(path, 'utf8'));
  const deployments = Array.isArray(parsed) ? parsed : parsed.deployments || [];

  const result = evaluateDeployments({
    deployments,
    baseline: argument('--baseline'),
    tree: argument('--tree'),
    repo: argument('--repo', ROOT),
    resolveUnknown: flag('--resolve-unknown'),
  });

  for (const claim of result.claims) {
    const mark = claim.ok ? 'ok  ' : 'FAIL';
    console.log(
      `${mark}  ${claim.label.padEnd(62)} expected=${claim.expected}  actual=${claim.actual}  (${claim.note})`,
    );
  }
  console.log('');
  const counts = result.counts;
  console.log(
    `deployments: ${counts.deployments}   production: ${counts.production}   covered: ${counts.covered}   ` +
      `history: ${counts.history}   uncovered: ${counts.uncovered}   uninspectable: ${counts.uninspectable}   ` +
      `wrong source: ${counts.wrongSource}`,
  );

  // The result is written to a file as well as printed, so that a caller
  // which has to turn the decision into its own claims -- the report
  // verifier -- reads a document rather than scraping prose.
  const out = argument('--out');
  if (out) {
    writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  }
  if (flag('--json')) {
    console.log(JSON.stringify(result, null, 2));
  }
  if (!result.ok) process.exitCode = 1;
};

if (process.argv[1] && process.argv[1].endsWith('verify-deployment-invariant.mjs')) {
  main();
}
