'use client';

/**
 * The Build landing foot strip.
 *
 * It reads the one workspace reducer through `build-command-facts`, so the
 * landing cannot claim a runtime state the workspace shell contradicts a
 * click later. The compact bar survives every width without restoring the
 * side panels removed by the reference-scale landing composition.
 */

import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { buildCommandStatusBar } from './build-command-facts';
import s from './BuildCommandRails.module.css';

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
