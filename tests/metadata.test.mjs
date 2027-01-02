import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { enableTypeScriptResolution } from './load.mjs';
import { root } from './helpers.mjs';

enableTypeScriptResolution();

const { normalizePageTitle, formatBrandedTitle, pageMetadata } = await import('../src/lib/metadata.ts');

/*
 * The root layout is read as source, not imported.
 *
 * `layout.tsx` is JSX, which the test resolver does not execute, and importing
 * it would drag the whole shell (fonts, providers, atmosphere) into a unit
 * test. The one fact needed here is the declared template — and reading it
 * from the real file is what proves that file still declares it.
 */
const layoutSource = readFileSync(join(root, 'src', 'app', 'layout.tsx'), 'utf8');
const templateMatch = layoutSource.match(/template:\s*'([^']*%s[^']*)'/);
if (!templateMatch) throw new Error('src/app/layout.tsx no longer declares a title template');
const rootTemplate = templateMatch[1];

function applyRootTemplate(metaTitle) {
  if (!metaTitle) throw new Error('pageMetadata returned no title');
  if (typeof metaTitle === 'object' && 'absolute' in metaTitle) return metaTitle.absolute;
  return rootTemplate.replace('%s', String(metaTitle));
}

function collectFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) results.push(...collectFiles(full));
    else results.push(full);
  }
  return results;
}

test('normalizePageTitle strips trailing KNOuX brand suffixes without altering core titles', () => {
  assert.equal(normalizePageTitle('Digital Headquarters'), 'Digital Headquarters');
  assert.equal(normalizePageTitle('About — KNOuX'), 'About');
  assert.equal(normalizePageTitle('About - KNOuX'), 'About');
  assert.equal(normalizePageTitle('About | KNOuX'), 'About');
  assert.equal(normalizePageTitle('About — KNOuX — KNOuX'), 'About');
  assert.equal(normalizePageTitle('لوحة القيادة — KNOuX'), 'لوحة القيادة');
  assert.equal(normalizePageTitle('KX Private VPN — Android WireGuard client'), 'KX Private VPN — Android WireGuard client');
});

test('pageMetadata produces single-branded rendered titles with root layout template and social cards', () => {
  const cases = [
    ['Digital Headquarters', 'Digital Headquarters — KNOuX'],
    ['About — KNOuX', 'About — KNOuX'],
    ['Welcome to KNOUX STORE', 'Welcome to KNOUX STORE — KNOuX'],
    ['استوديو ووردبريس', 'استوديو ووردبريس — KNOuX'],
    ['استوديو ووردبريس — KNOuX', 'استوديو ووردبريس — KNOuX'],
  ];

  for (const [input, expected] of cases) {
    const meta = pageMetadata(input, 'Test description', '/test');
    const rendered = applyRootTemplate(meta.title);
    assert.equal(rendered, expected);
    assert.equal(rendered.match(/KNOuX/gi)?.length ?? 0, expected.includes('KNOUX STORE') ? 2 : 1);
    assert.equal(meta.openGraph?.title, expected);
    assert.equal(meta.twitter?.title, expected);
    assert.equal(meta.alternates?.canonical, 'https://knoux.store/test');
    assert.equal(meta.description, 'Test description');
  }
});

test('bare KNOuX title uses absolute metadata so root template does not produce KNOuX — KNOuX', () => {
  const meta = pageMetadata('KNOuX', 'Brand root', '/');
  assert.deepEqual(meta.title, { absolute: 'KNOuX' });
  assert.equal(applyRootTemplate(meta.title), 'KNOuX');
  assert.equal(meta.openGraph?.title, 'KNOuX');
  assert.equal(meta.twitter?.title, 'KNOuX');
  assert.equal(formatBrandedTitle('KNOuX — KNOuX'), 'KNOuX');
});

test('every pageMetadata caller file in src/app/ is accounted for and avoids duplicate suffix', () => {
  const appFiles = collectFiles(join(root, 'src', 'app')).filter((file) => file.endsWith('page.tsx'));
  const callers = appFiles.filter((file) => readFileSync(file, 'utf8').includes('pageMetadata'));
  // 60 routes name themselves through the shared helper - the 22 static pages,
  // the five `[slug]` routes that build their metadata from the record, the
  // five Proof Lab surfaces (the public gate at /proof-lab, the workspace and its
  // new/run routes, and the run record), the store order lookup page, the
  // Build V2 workspace launcher (/build/v2), and the Build destination pages
  // given their own title and canonical by the 2027-01-02 metadata pass
  // (owner-delegated execution doc, task 1.6).
  // The number is pinned so that adding a caller is a reviewed event rather than an accident.
  assert.equal(callers.length, 60);
  for (const file of callers) {
    const content = readFileSync(file, 'utf8');
    assert.doesNotMatch(content, /— KNOuX — KNOuX/, `${file} hard-codes a doubled brand`);
  }
});
