'use client';

import Link from 'next/link';
import { Fragment, useRef, useState } from 'react';

import { DeterministicSignature } from '@/components/DeterministicSignature';
import { softwareProducts, type SoftwareProduct } from '@/data/software';
import { useArchiveActivation } from '@/components/archives/use-archive-activation';

function relatedProducts(product: SoftwareProduct) {
  return softwareProducts.filter((entry) => product.relatedIds.includes(entry.id));
}

/**
 * A repository path broken at its own separators.
 *
 * `REAL_IMPLEMENTATION_MATRIX.md` and
 * `.github/workflows/m03-native-validation.yml` are single unbreakable
 * tokens, so a narrow column either clips them or breaks them mid-word. A
 * word-break opportunity after each separator lets the path wrap the way a
 * path is read — one segment per line — without changing the characters.
 *
 * The break is a `<wbr>` and nothing else: a break opportunity without a box.
 * The path therefore stays one run of text in the accessibility tree and one
 * string in the DOM, and the browser wraps it only when the column is too
 * narrow to hold it. The fragments carry keys only because React needs one
 * per child; they render nothing.
 */
function PathSegments({ source }: { source: string }) {
  const segments = source.split(/(?<=[/._-])/);
  return (
    <>
      {segments.map((segment, index) => (
        <Fragment key={`${segment}-${index}`}>
          {segment}
          {index < segments.length - 1 ? <wbr /> : null}
        </Fragment>
      ))}
    </>
  );
}

/**
 * The engineering dossiers.
 *
 * Every verified system as a dossier: what it declares it does, what it
 * declares it cannot do, what it is built with and which sources can be
 * checked. The registry is the content of this page, so the page reads it —
 * and it reads it alone. It used to live in the same module as the work
 * archive and the solution missions, so the engineering dossiers dragged both
 * other registries into every browser that opened them.
 */
export function EngineeringCaseFiles() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useArchiveActivation(root, '.engineering-dossier', setActive);
  const selected = softwareProducts[active] ?? softwareProducts[0];

  return (
    <div className="archive-shell archive-shell--engineering" ref={root}>
      <aside className="archive-context archive-context--engineering" aria-label="Engineering case navigation">
        <span className="label label--signal">ENGINEERING CONTEXT</span>
        <p className="archive-context__counter">{selected.code} / {selected.status.toUpperCase()}</p>
        <h2>{selected.name}</h2>
        <p className="archive-context__statement">{selected.platform}</p>
        <DeterministicSignature seed={active + 31} label={selected.code} compact />
        <nav className="engineering-context-nav" aria-label="Engineering product dossiers">
          {softwareProducts.map((product, index) => (
            <a
              key={product.id}
              href={`#engineering-${product.slug}`}
              aria-current={active === index ? 'true' : undefined}
              onFocus={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
            >
              <span>{product.code}</span>{product.shortName}
            </a>
          ))}
        </nav>
      </aside>

      {/* The page owns the `engineering-dossiers` anchor, so this stack does
          not repeat the id: two elements with one id make the fragment
          ambiguous and break every in-page link to the dossiers. */}
      <div className="engineering-dossiers">
        {softwareProducts.map((product, index) => (
          <article
            id={`engineering-${product.slug}`}
            key={product.id}
            className="engineering-dossier"
            data-archive-index={index}
            data-active={active === index ? 'true' : 'false'}
            data-visible="true"
            onMouseEnter={() => setActive(index)}
            onFocusCapture={() => setActive(index)}
          >
            <header className="engineering-dossier__head">
              <div>
                {/* The code is an identifier and keeps the monospace voice; the
                    family beside it is a name and is read as language. */}
                <span className="label label--signal">
                  <span className="engineering-dossier__code">{product.code}</span>
                  {product.family.toUpperCase()}
                </span>
                <h2>{product.name}</h2>
                <p>{product.statement}</p>
                {/* The record's own size, counted from the record: declared
                    capabilities, declared limits and checkable sources. These
                    are the same arrays the sections below render, so the
                    readout can never disagree with the record it summarises. */}
                <p className="engineering-dossier__readout">
                  <span>{product.capabilities.length} declared capabilities</span>
                  <span>{product.limitations.length} declared limits</span>
                  <span>{product.evidence.length} checkable sources</span>
                </p>
              </div>
              <DeterministicSignature seed={index + 31} label={product.code} compact />
            </header>

            <div className="engineering-dossier__grid">
              {/* Each dossier repeats the same two section titles, so the
                  landmark names are qualified with the system they belong to.
                  Two regions called only "Implementation evidence" on one page
                  are indistinguishable to a screen reader, and the
                  landmark-unique check refused the page for it. */}
              <section aria-label={`${product.code} ${product.name}: Implementation evidence`}>
                <h3 id={`${product.id}-implementation`}>Implementation evidence</h3>
                <ul>{product.capabilities.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
              <section aria-label={`${product.code} ${product.name}: Constraints and declared limits`}>
                <h3 id={`${product.id}-constraints`}>Constraints & declared limits</h3>
                <ul>{product.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            </div>

            <div className="engineering-dossier__evidence">
              <div>
                <span className="label">TECHNOLOGY</span>
                <p>{product.technologies.join(' · ')}</p>
              </div>
              <div>
                <span className="label">CHECKABLE SOURCES</span>
                <ul>
                  {product.evidence.map((entry) => (
                    <li key={`${entry.source}-${entry.note}`}><code><PathSegments source={entry.source} /></code><span>{entry.note}</span></li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="label">SYSTEM RELATIONSHIPS</span>
                <div className="engineering-dossier__relations">
                  {relatedProducts(product).map((related) => (
                    <Link key={related.id} href={`/products/${related.slug}`}>{related.name} <span aria-hidden="true">↗</span></Link>
                  ))}
                </div>
              </div>
            </div>

            <footer className="engineering-dossier__footer">
              <a href={product.repository} target="_blank" rel="noopener noreferrer">REPOSITORY <span aria-hidden="true">↗</span></a>
              <Link href={`/products/${product.slug}`}>PRODUCT DOSSIER <span aria-hidden="true">↗</span></Link>
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}
