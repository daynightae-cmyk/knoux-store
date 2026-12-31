'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { RepositoryLedger } from '@/components/RepositoryLedger';
import { WorldStage } from '@/components/worlds/WorldStage';
import { resolveProductLogo } from '@/data/product-visuals';
import type { SoftwareFoundryProduct, SoftwareLedgerRow } from '@/data/software-field';
import type { EntityStatus } from '@/lib/entities';
import { siteDirection } from '@/lib/i18n/languages';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import type { StackIcon } from '@/lib/tech-icons';
import { FoundryFallback } from './FoundryFallback';
import { SOCKET_ANGLES, pourForStatus, pourState } from './pour';
import styles from './foundry.module.css';

/**
 * المسبك — The Foundry (`/products`, Worlds brief §6.5).
 *
 * The audited software register as one scene: a ladle at the top pours a
 * molten stream into the ring mould at the centre, and the seven published
 * systems are the seven cast ingots riding the sockets around it. Selecting
 * an ingot pours it again along the time handle (idea → alloy → release) and
 * stops at the stage its real status sits at — a release candidate is still
 * in the mould, a released system has cooled. Dragging the handle replays the
 * pour by hand.
 *
 * Truth contract: every fact is real HTML drawn from the audited registry
 * projection — name, code, status, version, stack icons, repository, declared
 * preview and dossier route. The canvas behind it is decorative; the static
 * fallback carries the same scene and the same controls when WebGL or motion
 * is unavailable.
 *
 * Words are few on purpose. Everything beyond the cast — the repository
 * ledger — stays behind one drawer.
 */

const loadFoundryScene = () => import('./FoundryScene');

type FoundrySceneParams = { pour: number; activeIndex: number; mirrored: boolean };

const STOP_COPY = { idea: 'Idea', alloy: 'Alloy', release: 'Release' } as const;

/** Human labels for every entity status; the four the register uses are translated in site-copy. */
const STATUS_LABEL: Record<EntityStatus, string> = {
  canonical: 'Canonical',
  active: 'Active',
  'release-candidate': 'Release candidate',
  'in-development': 'In development',
  research: 'Research',
  service: 'Service',
  planned: 'Planned',
};

const POUR_DURATION = 1150;

function easeOutCubic(value: number): number {
  return 1 - (1 - value) ** 3;
}

export function FoundryWorld({
  products,
  ledger,
  stackIcons,
  auditDate,
  auditOwner,
}: Readonly<{
  products: readonly SoftwareFoundryProduct[];
  ledger: readonly SoftwareLedgerRow[];
  stackIcons: Record<string, readonly StackIcon[]>;
  auditDate: string;
  auditOwner: string;
}>) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);
  const rtl = siteDirection(language) === 'rtl';
  const router = useRouter();

  const first = products[0];
  const firstId = first?.id ?? '';
  const [activeId, setActiveId] = useState(firstId);
  const [pour, setPour] = useState(() => (first ? pourForStatus(first.status) : 0));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pourRef = useRef(pour);
  const frameRef = useRef<number | null>(null);
  // The founding pour reads the catalogue from this ref so a query-only
  // navigation (which re-sends the server projection as fresh arrays) never
  // re-runs the effect or cancels a pour that is already in flight.
  const productsRef = useRef(products);
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  const activeIndex = Math.max(0, products.findIndex((product) => product.id === activeId));
  const active = products[activeIndex] ?? first;

  const cancelPour = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  // One-shot pour: animate the metal from `from` to `to`, or jump when the
  // visitor prefers reduced motion.
  const animatePour = useCallback(
    (from: number, to: number) => {
      cancelPour();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || Math.abs(to - from) < 0.01) {
        pourRef.current = to;
        setPour(to);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / POUR_DURATION);
        const value = from + (to - from) * easeOutCubic(progress);
        pourRef.current = value;
        setPour(value);
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(tick);
        } else {
          frameRef.current = null;
        }
      };
      frameRef.current = requestAnimationFrame(tick);
    },
    [cancelPour],
  );

  // The founding pour: the page arrives already cast in its server markup,
  // then pours once from the idea so the visitor sees the world work. A
  // `?system=<slug>` link picks its ingot before the pour starts, so a shared
  // selection opens on the right system at its real status stage. The reset
  // happens on the next frame, not synchronously inside the effect, so React
  // never sees a cascading render and the first paint keeps the server's
  // finished casting until the animation can actually draw the first frame.
  useEffect(() => {
    if (!firstId) return;
    const frame = requestAnimationFrame(() => {
      const requested = new URLSearchParams(window.location.search).get('system');
      const initial =
        productsRef.current.find((product) => product.slug === requested) ??
        productsRef.current[0];
      if (!initial) return;
      pourRef.current = 0;
      setPour(0);
      setActiveId(initial.id);
      animatePour(0, pourForStatus(initial.status));
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelPour();
    };
  }, [firstId, animatePour, cancelPour]);

  // Escape closes the ledger drawer.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const selectProduct = (product: SoftwareFoundryProduct) => {
    if (product.id === active?.id) return;
    setActiveId(product.id);
    animatePour(pourRef.current, pourForStatus(product.status));
    // The selection is shareable. `replace` keeps the Back button leaving the
    // page instead of walking through every ingot tried, and a query-only
    // change is not a page navigation, so the signature overlay never runs.
    router.replace(`/products?system=${product.slug}`, { scroll: false });
  };

  const moveHandle = (value: number) => {
    cancelPour();
    pourRef.current = value;
    setPour(value);
  };

  const sceneProps = useMemo<FoundrySceneParams>(
    () => ({ pour, activeIndex, mirrored: rtl }),
    [pour, activeIndex, rtl],
  );

  const { heat, cool, phase } = pourState(pour);
  const vars = {
    '--pour': pour.toFixed(3),
    '--heat': heat.toFixed(3),
    '--cool': cool.toFixed(3),
  } as CSSProperties;

  if (!active) return null;

  const activeLogo = resolveProductLogo(active.slug);
  const activeStack = stackIcons[active.id] ?? [];

  return (
    <div className={styles.foundry} style={vars} data-phase={phase}>
      <section className={styles.world} aria-labelledby="foundry-title">
        <header className={styles.titleBlock}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowMark} aria-hidden="true" />
            {t('The Foundry')}
          </p>
          <h1 id="foundry-title" className={styles.title}>
            {t('Seven ingots.')}{' '}
            <em>{t('One melt.')}</em>
          </h1>
          <p className={styles.lede}>{t('Every system is poured from idea to release.')}</p>
        </header>

        <WorldStage
          className={styles.scene}
          scene={loadFoundryScene}
          sceneProps={sceneProps}
          fallback={<FoundryFallback pour={pour} mirrored={rtl} />}
          label="foundry"
        >
          <div className={styles.mold} aria-hidden="true">
            <span className={styles.moldDisc}>
              {activeLogo ? (
                <Image src={activeLogo} alt="" width={220} height={220} unoptimized className={styles.moldLogo} />
              ) : null}
            </span>
          </div>

          <div className={styles.ingots} role="toolbar" aria-orientation="vertical" aria-label={t('The seven systems')}>
            {products.map((product, index) => {
              const angle = SOCKET_ANGLES[index] ?? 0;
              const logo = resolveProductLogo(product.slug);
              const selected = product.id === active.id;
              // Socket coordinates stay in the page's own logical space: RTL
              // CSS mirrors the ring and the scene mirrors the WebGL foundry
              // by the same amount, so ingot `index` always sits on socket
              // `index` — and the ladle stays opposite the headline.
              const socketX = Math.cos(angle);
              return (
                <button
                  key={product.id}
                  type="button"
                  className={styles.ingot}
                  style={
                    {
                      '--ix': socketX.toFixed(4),
                      '--iy': Math.sin(angle).toFixed(4),
                    } as CSSProperties
                  }
                  aria-pressed={selected}
                  aria-label={product.name}
                  data-selected={selected || undefined}
                  onClick={() => selectProduct(product)}
                >
                  <span className={styles.ingotFace} aria-hidden="true">
                    {logo ? (
                      <Image src={logo} alt="" width={220} height={220} unoptimized className={styles.ingotLogo} />
                    ) : (
                      <span className={styles.ingotBlank} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </WorldStage>

        <div className={styles.detail} aria-live="polite">
          <p className={styles.detailMeta}>
            <span className={styles.detailCode}>{active.code}</span>
            <span className={styles.status} data-status={active.status}>
              <span className={styles.statusDot} aria-hidden="true" />
              {t(STATUS_LABEL[active.status])}
            </span>
            {active.version ? <span className={styles.version}>v{active.version}</span> : null}
          </p>
          <h2 className={styles.detailName}>
            {/* The heading keeps the page's alignment; the bdi isolates and
                directs the mixed-script name on its own. */}
            <bdi dir="auto">{active.name}</bdi>
          </h2>
          {activeStack.length ? (
            <ul className={styles.stack} aria-label={t('Stack')}>
              {activeStack.map((icon) => (
                <li key={icon.name} className={styles.stackItem}>
                  <svg
                    viewBox={`0 0 ${icon.width} ${icon.height}`}
                    role="img"
                    aria-label={icon.label}
                    dangerouslySetInnerHTML={{ __html: icon.body }}
                  />
                </li>
              ))}
            </ul>
          ) : null}
          <div className={styles.links}>
            <Link href={`/products/${active.slug}`} className={styles.dossier}>
              {t('Open dossier')}
              <span aria-hidden="true">{rtl ? '←' : '→'}</span>
            </Link>
            <a href={active.repository} target="_blank" rel="noreferrer noopener" className={styles.subtleLink}>
              {active.repository.split('/').pop()}
              <span aria-hidden="true"> ↗</span>
            </a>
            {active.liveUrl ? (
              <a href={active.liveUrl} target="_blank" rel="noreferrer noopener" className={styles.subtleLink}>
                {t('Declared preview')}
                <span aria-hidden="true"> ↗</span>
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className={styles.dock}>
        <div className={styles.handle}>
          <label htmlFor="foundry-pour" className={styles.handleLabel}>
            {t('The pour: from idea to release')}
          </label>
          <input
            id="foundry-pour"
            className={styles.range}
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(pour * 100)}
            onChange={(event) => moveHandle(Number(event.target.value) / 100)}
            aria-valuetext={t(STOP_COPY[phase])}
          />
          <div className={styles.stops} aria-hidden="true">
            <span data-on={phase === 'idea' || undefined}>{t('Idea')}</span>
            <span data-on={phase === 'alloy' || undefined}>{t('Alloy')}</span>
            <span data-on={phase === 'release' || undefined}>{t('Release')}</span>
          </div>
        </div>
        <p className={styles.auditLine}>
          {t('Audited')} <span dir="ltr">{auditDate} · {auditOwner}</span>
        </p>
      </div>

      <section className={styles.ledger} aria-labelledby="foundry-ledger-title">
        <div className={styles.ledgerBar}>
          <div>
            <span className={styles.ledgerKicker}>{t('LEDGER')}</span>
            <h2 id="foundry-ledger-title" className={styles.ledgerTitle}>
              {t('What was audited.')}
            </h2>
          </div>
          <button
            type="button"
            className={styles.ledgerBtn}
            aria-expanded={drawerOpen}
            aria-controls="foundry-ledger"
            onClick={() => setDrawerOpen((open) => !open)}
          >
            {drawerOpen ? t('Close the drawer') : t('Pull the drawer')}
            <span className={styles.ledgerCaret} data-open={drawerOpen || undefined} aria-hidden="true">
              ▾
            </span>
          </button>
        </div>
        <div className={styles.ledgerSlot} data-open={drawerOpen || undefined}>
          <div className={styles.ledgerClip}>
            <div className={styles.ledgerScroll}>
              <div id="foundry-ledger" inert={!drawerOpen}>
                <p className={styles.ledgerNote}>
                  {t(
                    'The full classification of KNOuX-branded repositories, including the ones deliberately not published as products. Repositories that are not KNOuX-branded are outside this catalogue and are not listed.',
                  )}
                </p>
                <RepositoryLedger rows={ledger} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Link href="/wordpress" className={styles.nextWorld}>
        <span>
          <span className={styles.nextKicker}>{t('Next world')}</span>
          <span className={styles.nextName}>{t('The Living City')}</span>
        </span>
        <span className={styles.nextArrow} aria-hidden="true">
          {rtl ? '←' : '→'}
        </span>
      </Link>
    </div>
  );
}
