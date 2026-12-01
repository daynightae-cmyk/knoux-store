import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postcss from 'postcss';
import { root } from './helpers.mjs';

/**
 * Route 03 has a typography contract.
 *
 * The engineering archive is the densest reading surface on the site: seven
 * dossiers, each repeating the same headings and the same two-to-six
 * repository paths, two relationship chips and two actions. It shipped as one
 * repeated monospace block — a 9px mono label, a 12px mono chip for a product
 * name, a 12px mono footer link, a 9px mono repository path — so a visitor
 * scanning the stack met the same texture seven times and could not read any
 * of it.
 *
 * Two voices now exist, and which one a piece of text gets is decided by what
 * the text *is*:
 *
 *   prose      something a visitor reads as language: a label, a relationship,
 *              an action, a counter, a record readout. It uses the sans stack.
 *   identifier something that is literally machine-readable: a repository
 *              path, a system code. It keeps the monospace voice.
 *
 * This file reads the route's CSS module through PostCSS rather than through
 * a regular expression. A regex over a stylesheet cannot tell a rule from a
 * mention of a rule inside a comment, cannot resolve a shorthand, and
 * silently passes whenever the selector it was told to look for is spelled
 * slightly differently. A real parse gives the real declaration.
 *
 * The floor is declared per surface, not as one number for everything. An
 * uppercase letterspaced section label reads at 12px — that is a label. A
 * link a visitor aims at, or a path they compare character by character,
 * needs more. The check is scoped to the surfaces that render reading text;
 * it does not sweep every `font-size` in the file in order to call some
 * decorative index "unreadable body copy".
 */

const modulePath = join(root, 'src', 'app', 'engineering', 'engineering.module.css');
const source = readFileSync(modulePath, 'utf8');
const sheet = postcss.parse(source, { from: modulePath });

/**
 * Every declaration that applies to `selector`, in source order.
 *
 * Rules inside a media query are included: the responsive rules are part of
 * the contract, and a floor that only holds on one side of a breakpoint is
 * not a floor.
 */
function declarationsFor(selector) {
  const found = [];
  sheet.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return;
    rule.walkDecls((decl) => {
      found.push({ property: decl.prop, value: decl.value, parent: rule.parent });
    });
  });
  return found;
}

/**
 * The last declaration of `property` for `selector`, which is the one a
 * browser applies once every rule has been considered.
 */
function effective(selector, property) {
  const matches = declarationsFor(selector).filter((decl) => decl.property === property);
  return matches.length ? matches[matches.length - 1].value : null;
}

/** The numeric lower bound of a font size, in pixels. */
function lowerBound(value) {
  if (!value) return null;
  const raw = value.trim();
  // `clamp(min, preferred, max)` and `min(a, b)` are fluid: the first
  // argument is what a narrow screen receives, so that is the number that has
  // has to clear the floor.
  const fluid = raw.match(/^(?:clamp|min)\(\s*([0-9.]+)px/i);
  if (fluid) return Number.parseFloat(fluid[1]);
  const fixed = raw.match(/^([0-9.]+)px/i);
  return fixed ? Number.parseFloat(fixed[1]) : null;
}

/**
 * The reading surfaces of one dossier, and the floor each one has to clear.
 *
 * The key is the CSS selector; the value is `[floorPx, voice]`, where voice
 * is `sans` for prose and `mono` for an identifier.
 */
const SURFACES = {
  '.dossiers :global(.label)': [12, 'sans'],
  '.dossiers :global(.engineering-dossier__code)': [12, 'mono'],
  '.dossiers :global(.engineering-dossier__head .engineering-dossier__readout)': [13, 'sans'],
  '.dossiers :global(.archive-context__counter)': [12, 'sans'],
  '.dossiers :global(.engineering-dossier__relations a)': [13, 'sans'],
  '.dossiers :global(.engineering-dossier__footer a)': [13, 'sans'],
  '.dossiers :global(.engineering-dossier__evidence code)': [13, 'mono'],
  '.dossiers :global(.engineering-dossier__grid li)': [15, 'sans'],
  '.dossiers :global(.engineering-dossier__evidence li)': [15, 'sans'],
  '.dossiers :global(.engineering-context-nav a)': [14, 'sans'],
  '.dossiers :global(.engineering-context-nav a span)': [12, 'mono'],
};

test('every dossier reading surface declares a size that clears its floor', () => {
  const failures = [];

  for (const [selector, [floor]] of Object.entries(SURFACES)) {
    const value = effective(selector, 'font-size');
    if (value === null) {
      failures.push(`${selector}: no font-size is declared for this selector`);
      continue;
    }
    const size = lowerBound(value);
    if (size === null) {
      failures.push(`${selector}: font-size "${value}" is not a size this check can read`);
      continue;
    }
    if (size < floor) {
      failures.push(`${selector}: font-size is ${size}px, below its ${floor}px floor`);
    }
  }

  assert.deepEqual(failures, [], `\n  ${failures.join('\n  ')}\n`);
});

test('prose uses the sans stack and identifiers keep the monospace voice', () => {
  const failures = [];

  for (const [selector, [, voice]] of Object.entries(SURFACES)) {
    const value = effective(selector, 'font-family');
    if (value === null) {
      // A surface that declares no family inherits the one its cascade gives
      // it, and the base sheet is the authority for that. This check only
      // speaks about voices the route deliberately assigns.
      continue;
    }
    const expected = voice === 'mono' ? 'var(--mono)' : 'var(--sans)';
    if (value !== expected) {
      failures.push(`${selector}: font-family is "${value}", expected "${expected}"`);
    }
  }

  assert.deepEqual(failures, [], `\n  ${failures.join('\n  ')}\n`);
});

test('the route never sets reading text below 11px, whatever the voice', () => {
  /**
   * Scoped to the route's own module and to declarations that set a size on
   * an element that renders text.
   *
   * This is deliberately not a blanket scan of every `font-size` in the file.
   * A stylesheet contains sizes for things that are not prose — a rule's
   * decorative rule thickness, a counter ornament, a metric label that is
   * `aria-hidden` — and a blanket scan reports those as unreadable body
   * copy, which is both wrong and the kind of failure that teaches people to
   * ignore the check. What is checked here is the set of selectors that
   * render text a visitor reads or compares.
   */
  const failures = [];

  for (const selector of Object.keys(SURFACES)) {
    for (const decl of declarationsFor(selector)) {
      if (decl.property !== 'font-size') continue;
      const size = lowerBound(decl.value);
      if (size !== null && size < 11) {
        failures.push(`${selector}: ${decl.value} is below 11px`);
      }
    }
  }

  assert.deepEqual(failures, [], `\n  ${failures.join('\n  ')}\n`);
});

test('the route speaks with one palette authority', () => {
  // A second `:root` on a route sheet silently overrides the base tokens for
  // that route, which is the failure the design-token suite was written about.
  const roots = [];
  sheet.walkRules((rule) => {
    if (rule.selectors.some((selector) => selector.trim() === ':root')) roots.push(rule);
  });
  assert.equal(roots.length, 0, 'a route module must not redeclare :root');
});

test('the route module has no duplicated breakpoint', () => {
  /**
   * Two blocks for the same breakpoint is not a style choice: the second one
   * silently overrides the first for every property it mentions, and a
   * reader has to diff two distant blocks to discover it. One block per
   * breakpoint, with one rule per selector inside it.
   */
  const media = new Map();
  sheet.walkAtRules('media', (atRule) => {
    const condition = atRule.params.trim().replace(/\s+/g, ' ');
    if (!media.has(condition)) media.set(condition, []);
    media.get(condition).push(atRule);
  });

  const failures = [];
  for (const [condition, blocks] of media) {
    if (blocks.length > 1) {
      failures.push(`@media ${condition} appears ${blocks.length} times`);
    }
    const seen = new Map();
    for (const block of blocks) {
      for (const rule of block.nodes ?? []) {
        if (rule.type !== 'rule') continue;
        for (const selector of rule.selectors) {
          const key = selector.trim();
          if (seen.has(key)) {
            failures.push(`@media ${condition}: "${key}" is declared twice`);
          }
          seen.set(key, true);
        }
      }
    }
  }

  assert.deepEqual(failures, [], `\n  ${failures.join('\n  ')}\n`);
});

test('the route module has no duplicated selector outside a breakpoint', () => {
  /**
   * The same check for the top level of the sheet. Two rules for one selector
   * outside a media query are a redefinition, and the later one wins for the
   * properties it mentions while the earlier one survives for the rest.
   */
  const seen = new Map();
  const failures = [];

  sheet.each((node) => {
    if (node.type !== 'rule') return;
    for (const selector of node.selectors) {
      const key = selector.trim();
      if (seen.has(key)) failures.push(`"${key}" is declared twice`);
      seen.set(key, true);
    }
  });

  assert.deepEqual(failures, [], `\n  ${failures.join('\n  ')}\n`);
});
