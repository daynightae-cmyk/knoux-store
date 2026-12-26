'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { CreativeDiscipline } from '@/data/services';
import { BrandRow } from '@/components/BrandMark';
import type { BrandIcon } from '@/lib/brand-icons';
import { KXLens } from '@/components/KXLens';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './CreativeCutaway.module.css';

/**
 * CreativeCutaway — the Creative division's hero object (v2 brief §Creative,
 * carried into v3 §7): a side cut of one building with a room per
 * discipline. Each room is lit on its own; choosing a room moves the camera
 * inside it (translateZ + scale) and its three flat HTML walls carry the
 * discipline's real content — Deliverables (left), Principles (right) and
 * the tools behind it (back). The ninth room, the archive, stays locked with
 * its honest reason.
 *
 * Truth contract: every fact on the walls is the discipline's published
 * `deliverables`, `principles`, `statement` and real platform marks where a
 * tool is actually named in the data. No project, client or image is
 * invented; the archive room states plainly that no archive is published.
 *
 * Motion contract (v2/v3): the move is the one 600ms cubic-bezier(.2,.8,.2,1)
 * camera beat, started by the visitor; reduced motion turns the building
 * into a plain stacked list. No WebGL.
 */

type Discipline = CreativeDiscipline;

const ROOM_LIGHTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

export function CreativeCutaway({
  disciplines,
  tools,
}: {
  disciplines: readonly Discipline[];
  tools: Record<string, readonly BrandIcon[]>;
}) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  // Default to the first room so the stage always tells a story; the visitor
  // moves between rooms rather than staring at an empty wall.
  const [room, setRoom] = useState<string | null>(() => disciplines[0]?.id ?? null);
  const [inside, setInside] = useState(false);
  const [locked, setLocked] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const active = disciplines.find((discipline) => discipline.id === room) ?? null;
  const activeIndex = active ? disciplines.indexOf(active) : -1;
  const activeTools = active ? (tools[active.id] ?? []) : [];

  const enterRoom = (id: string) => {
    if (room === id && inside) {
      setInside(false);
      return;
    }
    setLocked(false);
    setRoom(id);
    setInside(true);
  };

  return (
    <KXLens kind="demo" title={t('A cut through one building: eight rooms, one per creative discipline.')}>
      <div className={styles.scene} data-spatial ref={rootRef} data-inside={inside && !reduced ? '' : undefined} data-bare>
        <div className={styles.building} role="group" aria-label={t('Choose a room')}>
          <span className={styles.buildingLabel} dir="ltr">KNOuX / CREATIVE</span>
          {disciplines.map((discipline, index) => {
            const isActive = room === discipline.id;
            return (
              <button
                key={discipline.id}
                type="button"
                className={styles.room}
                data-light={ROOM_LIGHTS[index % ROOM_LIGHTS.length]}
                data-active={isActive || undefined}
                aria-pressed={isActive}
                onClick={() => enterRoom(discipline.id)}
              >
                <span className={styles.roomCode} dir="ltr">{discipline.code}</span>
                <span className={styles.roomName} dir="auto">{discipline.title}</span>
                <span className={styles.roomGlow} aria-hidden="true" />
              </button>
            );
          })}
          <button
            type="button"
            className={styles.roomLocked}
            data-light="locked"
            aria-pressed={locked}
            onClick={() => {
              setRoom(null);
              setInside(false);
              setLocked(true);
            }}
          >
            <span className={styles.roomCode} dir="ltr">CR-00</span>
            <span className={styles.roomName}>{t('Archive')}</span>
            <span className={styles.lockMark} aria-hidden="true">⊘</span>
          </button>
        </div>

        <div className={styles.stage} aria-live="polite">
          {locked && !active ? (
            <div className={styles.archiveRoom}>
              <span className={styles.wallTag} dir="ltr">NO ARCHIVE PUBLISHED</span>
              <strong className={styles.archiveTitle}>{t('No project archive is published.')}</strong>
              <p className={styles.archiveBody}>
                {t('Case studies require verified work with a named context, a real constraint and an outcome that can be checked. None have been documented to that standard yet, so no project images, client names or results are shown.')}
              </p>
              <p className={styles.archiveNote}>
                {t('What replaces the gallery: the eight capability systems in this building — each states what it delivers and the principles it is designed against.')}
              </p>
            </div>
          ) : active ? (
            <div className={styles.roomView} key={active.id} data-lit={ROOM_LIGHTS[activeIndex % ROOM_LIGHTS.length]} data-entered={inside ? '' : undefined}>
              <div className={styles.wallBack}>
                <span className={styles.wallTag} dir="ltr">{active.code} / {active.shortName.toUpperCase()}</span>
                <strong className={styles.wallTitle} dir="auto">{active.title}</strong>
                <p className={styles.wallStatement} dir="auto">{active.statement}</p>
                {activeTools.length > 0 ? (
                  <div className={styles.madeWith}>
                    <span className={styles.wallMiniLabel}>{t('MADE WITH')}</span>
                    <BrandRow icons={activeTools} label={t('Platforms this discipline works in')} />
                  </div>
                ) : null}
              </div>
              <div className={styles.wallLeft}>
                <span className={styles.wallMiniLabel}>{t('DELIVERABLES')}</span>
                <ul className={styles.wallList}>
                  {active.deliverables.map((item) => (
                    <li key={item} dir="auto">{item}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.wallRight}>
                <span className={styles.wallMiniLabel}>{t('PRINCIPLES')}</span>
                <ul className={styles.wallList}>
                  {active.principles.map((item) => (
                    <li key={item} dir="auto">{item}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.roomFoot}>
                <Link href={`/creative/${active.slug}`} className={styles.explore}>
                  {t('Explore discipline')} <span aria-hidden="true">↗</span>
                </Link>
                <Link href={`/contact?requestType=creative&discipline=${active.slug}`} className={styles.exploreQuiet}>
                  {t('Request this')} <span aria-hidden="true">↗</span>
                </Link>
                <button type="button" className={styles.backOut} onClick={() => setInside(false)}>
                  {t('Back to the building')}
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.empty}>
              <span className={styles.wallTag} dir="ltr">SELECT A ROOM</span>
              <p className={styles.emptyText}>
                {t('Eight rooms, eight capability systems. Choose a room to step inside it — each wall carries what the discipline delivers and the principles it is designed against.')}
              </p>
            </div>
          )}
        </div>
      </div>
    </KXLens>
  );
}
