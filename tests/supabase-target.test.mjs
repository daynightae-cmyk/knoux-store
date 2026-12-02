import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './helpers.mjs';

/**
 * The Supabase target is a routing decision, not a preference.
 *
 * A deployment that still points at a retired project silently reads and writes
 * the wrong database. These files are the active runtime target — the client
 * config, the CSP that permits the project origin, and the gateway's control
 * plane URL — so each must name the current project and none of the retired
 * ones. Historical documents are deliberately not checked; they are records.
 */

const CURRENT_REF = 'lfelmkweywsfpatythyg';
const RETIRED_REFS = ['cnkddxxhcfceokxzaaot', 'matkdirwevzkwthybwde'];

const ACTIVE_TARGET_FILES = [
  'src/lib/supabase/config.ts',
  'src/lib/security/headers.ts',
  'gateway/test_control.py',
];

test('active runtime targets the current Supabase project', () => {
  for (const file of ACTIVE_TARGET_FILES) {
    const source = readFileSync(join(root, file), 'utf8');
    for (const ref of RETIRED_REFS) {
      assert.ok(!source.includes(ref), `${file} still references retired project ${ref}`);
    }
    assert.ok(source.includes(CURRENT_REF), `${file} must target ${CURRENT_REF}`);
  }
});

test('the Supabase config derives its ref from the URL instead of a second constant', () => {
  const source = readFileSync(join(root, 'src/lib/supabase/config.ts'), 'utf8');
  assert.match(source, /projectRefFromUrl\(SUPABASE_URL\)/, 'the project ref must be derived from the URL');
  assert.ok(
    !/SUPABASE_PROJECT_REF\s*=\s*'[a-z]{20}'/.test(source),
    'the project ref must not be a hardcoded literal',
  );
});