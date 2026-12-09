import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './helpers.mjs';

const welcome = readFileSync(join(root, 'src/components/wordpress/WordPressWelcome.tsx'), 'utf8');
const studio = readFileSync(join(root, 'src/components/wordpress/WordPressStudio.tsx'), 'utf8');
const journeys = readFileSync(join(root, 'src/components/wordpress/WordPressJourneys.ts'), 'utf8');
const welcomeCss = readFileSync(join(root, 'src/components/wordpress/wordpress-welcome.module.css'), 'utf8');

test('WordPressWelcome renders FEATURES Arabic labels when Arabic is active and keeps bilingual arrival heading', () => {
  assert.match(welcome, /<b lang=\{ar \? 'ar' : undefined\}>\{ar \? item\.ar : item\.title\}<\/b>/);
  assert.match(welcome, /aria-label=\{ar \? 'وجهات ووردبريس' : 'WordPress destinations'\}/);
  assert.match(welcome, /aria-label=\{ar \? 'اختصارات الاستوديو' : 'Studio shortcuts'\}/);
  // Intentional bilingual arrival header preserved:
  assert.match(welcome, /ARRIVAL EXPERIENCE<\/h1>/);
  assert.match(welcome, /<p className=\{s\.arabic\} lang="ar">بوابة الدخول إلى الاستوديو<\/p>/);
});

test('WordPressStudio localizes JOURNEYS rail labels and headings without losing active state', () => {
  // The journey metadata lives in its own lightweight module so the arrival
  // shell and the lazy Studio share one source of truth.
  assert.match(journeys, /\{ id: 'arrival', code: '01', label: 'Arrival', ar: '[^']+' \}/);
  assert.match(studio, /const label = t\(entry\.label, entry\.ar\);/);
  assert.match(studio, /t\(journey\.label, journey\.ar\)/);
  assert.match(studio, /aria-pressed=\{entry\.id === active\}/);
});

test('WordPress welcome CSS uses logical inline borders and mirrors arrows in RTL', () => {
  assert.match(welcomeCss, /border-inline-start:/);
  assert.match(welcomeCss, /:global\(\[dir='rtl'\]\) \.enter i/);
});
