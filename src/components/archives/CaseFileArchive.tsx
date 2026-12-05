'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';

import { DeterministicSignature } from '@/components/DeterministicSignature';
import { softwareProducts, type SoftwareProduct } from '@/data/software';
import { useArchiveActivation } from '@/components/archives/use-archive-activation';

function EvidenceSummary({ product }: { product: SoftwareProduct }) {
  return (
    <dl className="archive-context__facts">
      <div><dt>STATE</dt><dd>{product.status}</dd></div>
      <div><dt>FAMILY</dt><dd>{product.family}</dd></div>
      <div><dt>PLATFORM</dt><dd>{product.platform}</dd></div>
      <div><dt>EVIDENCE</dt><dd>{product.evidence.length} repository sources</dd></div>
    </dl>
  );
}

/**
 * The work archive.
 *
 * Every verified system as a case file: the record beside the list, with its
 * repository evidence one click away. The registry is the content of this
 * page, so the page reads it — and it reads it alone. It used to live in the
 * same module as the engineering dossiers and the solution missions, so the
 * work archive dragged both other registries into every browser that opened
 * it.
 */
export function CaseFileArchive() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useArchiveActivation(root, '.case-file-record', setActive);
  const selected = softwareProducts[active] ?? softwareProducts[0];

  return (
    <div className="archive-shell archive-shell--work" ref={root}>
      <aside className="archive-context" aria-label="Selected verified product context">
        <span className="label label--signal">VERIFIED PRODUCT RECORD</span>
        <p className="archive-context__counter">{selected.code} / {selected.discipline.toUpperCase()}</p>
        <h2>{selected.name}</h2>
        <p className="archive-context__statement">{selected.tagline}</p>
        <DeterministicSignature seed={active + 1} label={selected.code} />
        <EvidenceSummary product={selected} />
        <a className="archive-context__source" href={selected.repository} target="_blank" rel="noopener noreferrer">
          INSPECT REPOSITORY EVIDENCE <span aria-hidden="true">↗</span>
        </a>
      </aside>

      <div className="case-file-list" aria-label="KNOuX verified product case files">
        {softwareProducts.map((product, index) => (
          <Link
            key={product.id}
            href={`/products/${product.slug}`}
            className="case-file-record"
            data-archive-index={index}
            data-active={active === index ? 'true' : 'false'}
            data-visible="true"
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
          >
            <div className="case-file-record__visual">
              <DeterministicSignature seed={index + 1} label={product.code} compact />
            </div>
            <div className="case-file-record__copy">
              <div className="case-file-record__meta">
                <span>{product.code}</span>
                <span>{product.family}</span>
                <span>{product.status.toUpperCase()}</span>
              </div>
              <h3>{product.name}</h3>
              <p>{product.statement}</p>
              <div className="case-file-record__technology" aria-label="Verified technologies">
                {product.technologies.slice(0, 5).map((technology) => <span key={technology}>{technology}</span>)}
              </div>
              <div className="case-file-record__evidence">
                <span>EVIDENCE / {product.evidence[0]?.source ?? 'REPOSITORY'}</span>
                <span className="case-file-record__arrow" aria-hidden="true">↗</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
