'use client';

/**
 * BuildStage — the reference is the section.
 *
 * Every Build route renders as one full-viewport cosmic stage carrying the
 * reference atmosphere (nebula, starfield, orbital geometry, lit planetary
 * limb) with the route's title field and ALL of its content floating inside
 * the stage as glass HUD modules. There is no banner block with content
 * stacked beneath it and no section scroll at desktop viewports.
 *
 * The atmosphere is decorative and hidden from assistive tech; every piece of
 * content stays real, measured and interactive inside `children`.
 */
import type { ReactNode } from 'react';
import { OrbitRings } from './OrbitRings';

export type StageVariant =
  | 'engineering'
  | 'runtime'
  | 'settings'
  | 'docs'
  | 'services'
  | 'apps'
  | 'pipeline'
  | 'ai';

export function BuildStage({
  variant,
  kicker,
  title,
  lede,
  stamp,
  decor,
  children,
  className,
}: {
  variant: StageVariant;
  kicker?: ReactNode;
  title?: ReactNode;
  lede?: ReactNode;
  stamp?: ReactNode;
  /** Reference decoration that belongs to the field itself (signature, brand). */
  decor?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`knoux-stage ${className ?? ''}`} data-stage={variant}>
      {/* The atmosphere bleeds past the stage on purpose (limb, nebula, orbit);
          it is clipped by its own layer so no viewport ever scrolls sideways. */}
      <div className="knoux-stage__atmosphere" aria-hidden="true">
        <div className="knoux-stage__sky" />
        <div className="knoux-stage__nebula" />
        <div className="knoux-stage__stars" />
        <OrbitRings className="knoux-stage__orbit" />
        <div className="knoux-stage__limb" />
      </div>
      {decor}
      {title ? (
        <header className="knoux-stage__title">
          {kicker ? <span className="knoux-stage__kicker">{kicker}</span> : null}
          <h1>{title}</h1>
          {lede ? <p>{lede}</p> : null}
          {stamp ? <span className="knoux-stage__stamp">{stamp}</span> : null}
        </header>
      ) : null}
      <div className="knoux-stage__hud">{children}</div>
    </section>
  );
}
