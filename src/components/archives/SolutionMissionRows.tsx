'use client';

import Link from 'next/link';
import { useState } from 'react';

import { DeterministicSignature } from '@/components/DeterministicSignature';
import type { MissionSolution } from '@/data/solutions-field';

/**
 * The solution missions, listed as a choice.
 *
 * A visitor arrives with a need, not with a department. This is the list of
 * missions the institution answers, and choosing one opens its dossier. The
 * missions arrive as a prop: the browser draws the list from the projection
 * the server read, not from the solutions catalogue. The catalogue used to
 * sit in the same module as the two software archives, so this list dragged
 * the software registry into every browser that opened the solutions page.
 */
export function SolutionMissionRows({ missions }: { missions: readonly MissionSolution[] }) {
  const [active, setActive] = useState(0);
  const selected = missions[active] ?? missions[0];

  return (
    <section className="solution-row-system shell" aria-labelledby="solution-row-title">
      <div className="solution-row-system__head">
        <div>
          <span className="label label--signal">SOLUTION MISSIONS</span>
          <h2 id="solution-row-title">Choose by mission, not package.</h2>
        </div>
        <div className="solution-row-system__context">
          <DeterministicSignature seed={active + 61} label={selected.code} compact />
          <p>{selected.objective}</p>
          <span className="mono">{selected.coreLabels.length} CORE LAYERS / {selected.optionalCount} OPTIONAL PATHS</span>
        </div>
      </div>

      <div className="solution-mission-rows">
        {missions.map((solution, index) => (
          <Link
            key={solution.id}
            href={`/solutions/${solution.slug}`}
            className="solution-mission-row"
            data-active={active === index ? 'true' : 'false'}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
          >
            <span className="solution-mission-row__index">{solution.index}</span>
            <span className="solution-mission-row__body">
              <strong>{solution.title}</strong>
              <span>{solution.objective}</span>
            </span>
            <span className="solution-mission-row__context">
              {solution.group.toUpperCase()} / {solution.coreLabels.length} CORE
            </span>
            <span className="solution-mission-row__signal" aria-hidden="true"><i /><i /><i /></span>
            <span className="solution-mission-row__arrow" aria-hidden="true">↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
