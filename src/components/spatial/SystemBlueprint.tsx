'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { WebSystemBlueprint } from '@/data/services-field';

export function SystemBlueprint({ systems }: { systems: readonly WebSystemBlueprint[] }) {
  const [active, setActive] = useState(0);
  const system = systems[active];
  const nodes = ['DATA MODEL', 'AUTHORISATION', 'INTERFACE STATES', 'OPERATIONS', 'DEPLOYMENT'];
  return <div className="system-blueprint spatial-surface" data-spatial><div className="system-blueprint__head"><span className="label label--signal">SYSTEM BLUEPRINT</span><span className="mono">SELECT A SYSTEM TYPE</span></div><div className="system-blueprint__body"><div className="system-blueprint__systems" role="group" aria-label="System types">{systems.map((entry, index) => <button key={entry.id} type="button" aria-pressed={active === index} className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}><small>{entry.code}</small>{entry.title}</button>)}</div><div className="system-blueprint__diagram"><svg viewBox="0 0 600 380" preserveAspectRatio="none" aria-hidden="true"><path d="M300 190 Q180 190 100 60 M300 190 Q420 190 500 60 M300 190 Q180 190 100 320 M300 190 Q420 190 500 320 M300 190 Q330 110 300 30" /></svg><div className="system-blueprint__origin">{system.shortName}</div>{nodes.map((node, index) => <span key={node} className={`system-blueprint__node system-blueprint__node--${index}`}>{node}</span>)}</div></div><div className="system-blueprint__foot"><p>{system.statement}</p><Link href={`/web/${system.slug}`} className="action">EXPLORE SYSTEM <span className="action-arrow">↗</span></Link></div></div>;
}
