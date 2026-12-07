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
import { buildCommandCards, buildCommandStatusBar, type CommandCard } from './build-command-facts';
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

/**
 * The landing foot strip.
 *
 * The full-bleed landing hides the shell's status rail, so the documented
 * "status bar along the foot" had no element on `/build`. This is it: the same
 * workspace facts the rails read, rendered as one compact glass bar pinned to
 * the visible foot of the frame. It is presentational only -- no links, no
 * invented metrics -- so it never competes with the landing's navigation.
 */
export function BuildStatusBar({ registryCount }: Readonly<{ registryCount?: number }>) {
  const { state } = useBuildWorkspace();
  const items = buildCommandStatusBar(state, { registryCount });
  return (
    <footer className={s.statusBar} data-build-status-bar>
      <span className={s.statusBarBrand}>
        <i aria-hidden="true" />
        KNOuX <span>STORE</span>
      </span>
      <ul className={s.statusBarList}>
        {items.map((item) => (
          <li className={s.statusBarItem} key={item.id}>
            <span className={s.statusBarLabel}>{item.label}</span>
            <span className={s.statusBarValue}>{item.value}</span>
          </li>
        ))}
      </ul>
    </footer>
  );
}
