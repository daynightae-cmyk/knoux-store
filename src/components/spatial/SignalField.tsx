'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { GrowthSignalChannel } from '@/data/growth-field';

export function SignalField({ channels }: { channels: readonly GrowthSignalChannel[] }) {
  const [active, setActive] = useState(0);
  const channel = channels[active];
  return <div className="signal-field spatial-surface" data-spatial><div className="signal-field__core"><small>BUSINESS<br />OBJECTIVE</small><span /></div><div className="signal-field__channels" role="group" aria-label="Growth channels">{channels.map((entry, index) => <button key={entry.id} type="button" className={active === index ? 'is-active' : ''} onClick={() => setActive(index)} onFocus={() => setActive(index)} onMouseEnter={() => setActive(index)} aria-pressed={active === index}><small>{entry.code}</small><strong>{entry.name}</strong></button>)}</div><div className="signal-field__readout" key={channel.id}><span className="label label--signal">ACTIVE SIGNAL / {channel.index}</span><h3>{channel.name}</h3><p>{channel.statement}</p><dl><div><dt>INPUT</dt><dd>{channel.prerequisite}</dd></div><div><dt>OUTPUT</dt><dd>{channel.output}</dd></div></dl><Link href={`/growth/${channel.slug}`} className="action">OPEN CHANNEL <span className="action-arrow">↗</span></Link></div></div>;
}
