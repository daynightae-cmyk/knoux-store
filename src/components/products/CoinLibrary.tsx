'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { SoftwareCoinProduct, SoftwareLedgerRow } from '@/data/software-field';
import { resolveProductLogo } from '@/data/product-visuals';
import { RepositoryLedger } from '@/components/RepositoryLedger';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import type { StackIcon } from '@/lib/tech-icons';
import styles from './CoinLibrary.module.css';

/**
 * CoinLibrary — the audited systems register as a physical coin shelf (v2 doc,
 * §Software). Every published system is a thick metal coin standing on one
 * shelf; the coin's face is its real badge, and flipping it (rotateY, 600ms)
 * opens the record: status, stack, the repository the claim rests on and the
 * dossier link. The family filter moves the shelf — other families slide off.
 * "What was audited" is a drawer pulled from under the shelf, holding the
 * repository ledger.
 *
 * Truth contract: every fact on a coin comes from src/data/software.ts (the
 * audited registry); no metric, status or claim is invented here. All text
 * lives in the DOM — the hidden coin face and the closed drawer are `inert`,
 * never display:none fabrications.
 *
 * Motion contract (v2): the flip and the shelf slide are the 600ms
 * cubic-bezier(.2,.8,.2,1) moves; pointer parallax none; fully static under
 * prefers-reduced-motion and on narrow viewports, where the flip becomes a
 * plain in-flow swap. No WebGL, no canvas.
 */
export function CoinLibrary({
  products,
  ledger,
  auditDate,
  stackIcons,
}: {
  products: readonly SoftwareCoinProduct[];
  ledger: readonly SoftwareLedgerRow[];
  auditDate: string;
  stackIcons: Record<string, readonly StackIcon[]>;
}) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  const families = useMemo(() => [...new Set(products.map((product) => product.family))], [products]);
  const [family, setFamily] = useState<string>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const open = products.find((product) => product.id === openId) ?? null;
  const onShelf = (product: SoftwareCoinProduct) => family === 'all' || product.family === family;
  const shelfCount = family === 'all' ? products.length : products.filter(onShelf).length;

  const pickFamily = (next: string) => {
    setFamily(next);
    if (open && next !== 'all' && open.family !== next) setOpenId(null);
  };

  // Escape closes the open record first, then the drawer.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (openId) setOpenId(null);
      else if (drawerOpen) setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId, drawerOpen]);

  // The family plate engraved on the shelf lip: the filtered family, or the
  // family of the record currently open.
  const plaque = family === 'all' ? (open ? open.family : t('All families')) : family;

  return (
    <section id="register" className={`shell ${styles.library}`} aria-labelledby="register-heading">
      <header className={styles.head}>
        <div>
          <span className="label label--signal">{t('REGISTRY')}</span>
          <h2 id="register-heading" className={styles.title}>
            {t('Seven systems.')}
            <br />
            <em>{t('One shelf.')}</em>
          </h2>
        </div>
        <p className={styles.headNote}>
          {t('Each system is a coin from the audited register. Flip one to read its record: status, stack and the repository the claim rests on.')}
        </p>
      </header>

      <div className={styles.controls}>
        <div className={styles.families} role="group" aria-label={t('Filter the shelf by family')}>
          <button type="button" className={styles.familyBtn} aria-pressed={family === 'all'} onClick={() => pickFamily('all')}>
            {t('All families')}
          </button>
          {families.map((entry) => (
            <button
              key={entry}
              type="button"
              className={styles.familyBtn}
              aria-pressed={family === entry}
              onClick={() => pickFamily(family === entry ? 'all' : entry)}
            >
              {entry}
            </button>
          ))}
        </div>
        <p className={styles.count} role="status">
          {String(shelfCount).padStart(2, '0')} / {String(products.length).padStart(2, '0')} {t('ON THE SHELF')}
        </p>
      </div>

      <div className={styles.shelfWrap}>
        <ul className={styles.shelf} dir="ltr" aria-label={t('The audited systems as coins')}>
          {products.map((product) => {
            const logo = resolveProductLogo(product.slug);
            const isOpen = openId === product.id;
            const dimmed = !onShelf(product);
            return (
              <li key={product.id} className={styles.slot} data-open={isOpen || undefined} data-dim={dimmed || undefined}>
                <div className={styles.coin}>
                  <button
                    type="button"
                    className={styles.face}
                    aria-expanded={isOpen}
                    aria-controls={`coin-record-${product.id}`}
                    onClick={() => setOpenId(isOpen ? null : product.id)}
                    inert={dimmed || undefined}
                  >
                    {logo ? (
                      <Image src={logo} alt="" width={220} height={220} unoptimized className={styles.badge} />
                    ) : (
                      <span className={styles.badgeFallback} aria-hidden="true" />
                    )}
                    <span className={styles.faceTag}>
                      <span className={styles.faceCode}>{product.code}</span>
                      <span className={styles.faceName}>{product.shortName}</span>
                    </span>
                  </button>

                  <div className={styles.back} id={`coin-record-${product.id}`} inert={!isOpen}>
                    <div className={styles.backHead}>
                      <span className={styles.backCode}>{product.code}</span>
                      <span className={`mark mark--${product.status}`}>{product.status.replace('-', ' ')}</span>
                    </div>
                    <strong className={styles.backName}>{product.name}</strong>
                    <span className={styles.backMeta}>
                      {product.family}
                      {product.version ? ` · v${product.version}` : ''}
                    </span>
                    <p className={styles.backStatement} dir="auto">{product.statement}</p>
                    <span className={styles.backStack}>{product.technologies.join(' · ')}</span>
                    {stackIcons[product.id]?.length ? (
                      <span className={styles.stackIcons} aria-hidden="true">
                        {stackIcons[product.id].map((icon) => (
                          <svg
                            key={icon.name}
                            viewBox={`0 0 ${icon.width} ${icon.height}`}
                            className={styles.stackIcon}
                            dangerouslySetInnerHTML={{ __html: icon.body }}
                          />
                        ))}
                      </span>
                    ) : null}
                    <div className={styles.backLinks}>
                      <a href={product.repository} target="_blank" rel="noreferrer noopener">
                        {product.repository.split('/').pop()} <span aria-hidden="true">↗</span>
                    </a>
                      {product.liveUrl ? (
                        <a href={product.liveUrl} target="_blank" rel="noreferrer noopener">
                          {t('Declared preview')} <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                      <Link href={`/products/${product.slug}`}>
                        {t('Open dossier')} <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className={styles.shelfLip} aria-hidden="true">
          <span className={styles.engraving}>{plaque}</span>
        </div>
      </div>

      {/* What was audited — the drawer under the shelf */}
      <div className={styles.drawer} id="ledger">
        <div className={styles.drawerFace}>
          <div className={styles.drawerHead}>
            <div>
              <span className="label label--signal">{t('LEDGER')}</span>
              <h3 className={styles.drawerTitle}>{t('What was audited.')}</h3>
            </div>
            <p className={styles.drawerNote}>
              {t('The full classification of KNOuX-branded repositories, including the ones deliberately not published as products. Repositories that are not KNOuX-branded are outside this catalogue and are not listed.')}
            </p>
          </div>
          <div className={styles.drawerBar}>
            <span className={styles.drawerDate}>{t('Audited')} {auditDate}</span>
            <button
              type="button"
              className={styles.drawerHandle}
              aria-expanded={drawerOpen}
              aria-controls="ledger-drawer"
              onClick={() => setDrawerOpen((current) => !current)}
            >
              <span>{drawerOpen ? t('Close the drawer') : t('Pull the drawer')}</span>
              <span aria-hidden="true" className={styles.drawerArrow}>▾</span>
            </button>
          </div>
        </div>
        <div className={styles.drawerSlot} data-open={drawerOpen || undefined}>
          <div className={styles.drawerBody}>
            <div id="ledger-drawer" inert={!drawerOpen}>
              <RepositoryLedger rows={ledger} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
