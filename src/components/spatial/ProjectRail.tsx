'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';

import type { SoftwareRailProduct } from '@/data/software-field';

export function ProjectRail({ products }: { products: readonly SoftwareRailProduct[] }) {
  const [index, setIndex] = useState(0);
  const startX = useRef(0);
  const product = products[index];
  const move = (delta: number) => setIndex((value) => (value + delta + products.length) % products.length);
  return <div className="project-rail spatial-surface" data-spatial onKeyDown={(event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
  }} onTouchStart={(event) => { startX.current = event.touches[0].clientX; }} onTouchEnd={(event) => {
    const distance = event.changedTouches[0].clientX - startX.current;
    if (Math.abs(distance) > 45) move(distance < 0 ? -1 : 1);
  }}>
    <div className="project-rail__top"><span className="label label--signal">ORBITAL ARCHIVE / VERIFIED SOFTWARE</span><span className="mono">{String(index + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}</span></div>
    <div className="project-rail__body" key={product.id}>
      <div className="project-rail__geometry" aria-hidden="true"><span /><span /><span /><i>{product.code}</i></div>
      <div className="project-rail__copy"><p className="eyebrow">{product.family} / {product.status.toUpperCase()}</p><h3>{product.name}</h3><p>{product.statement}</p><Link href={`/products/${product.slug}`} className="action">OPEN SYSTEM <span className="action-arrow">↗</span></Link></div>
    </div>
    <div className="project-rail__bottom"><button type="button" onClick={() => move(-1)} aria-label="Previous product">← PREVIOUS</button><div className="project-rail__track" role="group" aria-label="Choose a product">{products.map((entry, position) => <button key={entry.id} type="button" className={position === index ? 'is-current' : ''} onClick={() => setIndex(position)} aria-label={`Show ${entry.name}`} aria-pressed={position === index} />)}</div><button type="button" onClick={() => move(1)} aria-label="Next product">NEXT →</button></div>
  </div>;
}
