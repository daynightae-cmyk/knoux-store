'use client';

/**
 * The Build landing command rails.
 *
 * The left rail states the machine and the project; the right rail states the
 * pipeline, the providers and the agent selection; the foot carries a compact
 * status bar. All three read the one workspace reducer through
 * `build-command-facts`, so the landing cannot claim a runtime state the
 * workspace shell contradicts a click later.
 *
 * The rails are laid out beside the mark on a wide screen and hidden on a
 * narrow one, where the hero keeps its single-frame composition and the
 * workspace shell is the place the same facts are read. The status bar is
 * always present because it is the one line that survives every width.
 */

import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { buildCommandCards, type CommandCard } from './build-command-facts';
import s from './BuildCommandRails.module.css';

function Card({ card }: Readonly<{ card: CommandCard }>) {
  return (
    <article className={s.card}>
      <h2 className={s.cardTitle}>{card.title}</h2>
      <div className={s.rows}>
        {card.rows.map((row) => (
          <div className={s.row} key={`${card.id}-${row.label}`}>
            <span className={s.rowLabel}>{row.label}</span>
            <span className={s.rowValue}>{row.value}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

export function BuildCommandRail({ side, registryCount }: Readonly<{ side: 'left' | 'right'; registryCount?: number }>) {
  const { state } = useBuildWorkspace();
  const cards = buildCommandCards(state, { registryCount }).filter((card) => card.side === side);
  if (!cards.length) return null;
  return (
    <section className={s.rail} data-side={side} aria-label={side === 'left' ? 'Build status' : 'Build routing'}>
      {cards.map((card) => (
        <Card key={card.id} card={card} />
      ))}
    </section>
  );
}
