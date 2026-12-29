'use client';

/**
 * KNOuX Living Sentinel — the mascot rig.
 *
 * One vector drawing, 600×760, layered the way the owner's reference set is
 * built: golden double bezel, black faceted glass, seven gold spikes, gold
 * shoulder caps, chevron chest with a violet core, jointed arms with gold
 * rings, gold-tipped gauntlets, and the response briefcase with the chrome K
 * and «استجابة» as real <text> nodes.
 *
 * Nothing here is a raster image and nothing is a second design: this file
 * replaces the previous Sentinel drawing at the same call sites. Every mood is
 * a CSS variable on the same geometry — no expression is redrawn.
 *
 * Gradient ids are per-instance (`useId`) because several mascots can be
 * mounted at once (sidebar brand, empty state, splash, dock) and SVG ids are
 * document-global: duplicated ids make `url(#…)` resolve to a hidden copy.
 */

import { useId, type CSSProperties } from 'react';
import styles from './mascot.module.css';
import type { Pose } from './mascot-state';

export type { Pose } from './mascot-state';

const cx = (value: number) => 600 - value;

/** Seven gold spikes: two big top corners, one crown, two per flank. */
const SPIKES = [
  'M 168 74 L 128 4 L 214 60 Z',
  'M 268 60 L 300 16 L 332 60 Z',
  'M 432 74 L 472 4 L 386 60 Z',
  'M 132 150 L 46 112 L 136 206 Z',
  'M 468 150 L 554 112 L 464 206 Z',
  'M 140 286 L 74 344 L 172 336 Z',
  'M 460 286 L 526 344 L 428 336 Z',
] as const;

/** Floating gold shards — success / waiting. */
const SHARDS = [
  'M 78 336 l 24 10 -12 26 -22 -10 z',
  'M 508 300 l 22 12 -14 24 -20 -12 z',
  'M 86 486 l 20 8 -8 24 -20 -8 z',
  'M 512 486 l 20 -8 8 24 -20 8 z',
  'M 300 26 l 9 22 22 9 -22 9 -9 22 -9 -22 -22 -9 22 -9 z',
] as const;

/** Violet lightning around the body — error at anger 3 only. */
const BOLTS = [
  'M 58 222 L 96 200 L 82 252 L 128 236 L 102 302 L 142 288',
  'M 542 222 L 504 200 L 518 252 L 472 236 L 498 302 L 458 288',
  'M 64 434 L 104 416 L 92 466 L 138 452',
  'M 536 434 L 496 416 L 508 466 L 462 452',
] as const;

export function KnouxMascot({
  pose,
  anger = 0,
  size = 160,
  lineLengths = [],
  className,
}: Readonly<{
  pose: Pose;
  anger?: 0 | 1 | 2 | 3;
  size?: number;
  lineLengths?: number[];
  className?: string;
}>) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (name: string) => `kx-${name}-${uid}`;
  const paint = (name: string) => `url(#${id(name)})`;
  const style = { overflow: 'visible', '--kx-size': `${size}px` } as CSSProperties;

  return (
    <svg
      viewBox="0 0 600 760"
      width={size}
      height={Math.round((size * 760) / 600)}
      className={className ? `${styles.kx} ${className}` : styles.kx}
      data-pose={pose}
      data-anger={anger}
      role="img"
      aria-label="KNOuX Sentinel"
      style={style}
    >
      <defs>
        {/* ذهبي لامع من الرمز: ضوء ← أساس ← ظل */}
        <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'color-mix(in srgb, var(--knoux-9) 55%, var(--text-1))' }} />
          <stop offset=".45" style={{ stopColor: 'var(--knoux-9)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--knoux-9) 45%, var(--knoux-1))' }} />
        </linearGradient>
        {/* زجاج أسود */}
        <linearGradient id={id('glass')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--knoux-5)' }} />
          <stop offset="1" style={{ stopColor: 'var(--knoux-1)' }} />
        </linearGradient>
        {/* كروم حرف K */}
        <linearGradient id={id('chrome')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--text-1)' }} />
          <stop offset=".6" style={{ stopColor: 'var(--knoux-8)' }} />
          <stop offset="1" style={{ stopColor: 'var(--knoux-6)' }} />
        </linearGradient>
        {/* درع داكن للأطراف */}
        <linearGradient id={id('body')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--knoux-6)' }} />
          <stop offset="1" style={{ stopColor: 'var(--knoux-2)' }} />
        </linearGradient>
        {/* هالة بنفسجية */}
        <radialGradient id={id('glow')} cx=".5" cy=".45" r=".55">
          <stop offset="0" style={{ stopColor: 'var(--knoux-7)', stopOpacity: 0.5 }} />
          <stop offset="1" style={{ stopColor: 'var(--knoux-7)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>

      {/* هالة بنفسجية + برق (error فقط) */}
      <g data-part="aura" className={styles.aura}>
        <ellipse cx="300" cy="300" rx="290" ry="330" fill={paint('glow')} />
        {BOLTS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* شظايا ذهبية (success/waiting) */}
      <g data-part="shards" fill={paint('gold')}>
        {SHARDS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* الأرجل والأحذية */}
      <g data-part="legs">
        <g data-part="boot-l">
          <path d="M 176 688 H 278 V 726 Q 278 750 254 750 H 198 Q 174 750 174 726 Z" fill={paint('body')} stroke={paint('gold')} strokeWidth="3" />
          <path d="M 172 734 H 280 V 748 Q 280 756 270 756 H 182 Q 172 756 172 748 Z" fill={paint('gold')} />
          <path d="M 190 742 H 222 M 238 742 H 268" stroke="var(--knoux-7)" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
        <g data-part="boot-r">
          <path d={`M ${cx(176)} 688 H ${cx(278)} V 726 Q ${cx(278)} 750 ${cx(254)} 750 H ${cx(198)} Q ${cx(174)} 750 ${cx(174)} 726 Z`} fill={paint('body')} stroke={paint('gold')} strokeWidth="3" />
          <path d={`M ${cx(172)} 734 H ${cx(280)} V 748 Q ${cx(280)} 756 ${cx(270)} 756 H ${cx(182)} Q ${cx(172)} 756 ${cx(172)} 748 Z`} fill={paint('gold')} />
          <path d={`M ${cx(190)} 742 H ${cx(222)} M ${cx(238)} 742 H ${cx(268)}`} stroke="var(--knoux-7)" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      </g>

      {/* الجذع */}
      <g data-part="torso">
        <path d="M 232 356 L 368 356 L 386 404 L 376 474 L 300 506 L 224 474 L 214 404 Z" fill={paint('body')} stroke="var(--knoux-7)" strokeOpacity="0.55" strokeWidth="2" />
        {/* كتفان ذهبيان */}
        <ellipse cx="198" cy="378" rx="46" ry="32" fill={paint('gold')} />
        <ellipse cx="402" cy="378" rx="46" ry="32" fill={paint('gold')} />
        <ellipse cx="198" cy="382" rx="26" ry="16" fill="var(--knoux-5)" />
        <ellipse cx="402" cy="382" rx="26" ry="16" fill="var(--knoux-5)" />
        {/* شيفرون ذهبي */}
        <path data-part="chest-chevron" fill={paint('gold')} d="M 236 386 L 300 450 L 364 386 L 348 380 L 300 428 L 252 380 Z" />
        {/* ضوء بنفسجي على الصدر */}
        <ellipse cx="300" cy="400" rx="14" ry="22" fill="var(--knoux-7)" opacity="0.85" />
        <ellipse cx="300" cy="398" rx="6" ry="12" fill="var(--knoux-8)" />
      </g>

      {/* الذراع الخلفية — تمسك طرف المقبض الأيسر */}
      <g data-part="arm-back">
        <path d="M 178 392 L 214 392 L 200 452 L 166 452 Z" fill={paint('body')} stroke="var(--knoux-9)" strokeOpacity="0.6" strokeWidth="2" />
        <ellipse cx="183" cy="454" rx="22" ry="10" fill={paint('gold')} />
        <path d="M 166 452 L 200 452 L 262 494 L 244 512 Z" fill={paint('body')} stroke="var(--knoux-9)" strokeOpacity="0.6" strokeWidth="2" />
        <rect x="242" y="486" width="48" height="32" rx="13" fill="var(--knoux-4)" stroke={paint('gold')} strokeWidth="2.5" />
        <path d="M 256 492 V 512 M 268 492 V 512 M 280 492 V 512" stroke="var(--knoux-9)" strokeWidth="5" strokeLinecap="round" fill="none" />
      </g>

      {/* الحقيبة — مفصل الإمساك أعلى المقبض */}
      <g data-part="briefcase" className={styles.briefcase}>
        <path d="M 252 512 C 252 468 348 468 348 512" fill="none" stroke={paint('gold')} strokeWidth="15" strokeLinecap="round" />
        <path d="M 252 512 C 252 472 348 472 348 512" fill="none" stroke="var(--knoux-1)" strokeWidth="6" strokeLinecap="round" />
        <path data-part="case-body" fill={paint('glass')} stroke={paint('gold')} strokeWidth="5" d="M 166 506 H 434 Q 468 506 468 540 V 672 Q 468 706 434 706 H 166 Q 132 706 132 672 V 540 Q 132 506 166 506 Z" />
        <rect x="150" y="524" width="300" height="164" rx="24" fill="none" stroke="var(--knoux-7)" strokeOpacity="0.45" strokeWidth="2" />
        {/* زوايا ذهبية */}
        <g data-part="case-corners" fill={paint('gold')}>
          <path d="M 132 568 V 540 Q 132 506 166 506 H 198 V 518 H 170 Q 144 518 144 542 V 568 Z" />
          <path d="M 468 568 V 540 Q 468 506 434 506 H 402 V 518 H 430 Q 456 518 456 542 V 568 Z" />
          <path d="M 132 644 V 672 Q 132 706 166 706 H 198 V 694 H 170 Q 144 694 144 670 V 644 Z" />
          <path d="M 468 644 V 672 Q 468 706 434 706 H 402 V 694 H 430 Q 456 694 456 670 V 644 Z" />
        </g>
        {/* شرطات نيون */}
        <g data-part="case-neon" stroke="var(--knoux-7)" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M 212 512 H 250 M 350 512 H 388" />
          <path d="M 190 700 H 228 M 372 700 H 410" />
          <path d="M 138 590 V 618 M 462 590 V 618" />
        </g>
        <g data-part="case-face" className={styles.caseFace}>
          <text className={styles.k} x="300" y="608" textAnchor="middle" fill={paint('chrome')}>K</text>
          <text className={styles.ar} x="300" y="660" textAnchor="middle" fill="var(--text-1)">استجابة</text>
        </g>
        {pose === 'writing' ? (
          <g data-part="case-screen">
            {lineLengths.slice(-6).map((len, i) => (
              <rect
                key={i}
                x={212}
                y={548 + i * 22}
                height={8}
                rx={4}
                width={Math.max(24, Math.min(1, len / 80) * 176)}
                style={{ fill: 'var(--knoux-8)', opacity: 0.35 + i * 0.1 }}
              />
            ))}
          </g>
        ) : null}
      </g>

      {/* الذراع الأمامية — تحمل الإيماءة */}
      <g data-part="arm-front">
        <path d="M 386 392 L 422 392 L 448 448 L 412 458 Z" fill={paint('body')} stroke="var(--knoux-9)" strokeOpacity="0.6" strokeWidth="2" />
        <ellipse cx="430" cy="452" rx="24" ry="11" fill={paint('gold')} />
        <path d="M 412 458 L 448 448 L 398 504 L 368 484 Z" fill={paint('body')} stroke="var(--knoux-9)" strokeOpacity="0.6" strokeWidth="2" />

        <g data-part="hand-thumb">
          <rect x="330" y="486" width="54" height="38" rx="14" fill="var(--knoux-4)" stroke={paint('gold')} strokeWidth="2.5" />
          <path d="M 372 490 Q 392 452 404 458 Q 412 464 402 480 L 386 494 Z" fill="var(--knoux-4)" stroke={paint('gold')} strokeWidth="2.5" />
          <path d="M 340 502 H 372 M 340 512 H 368" stroke="var(--knoux-9)" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>

        <g data-part="hand-point">
          <rect x="330" y="488" width="54" height="36" rx="14" fill="var(--knoux-4)" stroke={paint('gold')} strokeWidth="2.5" />
          <path d="M 342 490 Q 342 438 356 436 Q 370 438 370 490 Z" fill="var(--knoux-4)" stroke={paint('gold')} strokeWidth="2.5" />
          <path d="M 346 504 H 374 M 346 514 H 368" stroke="var(--knoux-9)" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>

        <g data-part="hand-fist">
          <rect x="326" y="468" width="62" height="56" rx="18" fill="var(--knoux-4)" stroke={paint('gold')} strokeWidth="2.5" />
          <path d="M 336 484 H 378 M 336 496 H 378 M 336 508 H 372" stroke="var(--knoux-9)" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>

        <g data-part="hand-relaxed">
          <rect x="330" y="474" width="56" height="44" rx="14" fill="var(--knoux-4)" stroke={paint('gold')} strokeWidth="2.5" />
          <path d="M 340 490 V 512 M 352 490 V 514 M 364 490 V 514 M 376 490 V 512" stroke="var(--knoux-9)" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      </g>

      {/* الرأس */}
      <g data-part="head" className={styles.head}>
        <g data-part="spikes" fill={paint('gold')} stroke="var(--knoux-9)" strokeWidth="1.5" strokeLinejoin="round">
          {SPIKES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {/* إطار ذهبي خارجي */}
        <path data-part="bezel" fill={paint('gold')} d="M 196 62 H 404 Q 470 62 470 128 V 268 Q 470 320 420 340 L 300 372 L 180 340 Q 130 320 130 268 V 128 Q 130 62 196 62 Z" />
        {/* شفة ذهبية داخلية */}
        <path data-part="bezel-lip" fill="var(--knoux-6)" d="M 204 84 H 396 Q 450 84 450 134 V 266 Q 450 306 410 322 L 300 350 L 190 322 Q 150 306 150 266 V 134 Q 150 84 204 84 Z" />
        {/* الزجاج الأسود */}
        <path data-part="glass" fill={paint('glass')} d="M 210 102 H 390 Q 432 102 432 140 V 262 Q 432 294 398 308 L 300 332 L 202 308 Q 168 294 168 262 V 140 Q 168 102 210 102 Z" />
        {/* انعكاسات قطرية */}
        <g data-part="glass-reflections" fill="var(--knoux-8)">
          <path d="M 188 118 L 262 112 L 214 226 L 180 206 Z" opacity="0.1" />
          <path d="M 330 112 L 420 150 L 420 194 L 360 112 Z" opacity="0.08" />
          <path d="M 330 300 L 420 262 L 420 286 L 360 316 Z" opacity="0.05" />
        </g>
        {/* مسمارا الزجاج العلويان */}
        <g data-part="studs" fill={paint('gold')}>
          <path d="M 246 112 L 262 112 L 254 132 Z" />
          <path d="M 354 112 L 338 112 L 346 132 Z" />
        </g>
        {/* العينان */}
        <path
          data-part="eye-l"
          className={`${styles.eye} ${styles.eyeL}`}
          d="M 190 196 C 212 190 240 196 262 214 C 248 232 218 238 196 230 C 186 220 186 206 190 196 Z"
        />
        <path
          data-part="eye-r"
          className={`${styles.eye} ${styles.eyeR}`}
          d="M 410 196 C 388 190 360 196 338 214 C 352 232 382 238 404 230 C 414 220 414 206 410 196 Z"
        />
      </g>

      {/* المؤثرات */}
      <g data-part="fx">
        <g data-part="anger-mark" stroke="var(--err)" strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M 396 126 Q 404 138 410 144" />
          <path d="M 424 126 Q 416 138 410 144" />
          <path d="M 396 162 Q 404 150 410 144" />
          <path d="M 424 162 Q 416 150 410 144" />
        </g>
        <g data-part="steam-l" fill="var(--knoux-8)" opacity="0.85">
          <circle cx="80" cy="140" r="20" />
          <circle cx="106" cy="124" r="25" />
          <circle cx="132" cy="142" r="17" />
        </g>
        <g data-part="steam-r" fill="var(--knoux-8)" opacity="0.85">
          <circle cx="468" cy="152" r="18" />
          <circle cx="496" cy="138" r="24" />
          <circle cx="522" cy="156" r="16" />
        </g>
        <g data-part="bang">
          <rect x="508" y="58" width="24" height="66" rx="11" fill="var(--knoux-7)" stroke="var(--knoux-8)" strokeWidth="3" />
          <circle cx="520" cy="146" r="13" fill="var(--knoux-7)" stroke="var(--knoux-8)" strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
}
