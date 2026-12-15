'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { formatMoney } from '@/lib/commerce/money';
import type { OrderRecord } from '@/lib/commerce/types';

import styles from './store.module.css';

/**
 * Order lookup for the page a payment provider returns the buyer to.
 *
 * The page cannot read an order by reference alone: the API requires the
 * reference and the exact email the order was placed with, and answers a wrong
 * pair with the same 404 as an unknown reference. That is the ownership check,
 * and this component does not work around it.
 *
 * Nothing here claims a payment succeeded. The status shown is the one the
 * store has recorded — a webhook or an operator confirmation — never the
 * `paid=1` query parameter the provider appended.
 */
export function OrderLookup({
  reference,
  returned,
  cancelled,
}: {
  reference: string;
  returned: boolean;
  cancelled: boolean;
}) {
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'not-found' | 'error'>('idle');

  async function lookUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('loading');
    try {
      const response = await fetch(
        `/api/store/orders/${encodeURIComponent(reference)}?email=${encodeURIComponent(email)}`,
        { cache: 'no-store' },
      );
      if (response.status === 404) {
        setOrder(null);
        setState('not-found');
        return;
      }
      if (!response.ok) {
        setState('error');
        return;
      }
      const data = (await response.json()) as { order?: OrderRecord };
      if (!data.order) {
        setOrder(null);
        setState('not-found');
        return;
      }
      setOrder(data.order);
      setState('idle');
    } catch {
      setState('error');
    }
  }

  const paymentLine = order
    ? order.paymentStatus === 'succeeded'
      ? 'Payment confirmed by the store.'
      : order.paymentStatus === 'refunded'
        ? 'This payment was refunded.'
        : 'Payment has not been confirmed by the store. Do not pay again until you check this state.'
    : null;

  return (
    <section className={styles.store} aria-label="KNOuX Store order">
      <header className={styles.storeHead}>
        <p className={styles.kicker}><i aria-hidden="true" /> ORDER</p>
        <div className={styles.storeHeadRow}>
          <div>
            <h1 className={styles.storeTitle}>Order <span className={styles.mono}>{reference}</span></h1>
            <p className={styles.storeLede}>
              An order is shown only with its reference and the email it was placed with. The state below is what the
              store has recorded.
            </p>
          </div>
          <div className={styles.storeSignal} role="status" aria-live="polite">
            <span className={styles.storeSignalLabel}>PAYMENT</span>
            <strong>{order ? order.paymentStatus : 'Not read yet'}</strong>
            <small>{order ? order.status.replace('_', ' ') : 'Look the order up below'}</small>
          </div>
        </div>
      </header>

      {returned ? (
        <p className={styles.notice}>
          The payment provider returned you to this page. That is not proof of payment by itself: the store shows a
          payment only after the provider&apos;s webhook or an operator confirms it.
        </p>
      ) : null}
      {cancelled ? (
        <p className={`${styles.notice} ${styles['notice--warn']}`}>
          The payment provider reports that you cancelled. If a charge still appears, check the order below before
          paying again.
        </p>
      ) : null}

      {order ? (
        <div className={styles.stack}>
          <div className={`${styles.notice} ${order.paymentStatus === 'succeeded' ? styles['notice--ok'] : styles['notice--warn']}`}>
            <p>{paymentLine}</p>
          </div>
          <div className={styles.panel}>
            <h2 className={styles.cardTitle}>What the store recorded</h2>
            <div className={styles.summaryRow}><span>Status</span><span>{order.status.replace('_', ' ')}</span></div>
            <div className={styles.summaryRow}><span>Payment</span><span>{order.paymentStatus}</span></div>
            <div className={styles.summaryRow}><span>Placed</span><span>{order.createdAt}</span></div>
            <ul className={styles.lineList}>
              {order.items.map((item) => (
                <li key={`${item.variantId}-${item.sku}`} className={styles.line}>
                  <div className={styles.lineBody}>
                    <p className={styles.lineName}>{item.quantity} x {item.name}</p>
                    <p className={`${styles.lineMeta} ${styles.mono}`}>{item.sku}</p>
                  </div>
                  <span className={styles.price}>{formatMoney(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className={`${styles.summaryRow} ${styles['summaryRow--total']}`}>
              <span>Total</span><span>{formatMoney(order.total)}</span>
            </div>
          </div>
          <p><Link className={styles.button} href="/store">Back to the store</Link></p>
        </div>
      ) : (
        <form className={styles.stack} onSubmit={lookUp}>
          {state === 'not-found' ? (
            <p className={`${styles.notice} ${styles['notice--warn']}`}>
              No order matches that reference and email pair. Check both and try again.
            </p>
          ) : null}
          {state === 'error' ? (
            <p className={`${styles.notice} ${styles['notice--warn']}`}>
              The order could not be read right now. This is an outage, not evidence that the order is missing.
            </p>
          ) : null}
          <div className={styles.field}>
            <label htmlFor="lookup-email">Email used for the order</label>
            <input
              id="lookup-email"
              className={styles.input}
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <button type="submit" className={`${styles.button} ${styles['button--primary']}`} disabled={state === 'loading'}>
            {state === 'loading' ? 'Reading the order.' : 'Read the order'}
          </button>
        </form>
      )}
    </section>
  );
}
