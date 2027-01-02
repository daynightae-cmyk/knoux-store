/**
 * Market-agents registry integrity: every agent slug referenced by a skill
 * record must resolve against the live agent registry. Regression guard for
 * the 2027-01-02 identifier unification (hyphenated slugs like
 * `code-reviewer` never existed in the registry — the real slugs are
 * `code_reviewer` etc.), which left skill cards silently empty.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { agentRecords, skillRecords } = await loadTypeScript('../src/lib/market-agents/registry.generated.ts');

test('every skill agent slug exists in the agent registry', () => {
  const known = new Set(agentRecords.map((agent) => agent.slug));
  const unknown = skillRecords.flatMap((skill) =>
    (skill.agentSlugs ?? []).filter((slug) => !known.has(slug)),
  );
  assert.deepEqual(
    unknown,
    [],
    `Skill records reference agent slugs missing from the registry: ${unknown.join(', ')}`,
  );
});

test('skill records keep their companion agents (no silently empty rosters)', () => {
  for (const skill of skillRecords) {
    assert.ok(
      Array.isArray(skill.agentSlugs) && skill.agentSlugs.length > 0,
      `Skill ${skill.id} declares no companion agents.`,
    );
  }
});
