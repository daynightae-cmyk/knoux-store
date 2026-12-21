'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { SoftwareFieldProduct } from '@/data/software-field';
import type { MissionSolution } from '@/data/solutions-field';
import type { RegistryRead } from '@/components/identity/sentinel-registry';
import type { AwakeningStageProduct } from '@/lib/awakening/stage-products';
import { QualityControl } from '@/components/QualityControl';
import { RevealGroup } from '@/components/blocks';
import { ArchitecturalMap } from '@/components/spatial/ArchitecturalMap';
import { MissionPath } from '@/components/spatial/MissionPath';
import { HomeSoftwareField } from '@/components/HomeSoftwareField';
import { HomeCinema } from '@/components/HomeCinema';
import { AwakeningLauncher } from '@/components/awakening/AwakeningLauncher';
import { AwakeningStage } from '@/components/awakening/AwakeningStage';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import { mayPrefetch } from '@/data/prefetch';
import { BUILD_ROUTES } from '@/lib/build/routes';

const LivingParticleMark = dynamic(
  () => import('@/components/three/LivingParticleMark').then((m) => m.LivingParticleMark),
  { ssr: false, loading: () => <div className="mark-stage" aria-hidden="true" /> },
);

/**
 * Headquarters.
 *
 * The arrival sequence and the Living Particle Mark are the protected identity
 * of this site and are not modified. Everything below the fold extends the same
 * design language: indexed rows, 1px lines, monospace metadata, violet used
 * only as a signal.
 *
 * The registries are read on the server and handed down. This page publishes
 * the systems, but publishing a field is not the same as shipping the
 * catalogue's evidence prose to every browser: the server narrows the
 * registry to what this page draws and sends that.
 */
export function HomeExperience({
  registry,
  systems,
  missions,
  awakening,
  awakeningComplete,
}: {
  registry: RegistryRead;
  systems: readonly SoftwareFieldProduct[];
  missions: readonly MissionSolution[];
  awakening: readonly AwakeningStageProduct[];
  awakeningComplete: boolean;
}) {
  const language = useSiteLanguage(), t = (text: string) => translatedSiteCopy(text, language);
  const [progress, setProgress] = useState(0);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let frame = 0;
    // The progress value drives the particle mark and one class toggle, so it
    // needs neither sub-percent precision nor a React update per scroll event.
    // Reading the position at most once per painted frame and quantising it to
    // 2% keeps the homepage from re-rendering its whole tree on every scroll
    // tick — the previous handler called setState for each event, which is the
    // classic source of mobile scroll jank and a long INP.
    const update = () => {
      frame = 0;
      const raw = (window.scrollY - window.innerHeight * 0.08) / (window.innerHeight * 0.9);
      const next = Math.round(Math.max(0, Math.min(1, raw)) * 50) / 50;
      setProgress((current) => (current === next ? current : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <main id="main-content" tabIndex={-1}>
      {/* Protected arrival sequence */}
      <section className="arrival-rail" aria-label={t('KNOuX introduction')}>
        <div className="arrival-sticky">
          <div className="arrival-meta">
            <span>KN / HQ — 001</span>
            <span>{t("DIGITAL HEADQUARTERS")}</span>
            <span className="meta-desktop">{t('Scroll to explore')} ↓</span>
          </div>
          <div className="arrival-visual">
            <div className="starfield" aria-hidden="true" />
            <LivingParticleMark progress={progress} onSettled={() => setSettled(true)} />
          </div>
          {/* The Sentinel and its key sit in the centre of the hall, between the
              particle mark and the wordmark. */}
          <AwakeningLauncher variant="hero" registry={registry} />
          <div className={`arrival-copy ${progress > 0.45 ? 'is-shifting' : ''} ${settled ? 'is-revealed' : ''}`}>
            <p className="eyebrow">
              <span className="pulse-dot" /> {t("ENGINEERING DIGITAL SYSTEMS")}
            </p>
            <h1>
              KNOuX<span className="period">.</span>
            </h1>
            <p className="arrival-description">
              {t('Eight divisions. One institution.')}{' '}
              <br />
              {t('Software, systems and the work around them.')}
            </p>
            <div className="arrival-actions">
              <Link href="/products" className="button-primary" prefetch={mayPrefetch('/products')}>
                {t('Explore the Universe')} <span aria-hidden="true">↗</span>
              </Link>
              <Link href={BUILD_ROUTES.entry} className="button-text" prefetch={mayPrefetch('/build')}>
                {t('Tell us what you need')} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div className="arrival-bottom">
            <span>{t('Independent digital engineering')}</span>
            <QualityControl />
            <span className="arrival-coordinates">01 / 04 — {t('Digital Headquarters')}</span>
          </div>
        </div>
      </section>

      <HomeCinema />

      {/* 01 — Divisions */}
      <section className="home-divisions shell" aria-labelledby="divisions-heading">
        <div className="block-index__head">
          <div>
            <p className="eyebrow">01 / THE INSTITUTION</p>
            <h2 id="divisions-heading">
              {t("One practice,")}
              <br />
              <em>{t("eight wings.")}</em>
            </h2>
          </div>
          <p className="block-index__statement">
            {t("KNOuX is a headquarters rather than a shop. Every division is a different discipline sharing one data model, one motion grammar, one search and one request architecture.")}
          </p>
        </div>
        <ArchitecturalMap />
      </section>

      {/* 02 — Software */}
      <RevealGroup>
        <section className="featured-section shell" aria-labelledby="software-heading">
          <div className="block-index__head">
            <div>
              <p className="eyebrow">02 / {t('Software Universe')}</p>
              <h2 id="software-heading">
                {t("Built to have")}
                <br />
                <em>{t("a purpose.")}</em>
              </h2>
            </div>
            <p className="block-index__statement">
              {String(systems.length).padStart(2, '0')} {t("audited systems. Each record below opens a real product dossier with its published capabilities, limits and repository evidence.")}
            </p>
          </div>
          <HomeSoftwareField products={systems} />
          <div className="universe-foot">
            <span>{String(systems.length).padStart(2, '0')} {t('VERIFIED SYSTEMS / ONE ENGINEERING PRACTICE')}</span>
            <Link href="/products" prefetch={mayPrefetch('/products')}>{t('OPEN THE UNIVERSE')} ↗</Link>
          </div>
        </section>
      </RevealGroup>

      {/* 03 — Solutions */}
      <RevealGroup>
        <section className="home-solutions section-shell" aria-labelledby="solutions-heading">
          <div className="block-index__head">
            <div>
              <p className="eyebrow">03 / {t('Solutions')}</p>
              <h2 id="solutions-heading">
                {t("Start from")}
                <br />
                <em>{t("the need.")}</em>
              </h2>
            </div>
            <p className="block-index__statement">
              {t("You should not have to know which department serves you. Every solution below is assembled from the same registries the divisions publish.")}
            </p>
          </div>
          <MissionPath solutions={missions} />
        </section>
      </RevealGroup>

      {/* 04 — Composer */}
      <RevealGroup>
        <section className="manifesto-section section-shell">
          <p className="eyebrow">04 / {t('Composer')}</p>
          <div>
            <h2>
              {t("Describe it once.")}
              <br />
              <em>{t("Assemble the stack.")}</em>
            </h2>
            <p>
              {t("The KNOuX Composer reads a plain description of your situation and resolves it against the software, WordPress, web, growth and creative registries. It returns a stack you can adjust, and it never fabricates a product, a price, a date or a result.")}
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link href={BUILD_ROUTES.entry} className="button-primary" prefetch={mayPrefetch('/build')}>
                {t('OPEN THE COMPOSER')} <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/solutions" className="text-link" prefetch={mayPrefetch('/solutions')}>
                {t('BROWSE SOLUTIONS')} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <span className="manifesto-glyph" aria-hidden="true">
            ⌘
          </span>
        </section>
      </RevealGroup>

      {/* 05 — Institution */}
      <RevealGroup>
        <section className="three-column section-shell">
          <Link href="/labs">
            <span className="eyebrow">05 / {t('Labs')}</span>
            <h3>
              {t("What is still")}
              <br />
              {t("unfinished.")}
            </h3>
            <span className="column-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
          <Link href="/work" prefetch={mayPrefetch('/work')}>
            <span className="eyebrow">06 / {t('Work')}</span>
            <h3>
              {t("Evidence")}
              <br />
              {t("before claims.")}
            </h3>
            <span className="column-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
          <Link href="/about">
            <span className="eyebrow">07 / {t('Institution')}</span>
            <h3>
              {t("A practice built")}
              <br />
              {t("with intention.")}
            </h3>
            <span className="column-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </section>
      </RevealGroup>
    </main>
      <AwakeningStage registry={registry} products={awakening} productsComplete={awakeningComplete} />
    </>
  );
}
