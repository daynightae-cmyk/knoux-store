// Decides whether a paged deployment inventory is the whole history.
//
//   node qa/deployment-inventory.mjs --pages <pages.json> --out <decision.json>
//                            [--inventory-out <inventory.json>]
//
// The Vercel deployments API answers one page at a time. Its response
// carries `pagination.count`, `pagination.next` and `pagination.prev`, and
// **no total**: the number of deployments a project has is not a number the
// provider states, it is the sum of every page. A caller that reads one
// page has read a window, not the history.
//
// That distinction is the whole point of this program. An earlier version
// of the report verifier asked for the fifty most recent deployments,
// treated that window as the project's history, and reported a
// comprehensive-looking verdict over it. It was right by luck -- the API
// answers newest first, so the window happened to contain the deployments
// the property covers -- and it would have been wrong the moment the
// interesting deployment moved out of the window.
//
// This program takes the pages that were read and decides whether they
// are the whole history:
//
//   - the last page must offer no next cursor. A cursor that stops
//     advancing is a pagination failure, not the end of the history, and
//     the two must never be confused. The earlier verifier treated them
//     as the same answer, which is the same class of mistake as treating
//     an unknown commit as a non-descendant.
//   - every page's next cursor must be the cursor the following page was
//     actually requested with, or a page was skipped.
//   - every page must have been read.
//   - no deployment may be listed twice.
//
// It is a program of its own, and it takes its input as a document,
// because the alternative -- trusting the shape of the response -- is how
// the fifty-deployment window came to look like a complete inventory.
//
// The decision is deliberately separate from the source-integrity
// invariant in `qa/verify-deployment-invariant.mjs`. One answers "did I
// read the whole history?", the other answers "does every deployment in
// it carry the product source that was measured?". A deployment that the
// invariant discovers must not need a smoke test committed for it, and a
// deployment the inventory failed to discover must never be reported as
// covered.

import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';

/**
 * The fields of a deployment record that anything downstream reads. The
 * API's own record carries the project's settings for every deployment --
 * kilobytes per deployment, hundreds of deployments -- and nothing here
 * needs them.
 */
const KEPT_FIELDS = ['uid', 'target', 'readyState', 'readySubstate', 'createdAt', 'gitSource'];

/** A deployment record reduced to the fields the checks read. */
const pick = (deployment) => {
  const kept = {};
  for (const field of KEPT_FIELDS) {
    if (deployment[field] !== undefined) kept[field] = deployment[field];
  }
  return kept;
};

/**
 * Decides whether the pages that were read are the whole deployment
 * history.
 *
 * @param {object} options
 * @param {object[]} options.pages        the pages, in the order they were read
 * @param {string[]} [options.fetchErrors] the pages that could not be read
 */
export function evaluateInventory({ pages = [], fetchErrors = [] } = {}) {
  const claims = [];
  const record = (label, expected, actual, note) =>
    claims.push({
      label,
      expected: String(expected),
      actual: String(actual),
      note,
      ok: String(expected) === String(actual),
    });

  const pageList = Array.isArray(pages) ? pages : [];
  const errors = Array.isArray(fetchErrors) ? fetchErrors : [];

  record(
    'every deployment inventory page was read',
    0,
    errors.length,
    'a page that could not be read leaves the history incomplete',
  );

  // The chain. The cursor the API handed out must be the cursor the next
  // page was requested with. If it is not, a page was skipped -- and a
  // skipped page can hold the one deployment the verdict depends on.
  //
  // The chain has a start as well as a middle. The first page is the one
  // that was requested with no cursor at all; a document whose first page
  // names a cursor jumped into the middle of the history, and everything
  // older than that jump is missing without anything saying so.
  const gaps = [];
  if (pageList.length && pageList[0].cursor !== null && pageList[0].cursor !== undefined) {
    gaps.push({ afterPage: 0, offered: null, requested: pageList[0].cursor });
  }
  for (let index = 0; index + 1 < pageList.length; index += 1) {
    const offered = pageList[index].next;
    const requested = pageList[index + 1].cursor;
    if (offered === null || offered === undefined || String(offered) !== String(requested)) {
      gaps.push({ afterPage: index + 1, offered: offered ?? null, requested: requested ?? null });
    }
  }
  record(
    'the deployment inventory pages form one unbroken chain',
    0,
    gaps.length,
    'the first page names no cursor, and each cursor the API offered is the cursor the next page was requested with',
  );

  // The end of the history. Only the absence of a next cursor means it.
  // A cursor that stopped advancing, or a page limit that was reached
  // while the API was still offering more, is an incomplete inventory and
  // must not be reported as a complete one.
  const last = pageList.length ? pageList[pageList.length - 1] : null;
  const ended = Boolean(last) && (last.next === null || last.next === undefined);
  record(
    'the deployment inventory reached the end of the deployment history',
    'true',
    String(ended),
    'the API stops offering a next cursor when there is nothing left',
  );

  // The deployments themselves.
  const deployments = [];
  const seen = new Set();
  let duplicates = 0;
  let withoutId = 0;
  for (const page of pageList) {
    for (const item of page?.deployments || []) {
      if (!item || item.uid === undefined || item.uid === null || item.uid === '') {
        withoutId += 1;
        continue;
      }
      if (seen.has(item.uid)) {
        duplicates += 1;
        continue;
      }
      seen.add(item.uid);
      deployments.push(pick(item));
    }
  }
  record('every deployment in the inventory has an id', 0, withoutId, 'the deployment id');
  record('every deployment was listed once', 0, duplicates, 'the deployment ids in the inventory');
  record(
    'the deployment inventory holds at least one deployment',
    'true',
    String(deployments.length > 0),
    'the inventory that was read',
  );

  const production = deployments.filter((deployment) => deployment.target === 'production');
  const fromMain = production.filter(
    (deployment) => deployment.gitSource && deployment.gitSource.ref === 'main',
  );

  return {
    ok: claims.every((claim) => claim.ok),
    claims,
    counts: {
      pages: pageList.length,
      records: pageList.reduce((total, page) => total + (page?.deployments?.length || 0), 0),
      distinct: deployments.length,
      duplicates,
      withoutId,
      production: production.length,
      productionFromMain: fromMain.length,
      gaps: gaps.length,
      fetchErrors: errors.length,
    },
    deployments,
    details: { gaps, errors },
  };
}

/**
 * Decides what ONE API response means.
 *
 * This is the rule that the reader used to apply in its own code, where
 * nothing could test it. It is the same rule the completeness decision
 * above applies to the pages as a whole, one page at a time:
 *
 *   Only the ABSENCE of a next cursor means the end of the history.
 *
 * The absence of a next cursor and the absence of pagination metadata are
 * not the same answer, and the reader used to confuse them: it read
 * `response.pagination.next`, and a response with no `pagination` object at
 * all produced the same `null` as a final page, so a malformed response
 * ended the read and the inventory claimed to be the whole history. That
 * is the fail-open path this program exists to close, and it was open
 * even after the completeness decision was extracted -- the decision was
 * sound and the reader was feeding it a lie.
 *
 * What the API actually sends, which the rule has to match:
 *
 *   - the cursor is a NUMBER -- an epoch-millisecond timestamp -- on the
 *     pages that have one, and a STRING would be just as acceptable;
 *   - the final page carries `"next": null`. The key is present and its
 *     value is null, which says the same thing as the key being absent:
 *     the API is offering no cursor;
 *   - the pagination object is always there, with `count` and `prev`.
 *
 * So a response is usable when it carries a deployment list and a
 * pagination object. A pagination object whose `next` is absent or null
 * ends the history. A `next` that is a number or a non-empty string is
 * the cursor to ask for next. A `next` that is a boolean, an object, an
 * array or an empty string is not a cursor, and a cursor that is not a
 * cursor ends nothing.
 *
 * The cursor is handed back as text. The API's own cursor is a number,
 * and a number that happens to be zero is falsy in the reader's
 * conditionals -- so a cursor that was passed through unchanged could be
 * dropped from the request, and the read would silently restart at the
 * first page instead of advancing.
 *
 * @param {unknown} response the parsed API response
 * @returns {{ok: boolean, next: string|null, reason: string|null, deployments: object[]}}
 */
export function decidePage(response) {
  const fail = (reason) => ({ ok: false, next: null, reason, deployments: [] });

  if (!response || typeof response !== 'object' || Array.isArray(response)) {
    return fail('the API did not answer with a deployment list');
  }
  if (!Array.isArray(response.deployments)) {
    return fail('the API did not answer with a deployment list');
  }

  const hasPagination =
    Object.prototype.hasOwnProperty.call(response, 'pagination') &&
    response.pagination !== null &&
    response.pagination !== undefined &&
    typeof response.pagination === 'object' &&
    !Array.isArray(response.pagination);
  if (!hasPagination) {
    return fail('the API did not answer with pagination metadata');
  }

  const deployments = response.deployments
    .filter((item) => item && typeof item === 'object')
    .map(pick);

  if (!Object.prototype.hasOwnProperty.call(response.pagination, 'next')) {
    // The API stops offering a cursor when there is nothing left. This --
    // and only this -- is the end of the history.
    return { ok: true, next: null, reason: null, deployments };
  }

  const next = response.pagination.next;
  if (next === null || next === undefined) {
    // The final page names a cursor and gives it as null. That is the API
    // offering no cursor, which is the end of the history.
    return { ok: true, next: null, reason: null, deployments };
  }

  if (typeof next === 'number') {
    if (!Number.isFinite(next)) {
      return fail('the API answered with a next cursor that is not a cursor');
    }
    return { ok: true, next: String(next), reason: null, deployments };
  }

  if (typeof next === 'string' && next.trim() !== '') {
    return { ok: true, next, reason: null, deployments };
  }

  return fail('the API answered with a next cursor that is not a cursor');
}

const argument = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  const value = process.argv[index + 1];
  return value === undefined ? fallback : value;
};

const main = () => {
  // The single-page mode. The reader hands over one raw response and gets
  // back the verdict and the cursor to ask for next. The verdict is in the
  // JSON, not in the exit code, so a caller never has to read a failure
  // out of a process's status.
  const pagePath = argument('--decide-page');
  if (pagePath) {
    let response = null;
    let readable = true;
    try {
      response = JSON.parse(readFileSync(pagePath, 'utf8'));
    } catch {
      readable = false;
    }
    const decision = readable
      ? decidePage(response)
      : {
          ok: false,
          next: null,
          reason: 'the API did not answer with a deployment list',
          deployments: [],
        };
    console.log(JSON.stringify(decision));
    return;
  }

  const pagesPath = argument('--pages');
  if (!pagesPath) {
    console.error(
      'usage: node qa/deployment-inventory.mjs --pages <file> --out <file> [--inventory-out <file>]' +
        '\n       node qa/deployment-inventory.mjs --decide-page <file>',
    );
    process.exitCode = 2;
    return;
  }
  const parsed = JSON.parse(readFileSync(pagesPath, 'utf8'));
  const result = evaluateInventory({
    pages: parsed.pages,
    fetchErrors: parsed.fetchErrors,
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
    `pages: ${counts.pages}   records: ${counts.records}   distinct: ${counts.distinct}   ` +
      `duplicates: ${counts.duplicates}   without an id: ${counts.withoutId}   ` +
      `production: ${counts.production}   production from main: ${counts.productionFromMain}   ` +
      `gaps: ${counts.gaps}   unreadable pages: ${counts.fetchErrors}`,
  );

  const out = argument('--out');
  if (out) writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  const inventoryOut = argument('--inventory-out');
  if (inventoryOut) {
    writeFileSync(
      inventoryOut,
      `${JSON.stringify({ deployments: result.deployments }, null, 2)}\n`,
      'utf8',
    );
  }
  if (!result.ok) process.exitCode = 1;
};

if (process.argv[1] && process.argv[1].endsWith('deployment-inventory.mjs')) {
  main();
}
