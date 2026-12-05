'use client';

import Link from 'next/link';
import { useState, type CSSProperties } from 'react';

import { divisions } from '@/lib/entities';

const divisionPoints = [
  [13, 22], [38, 16], [76, 20], [88, 43],
  [76, 75], [52, 82], [24, 73], [11, 49],
];

export function ArchitecturalMap() {
  const [active, setActive] = useState<number | null>(null);
  return <div className="architecture-map spatial-surface" data-spatial data-active={active ?? ''}>
    <div className="spatial-grain" aria-hidden="true" />
    <span className="architecture-map__coordinate">KN / INSTITUTION<br />SPATIAL INDEX 001—008</span>
    <svg className="architecture-map__routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {divisionPoints.map(([x, y], index) => <line key={index} x1="50" y1="50" x2={x} y2={y} className={active === index ? 'is-active' : ''} />)}
      <circle cx="50" cy="50" r="25" className="architecture-map__orbit" />
    </svg>
    <div className="architecture-map__core" aria-hidden="true"><span>KNOuX</span><small>ONE PRACTICE</small></div>
    {divisions.map((division, index) => <Link
      key={division.id}
      href={division.route}
      className={`architecture-map__zone ${active === index ? 'is-active' : ''}`}
      style={{ '--zone-x': `${divisionPoints[index][0]}%`, '--zone-y': `${divisionPoints[index][1]}%` } as CSSProperties}
      onMouseEnter={() => setActive(index)}
      onMouseLeave={() => setActive(null)}
      onFocus={() => setActive(index)}
      onBlur={() => setActive(null)}
    ><span className="architecture-map__index">{division.index} / WING</span><strong>{division.label}</strong><span className="architecture-map__detail">{division.statement}</span><span className="architecture-map__enter">ENTER ↗</span></Link>)}
    <span className="architecture-map__footer">EIGHT WINGS / ONE DIGITAL INSTITUTION</span>
  </div>;
}
