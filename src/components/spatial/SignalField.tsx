'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { GrowthSignalChannel } from '@/data/growth-field';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';

/**
 * Growth orbit + details (v2 brief, §Growth): the five channels orbit the
 * business objective, and the selected channel's details open beside them.
 * Both halves of the old page — the Active Signal field and the separate
 * channel index — are this one block, so a channel's name and statement are
 * shown once.
 */
export function SignalField({ channels }: { channels: readonly GrowthSignalChannel[] }) {
  const [active, setActive] = useState(0);
  const language = useSiteLanguage();
  const tr = (text: string) => translatedSiteCopy(text, language);
  const channel = channels[active];
  if (!channel) return null;
  return (
    <div className="signal-field spatial-surface" data-spatial>
      <div className="signal-field__core">
        <small>{tr('BUSINESS')}<br />{tr('OBJECTIVE')}</small>
        <span />
      </div>
      <div className="signal-field__channels" role="group" aria-label={tr('Growth channels')}>
        {channels.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            className={active === index ? 'is-active' : ''}
            onClick={() => setActive(index)}
            onFocus={() => setActive(index)}
            aria-pressed={active === index}
          >
            <small>{entry.code}</small>
            <strong>{entry.name}</strong>
          </button>
        ))}
      </div>
      <div className="signal-field__readout" key={channel.id}>
        <span className="label label--signal">{tr('ACTIVE SIGNAL')} / {channel.index}</span>
        <h3>{channel.name}</h3>
        <p>{channel.statement}</p>
        <dl>
          <div><dt>{tr('INPUT')}</dt><dd>{channel.prerequisite}</dd></div>
          <div><dt>{tr('OUTPUT')}</dt><dd>{channel.output}</dd></div>
        </dl>
        <Link href={`/growth/${channel.slug}`} className="action">{tr('OPEN CHANNEL')} <span className="action-arrow" aria-hidden="true">↗</span></Link>
      </div>
    </div>
  );
}
