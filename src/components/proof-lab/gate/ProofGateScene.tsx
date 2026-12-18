import styles from './proof-gate.module.css';

/**
 * The gate's evidence tableau.
 *
 * Drawn as one vector scene rather than a stack of faux-3D divs so the glass
 * edges, perspective plates and gold network stay crisp at every viewport and
 * cost nothing beyond a single paint. It is presentational only; the heading
 * and the provider form carry the meaning.
 */
export function ProofGateScene() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <span className={styles.sceneHalo} />
      <span className={styles.sceneOrbit} />
      <svg
        className={styles.art}
        viewBox="0 0 900 560"
        role="presentation"
        focusable="false"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="kpl-gate-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--text-1)" />
            <stop offset="0.42" stopColor="var(--gold)" />
            <stop offset="1" stopColor="var(--gold)" />
          </linearGradient>
          <linearGradient id="kpl-gate-violet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--text-2)" />
            <stop offset="0.55" stopColor="var(--brand)" />
            <stop offset="1" stopColor="var(--brand)" />
          </linearGradient>
          <linearGradient id="kpl-gate-deck-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0.44" />
            <stop offset="0.6" stopColor="var(--bg-2)" stopOpacity="0.64" />
            <stop offset="1" stopColor="var(--bg-0)" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="kpl-gate-deck-edge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0.7" />
            <stop offset="1" stopColor="var(--bg-1)" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="kpl-gate-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0.22" />
            <stop offset="0.55" stopColor="var(--brand)" stopOpacity="0.12" />
            <stop offset="1" stopColor="var(--bg-0)" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="kpl-gate-shield-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--bg-1)" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="var(--bg-1)" stopOpacity="0.76" />
            <stop offset="1" stopColor="var(--bg-0)" stopOpacity="0.94" />
          </linearGradient>
          <radialGradient id="kpl-gate-floor-glow">
            <stop offset="0" stopColor="var(--gold)" stopOpacity="0.5" />
            <stop offset="0.45" stopColor="var(--brand)" stopOpacity="0.3" />
            <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="kpl-gate-shield-glow">
            <stop offset="0" stopColor="var(--gold)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
          </radialGradient>
          <filter id="kpl-gate-soft-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id="kpl-gate-tight-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* The gold evidence network sits behind the glass so its light reads
            as refraction rather than decoration. */}
        <g className={styles.network} stroke="url(#kpl-gate-gold)" fill="none" strokeWidth="1.15">
          <path d="M138 272 286 345 405 366" opacity="0.75" />
          <path d="M126 408 274 426 388 422" opacity="0.62" />
          <path d="M770 272 616 345 500 366" opacity="0.75" />
          <path d="M788 408 638 430 522 424" opacity="0.62" />
          <path d="M286 345 138 408" opacity="0.24" />
          <path d="M616 345 788 408" opacity="0.24" />
        </g>
        <g className={styles.nodes} fill="var(--gold)">
          <circle cx="138" cy="272" r="3.4" />
          <circle cx="286" cy="345" r="2.6" />
          <circle cx="405" cy="366" r="2.2" />
          <circle cx="126" cy="408" r="3.1" />
          <circle cx="274" cy="426" r="2.4" />
          <circle cx="770" cy="272" r="3.4" />
          <circle cx="616" cy="345" r="2.6" />
          <circle cx="500" cy="366" r="2.2" />
          <circle cx="788" cy="408" r="3.1" />
          <circle cx="638" cy="430" r="2.4" />
        </g>

        {/* Pedestal. Three glass strata, each with a lit front edge. */}
        <g className={styles.pedestal}>
          <ellipse cx="450" cy="488" rx="300" ry="54" fill="url(#kpl-gate-floor-glow)" />

          <g className={styles.deckDeep}>
            <path d="M450 390 720 464 450 538 180 464Z" fill="url(#kpl-gate-deck-top)" stroke="var(--brand)" strokeOpacity="0.4" strokeWidth="1.1" />
            <path d="M180 464 450 538 450 560 180 486Z" fill="url(#kpl-gate-deck-edge)" stroke="var(--brand)" strokeOpacity="0.25" />
            <path d="M720 464 450 538 450 560 720 486Z" fill="var(--bg-0)" stroke="var(--brand)" strokeOpacity="0.3" />
            <path d="M180 464 450 538 720 464" fill="none" stroke="var(--gold)" strokeOpacity="0.55" strokeWidth="1.4" filter="url(#kpl-gate-tight-glow)" />
          </g>

          <g className={styles.deckMid}>
            <path d="M450 348 666 410 450 472 234 410Z" fill="url(#kpl-gate-deck-top)" stroke="var(--brand)" strokeOpacity="0.55" strokeWidth="1.2" />
            <path d="M234 410 450 472 450 500 234 438Z" fill="url(#kpl-gate-deck-edge)" stroke="var(--brand)" strokeOpacity="0.28" />
            <path d="M666 410 450 472 450 500 666 438Z" fill="var(--bg-1)" stroke="var(--brand)" strokeOpacity="0.32" />
            <path d="M234 410 450 472 666 410" fill="none" stroke="var(--text-1)" strokeOpacity="0.75" strokeWidth="1.4" />
          </g>

          <g className={styles.deckTop}>
            <path d="M450 308 612 356 450 404 288 356Z" fill="url(#kpl-gate-glass)" stroke="var(--brand)" strokeOpacity="0.85" strokeWidth="1.5" />
            <path d="M288 356 450 404 450 422 288 374Z" fill="var(--bg-2)" stroke="var(--brand)" strokeOpacity="0.36" />
            <path d="M612 356 450 404 450 422 612 374Z" fill="var(--bg-1)" stroke="var(--brand)" strokeOpacity="0.4" />
            <path d="M288 356 450 404 612 356" fill="none" stroke="var(--gold)" strokeOpacity="0.82" strokeWidth="1.7" filter="url(#kpl-gate-tight-glow)" />
            <path d="M346 344 450 376 554 344 450 312Z" fill="var(--brand)" fillOpacity="0.08" stroke="var(--brand)" strokeOpacity="0.28" />
            <ellipse cx="450" cy="356" rx="120" ry="26" fill="url(#kpl-gate-shield-glow)" opacity="0.55" />
          </g>

          <g className={styles.deckCore}>
            <ellipse cx="450" cy="352" rx="34" ry="9" fill="var(--gold)" opacity="0.62" filter="url(#kpl-gate-soft-glow)" />
            <ellipse cx="450" cy="350" rx="15" ry="4.5" fill="var(--text-1)" opacity="0.86" />
          </g>
        </g>

        {/* Left evidence tiles: scales and measured performance. */}
        <g className={styles.tileLeftOuter}>
          <path d="M54 196 162 224 106 278 0 250Z" fill="url(#kpl-gate-glass)" stroke="var(--brand)" strokeOpacity="0.62" strokeWidth="1.3" />
          <path d="M54 196 162 224 162 232 54 204Z" fill="var(--brand)" fillOpacity="0.16" />
          <g className={styles.tileIcon} transform="translate(54 212) rotate(-8 53 26)" stroke="var(--text-1)" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M53 6v38" />
            <path d="M36 12h34" />
            <path d="M36 12 26 34a11 11 0 0 0 20 0L36 12Z" />
            <path d="M70 12 60 34a11 11 0 0 0 20 0L70 12Z" />
            <path d="M44 44h18" />
          </g>
        </g>

        <g className={styles.tileLeftInner}>
          <path d="M34 340 146 368 88 422 0 394Z" fill="url(#kpl-gate-glass)" stroke="var(--brand)" strokeOpacity="0.55" strokeWidth="1.3" />
          <g className={styles.tileIcon} transform="translate(38 355) rotate(-7 50 25)" stroke="var(--text-2)" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M20 38v-9" />
            <path d="M34 38V17" />
            <path d="M48 38V8" />
            <path d="M62 38V24" />
            <path d="M16 44h54" />
          </g>
          <circle cx="144" cy="372" r="3" fill="var(--gold)" />
        </g>

        {/* Right evidence tiles: a signed document and a verified shield. */}
        <g className={styles.tileRightOuter}>
          <path d="M758 196 866 224 810 278 704 250Z" fill="url(#kpl-gate-glass)" stroke="var(--brand)" strokeOpacity="0.62" strokeWidth="1.3" />
          <g className={styles.tileIcon} transform="translate(752 214) rotate(7 53 26)" stroke="var(--text-1)" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M36 6h24l10 10v30H36V6Z" />
            <path d="M60 6v10h10" />
            <path d="M44 26h18" />
            <path d="M44 33h18" />
            <path d="M44 40h11" />
          </g>
          <circle cx="714" cy="246" r="3" fill="var(--gold)" />
        </g>

        <g className={styles.tileRightInner}>
          <path d="M772 340 884 368 826 422 714 394Z" fill="url(#kpl-gate-glass)" stroke="var(--brand)" strokeOpacity="0.55" strokeWidth="1.3" />
          <g className={styles.tileIcon} transform="translate(770 354) rotate(7 50 27)" stroke="var(--gold)" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M50 8 28 17v14c0 12 9 22 22 26 13-4 22-14 22-26V17L50 8Z" />
            <path d="m39 36 8 8 15-16" />
          </g>
        </g>

        {/* The shield: the one gold object in the scene. */}
        <g className={styles.shieldFloat}>
          <ellipse cx="450" cy="205" rx="126" ry="148" fill="url(#kpl-gate-shield-glow)" filter="url(#kpl-gate-soft-glow)" opacity="0.9" />
          <g className={styles.shieldArcs} fill="none" stroke="var(--gold)" strokeOpacity="0.38">
            <path d="M342 176a118 128 0 0 1 216 0" strokeDasharray="3 9" />
            <path d="M326 218a140 150 0 0 0 248 0" strokeDasharray="2 12" opacity="0.6" />
          </g>
          <path
            d="M450 76 534 111v84c0 48-33 87-84 107-51-20-84-59-84-107v-84L450 76Z"
            fill="url(#kpl-gate-shield-fill)"
            stroke="url(#kpl-gate-gold)"
            strokeWidth="4"
            strokeLinejoin="round"
            filter="url(#kpl-gate-tight-glow)"
          />
          <path
            d="M450 91 519 120v73c0 39-27 72-69 90-42-18-69-51-69-90v-73L450 91Z"
            fill="none"
            stroke="var(--gold)"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <path
            d="m409 190 30 30 57-64"
            fill="none"
            stroke="url(#kpl-gate-gold)"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#kpl-gate-tight-glow)"
          />
        </g>

        <g className={styles.sparks} fill="var(--gold)">
          <circle cx="196" cy="156" r="1.6" />
          <circle cx="710" cy="138" r="1.3" />
          <circle cx="816" cy="322" r="1.8" />
          <circle cx="88" cy="322" r="1.4" />
          <circle cx="322" cy="104" r="1.1" />
          <circle cx="580" cy="88" r="1.5" />
          <circle cx="690" cy="462" r="1.2" />
          <circle cx="220" cy="486" r="1.6" />
        </g>
      </svg>
    </div>
  );
}
