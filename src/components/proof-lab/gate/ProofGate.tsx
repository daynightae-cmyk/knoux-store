import Link from 'next/link';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { ProofGateScene } from './ProofGateScene';
import { ProofGateSignIn } from './ProofGateSignIn';
import type { AuthCapabilities } from '@/lib/auth/capabilities';
import styles from './proof-gate.module.css';

/**
 * The Proof Lab gate.
 *
 * This route sits outside the Build shell: a visitor has no workspace to see
 * until they have an identity, and the reference composition is the gate
 * itself. The scene is decorative and hidden from assistive technology; the
 * copy and the provider form are the content.
 */
export function ProofGate({
  capabilities,
  next,
}: {
  capabilities: AuthCapabilities;
  next: string;
}) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.gate} lang="en" dir="ltr">
      <div className={styles.atmosphere} aria-hidden="true">
        <span className={styles.arcOne} />
        <span className={styles.arcTwo} />
        <span className={styles.arcThree} />
        <span className={styles.stars} />
        <span className={styles.floorGrid} />
      </div>

      <div className={styles.frame}>
        <header className={styles.topbar}>
          <Link href="/" className={styles.brand} aria-label="KNOuX BUILD — Store home">
            <svg
              className={styles.brandMark}
              viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient id="proof-gate-mark" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--text-2)" />
                  <stop offset="0.55" stopColor="var(--brand)" />
                  <stop offset="1" stopColor="var(--brand)" />
                </linearGradient>
              </defs>
              {MARK_PATHS.map((path) => (
                <path key={path.id} d={path.d} fill="url(#proof-gate-mark)" />
              ))}
            </svg>
            <span className={styles.brandWord}>KNOuX</span>{' '}
            <span className={styles.buildChip}>BUILD</span>
          </Link>
          <span className={styles.crumbRule} aria-hidden="true" />
          <p className={styles.crumb}>
            BUILD <span aria-hidden="true">/</span> <strong>PROOF LAB</strong>
          </p>
        </header>

        <div className={styles.layout}>
          <section className={styles.story} aria-labelledby="proof-gate-heading">
            <p className={styles.eyebrow}>
              <span aria-hidden="true" />
              Independent evaluation workspace
            </p>
            <h1 id="proof-gate-heading" className={styles.title}>
              Proof begins
              <br />
              with <em>identity.</em>
            </h1>
            <p className={styles.lede}>
              An independent workspace for evaluating AI capabilities, comparing real performance,
              and verifying evidence.
            </p>
            <p className={styles.principle}>
              <span aria-hidden="true" />
              EVIDENCE BEFORE CLAIMS
            </p>

            <ProofGateScene />
          </section>

          <section className={styles.authCard} aria-labelledby="proof-gate-welcome">
            <div className={styles.cardBrand}>
              <span className={styles.cardMark} aria-hidden="true">
                <svg
                  viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}
                  focusable="false"
                >
                  <defs>
                    <linearGradient id="proof-gate-card-mark" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="var(--text-1)" />
                      <stop offset="1" stopColor="var(--brand)" />
                    </linearGradient>
                  </defs>
                  {MARK_PATHS.map((path) => (
                    <path key={path.id} d={path.d} fill="url(#proof-gate-card-mark)" />
                  ))}
                </svg>
              </span>
              <span>KNOUX <strong>PROOF LAB</strong></span>
            </div>

            <div className={styles.cardRule} aria-hidden="true" />
            <h2 id="proof-gate-welcome">Welcome back</h2>
            <p className={styles.cardLede}>Sign in to access your evaluation workspace.</p>
            <div className={styles.goldRule} aria-hidden="true" />
            <p className={styles.prompt}>Choose your identity provider to continue.</p>

            <ProofGateSignIn capabilities={capabilities} next={next} />

            <p className={styles.secureNote}>
              Your secure entry to the KNOUX Proof Lab workspace.
            </p>
            <p className={styles.productLine}>
              A PRODUCT OF <strong>KNOUX</strong>
            </p>
          </section>
        </div>

        <footer className={styles.gateFoot}>
          <Link href="/build" className={styles.footLink}>
            Back to KNOUX BUILD <span aria-hidden="true">↗</span>
          </Link>
          <span className={styles.footMeta}>PROOF LAB / AUTHENTICATED ACCESS</span>
        </footer>
      </div>
    </main>
  );
}
