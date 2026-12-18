'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { CatalogProduct, OrderRecord } from '@/lib/commerce/types';
import {
  buildCatalog,
  buildInvoice,
  buildPageRecord,
  buildReceipt,
  buildStatement,
  issueDocument,
  type DocumentKind,
  type PageFacts,
  type PaperSize,
} from '@/lib/documents';
import styles from './DocumentCenter.module.css';

/**
 * The document hub.
 *
 * One floating entry on every page of the store, because a document is not a
 * feature of one screen: the invoice belongs to the order, the receipt to the
 * payment, the page record to whatever page the visitor is reading. The hub
 * decides what can be issued here from what the store actually holds — an
 * order in this browser, the public catalog, the current route — and says so
 * plainly when something is not available instead of offering a dead button.
 *
 * The PDF itself is produced by `@/lib/documents`, which is the same code the
 * order screen uses for its inline “Invoice” action, so the floating entry and
 * the contextual one can never print two different papers.
 */

const ORDER_KEY = 'knoux.store.last-order.v1';

type Tone = 'idle' | 'busy' | 'ok' | 'error';
type Status = { tone: Tone; text: string };
type OrderState = 'idle' | 'loading' | 'ready' | 'absent' | 'error';

type Offer = {
  kind: DocumentKind;
  title: string;
  blurb: string;
  icon: 'invoice' | 'receipt' | 'statement' | 'page' | 'catalog';
  needs: 'order' | 'settled-order' | 'none';
  storeOnly?: boolean;
};

const OFFERS: readonly Offer[] = [
  {
    kind: 'invoice',
    title: 'Paid invoice',
    blurb: 'The order, its lines and totals, followed by the service rights that accompany it.',
    icon: 'invoice',
    needs: 'order',
  },
  {
    kind: 'receipt',
    title: 'Payment receipt',
    blurb: 'Proof of the amount received against the order reference, with the payment record page.',
    icon: 'receipt',
    needs: 'settled-order',
  },
  {
    kind: 'statement',
    title: 'Order statement',
    blurb: 'One order read as a statement: what was bought, what it cost, what remains open.',
    icon: 'statement',
    needs: 'order',
  },
  {
    kind: 'page-record',
    title: 'Page record',
    blurb: 'A document of record for this page — what it presented, when, and what it does not claim.',
    icon: 'page',
    needs: 'none',
  },
  {
    kind: 'catalog',
    title: 'Catalog sheet',
    blurb: 'Every published entry with its price, issued as a printable sheet.',
    icon: 'catalog',
    needs: 'none',
    storeOnly: true,
  },
];

function readLastOrder(): { reference: string; email: string } | null {
  try {
    const raw = window.localStorage.getItem(ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { reference?: unknown; email?: unknown };
    if (typeof parsed.reference !== 'string' || typeof parsed.email !== 'string') return null;
    if (!parsed.reference.trim() || !parsed.email.trim()) return null;
    return { reference: parsed.reference.trim(), email: parsed.email.trim() };
  } catch {
    return null;
  }
}

function pageFacts(pathname: string): PageFacts {
  const description = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
  const rawTitle = document.title || 'KNOuX';
  const title = rawTitle.split(/\s+[—–-]\s+/)[0].trim() || rawTitle;
  const segment = pathname.split('/').filter(Boolean)[0];
  const section = segment ? segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ') : 'Home';
  return {
    path: pathname,
    title,
    description,
    section,
    language: document.documentElement.lang || 'en',
  };
}

function Icon({ name }: { name: Offer['icon'] }) {
  const common = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (name) {
    case 'invoice':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M6 3h9l3 3v15H6z" />
          <path d="M15 3v3h3M9 12h6M9 15.5h6M9 8.5h3" />
        </svg>
      );
    case 'receipt':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
          <path d="M9 8h6M9 12h6" />
        </svg>
      );
    case 'statement':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M4 5h16M4 10h16M4 15h10M4 20h7" />
        </svg>
      );
    case 'catalog':
      return (
        <svg {...common} aria-hidden="true">
          <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
        </svg>
      );
    default:
      return (
        <svg {...common} aria-hidden="true">
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
        </svg>
      );
  }
}

export function DocumentCenter() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<DocumentKind>('invoice');
  const [size, setSize] = useState<PaperSize>('a4');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>({ tone: 'idle', text: '' });
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [orderState, setOrderState] = useState<OrderState>('idle');

  const fabRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const railRoute = pathname?.startsWith('/build') ?? false;
  const storeRoute = pathname === '/store' || pathname?.startsWith('/store/') || pathname?.startsWith('/products');

  const loadOrder = useCallback(async () => {
    const stored = readLastOrder();
    if (!stored) {
      setOrderState('absent');
      setOrder(null);
      return;
    }
    setOrderState('loading');
    try {
      const query = new URLSearchParams({ email: stored.email });
      const response = await fetch(`/api/store/orders/${encodeURIComponent(stored.reference)}?${query}`, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (response.status === 404) {
        setOrderState('absent');
        setOrder(null);
        return;
      }
      if (!response.ok) throw new Error(`order ${response.status}`);
      const payload = (await response.json()) as { order?: OrderRecord };
      if (!payload.order) {
        setOrderState('absent');
        return;
      }
      setOrder(payload.order);
      setOrderState('ready');
    } catch {
      setOrderState('error');
      setOrder(null);
    }
  }, []);

  // VISUAL_R3: the floating FAB is no longer drawn over the Build workspace.
  // The hub's Documents control lives in a reserved sidebar dock slot and
  // opens this same real sheet through a small, explicit event.
  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      setOpen(detail?.open ?? true);
      if (orderState === 'idle') void loadOrder();
    };
    window.addEventListener('knoux:document-hub', onOpen);
    return () => window.removeEventListener('knoux:document-hub', onOpen);
  }, [loadOrder, orderState]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        fabRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || !sheetRef.current) return;
      const focusable = sheetRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const availability = useCallback(
    (offer: Offer): { ok: boolean; reason?: string } => {
      if (offer.storeOnly && !storeRoute) return { ok: false, reason: 'Store pages only' };
      if (offer.needs === 'none') return { ok: true };
      if (orderState === 'loading') return { ok: false, reason: 'Reading your order' };
      if (orderState === 'error') return { ok: false, reason: 'Order lookup failed' };
      if (orderState === 'absent' || !order) return { ok: false, reason: 'No order in this browser' };
      if (offer.needs === 'settled-order' && order.paymentStatus !== 'succeeded') {
        return { ok: false, reason: 'Payment not settled' };
      }
      return { ok: true };
    },
    [order, orderState, storeRoute],
  );

  const activeOffer = useMemo(() => {
    const offer = OFFERS.find((item) => item.kind === chosen);
    return offer ?? OFFERS[0];
  }, [chosen]);

  const issue = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setStatus({ tone: 'busy', text: 'Composing the document…' });
    try {
      const now = new Date();
      let model;
      if (chosen === 'page-record') {
        model = buildPageRecord(pageFacts(pathname ?? '/'), now);
      } else if (chosen === 'catalog') {
        const response = await fetch('/api/store/catalog', { credentials: 'same-origin', cache: 'no-store' });
        if (!response.ok) throw new Error(`catalog ${response.status}`);
        const payload = (await response.json()) as { products?: CatalogProduct[]; currency?: string };
        const products = payload.products ?? [];
        if (products.length === 0) throw new Error('The catalog returned no published entries.');
        model = buildCatalog(products, payload.currency ?? 'AED', now);
      } else {
        if (!order) throw new Error('No order record is available in this browser.');
        model = chosen === 'receipt' ? buildReceipt(order) : chosen === 'statement' ? buildStatement(order) : buildInvoice(order);
      }
      const result = await issueDocument(model, size);
      const kb = Math.max(1, Math.round(result.bytes / 1024));
      setStatus({
        tone: 'ok',
        text: `Saved ${result.filename} · ${result.pages} page${result.pages === 1 ? '' : 's'} · ${kb} KB`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The document could not be produced.';
      setStatus({ tone: 'error', text: message });
    } finally {
      setBusy(false);
    }
  }, [busy, chosen, order, pathname, size]);

  const printPage = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => window.print(), 120);
  }, []);

  const unavailableNote =
    orderState === 'absent'
      ? 'Order documents appear once an order has been placed in this browser.'
      : orderState === 'error'
        ? 'The store could not read your last order just now. Page and catalog documents still work.'
        : null;

  return (
    <>
      {/* In development Next.js pins its own status badge to the bottom-left
          corner at the maximum z-index. The hub steps above it rather than
          trading clicks with the framework; production has no badge and keeps
          the true 22px corner. */}
      <div
        className={styles.root}
        data-rail={railRoute ? 'true' : 'false'}
        data-dev={process.env.NODE_ENV !== 'production' ? 'true' : 'false'}
        data-print-hide
      >
        <button
          ref={fabRef}
          type="button"
          className={styles.fab}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Open the document hub"
          onClick={() => {
            const next = !open;
            setOpen(next);
            if (next && orderState === 'idle') void loadOrder();
          }}
        >
          <svg className={styles.fabGlyph} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 3.5h7.5L19 8v12.5H7z" />
            <path d="M14.5 3.5V8H19" />
            <path d="M10 12h6M10 15.5h4.5" />
          </svg>
          {order ? <span className={styles.fabDot} aria-hidden="true" /> : null}
        </button>
        {/* The visible word is a hover hint for sighted users; the button's
            aria-label is the accessible name. Keeping the duplicate text out of
            the accessibility tree also keeps axe's best-practice `region` rule
            satisfied: this floating control sits outside the page landmarks by
            design, and a bare text node outside a landmark is flagged. */}
        <span className={styles.label} aria-hidden="true">Documents</span>
      </div>

      {open ? (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            className={styles.sheet}
            data-dev={process.env.NODE_ENV !== 'production' ? 'true' : 'false'}
            role="dialog"
            aria-modal="true"
            aria-labelledby="document-hub-title"
            ref={sheetRef}
          >
            <header className={styles.head}>
              <div>
                <div className={styles.eyebrow}>KNOuX Document Hub</div>
                <h2 className={styles.title} id="document-hub-title">
                  Issue a document
                </h2>
                <p className={styles.subtitle}>
                  Printed from the record the store holds — never from a sample. On A4: the document, then the rights
                  that come with it.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                className={styles.close}
                onClick={() => {
                  setOpen(false);
                  fabRef.current?.focus();
                }}
                aria-label="Close the document hub"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            <div className={styles.body}>
              <div className={styles.groupLabel}>Available documents</div>
              <ul className={styles.offers}>
                {OFFERS.map((offer) => {
                  const state = availability(offer);
                  return (
                    <li key={offer.kind}>
                      <button
                        type="button"
                        className={styles.offer}
                        aria-pressed={chosen === offer.kind}
                        disabled={!state.ok}
                        onClick={() => {
                          setChosen(offer.kind);
                          setStatus({ tone: 'idle', text: '' });
                        }}
                      >
                        <span className={styles.offerIcon}>
                          <Icon name={offer.icon} />
                        </span>
                        <span>
                          <span className={styles.offerTitle}>{offer.title}</span>
                          <span className={styles.offerBlurb}>{offer.blurb}</span>
                          <span className={styles.offerMeta}>{state.ok ? `Ready · ${size === 'a4' ? 'A4' : 'A5 compact'}` : state.reason}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className={styles.options}>
                <div className={styles.segmented} role="group" aria-label="Paper size">
                  <button
                    type="button"
                    className={styles.segment}
                    aria-pressed={size === 'a4'}
                    onClick={() => setSize('a4')}
                  >
                    A4
                  </button>
                  <button
                    type="button"
                    className={styles.segment}
                    aria-pressed={size === 'a5'}
                    onClick={() => setSize('a5')}
                  >
                    A5
                  </button>
                </div>
                <div className={styles.hint}>
                  {activeOffer.kind === 'page-record' ? 'This page, as it stands now' : 'From your order record'}
                </div>
              </div>

              {unavailableNote ? <p className={styles.note}>{unavailableNote}</p> : null}
            </div>

            <footer className={styles.foot}>
              <button type="button" className={styles.primary} onClick={issue} disabled={busy} aria-busy={busy}>
                {busy ? <span className={styles.spinner} aria-hidden="true" /> : null}
                {busy ? 'Producing PDF…' : 'Download PDF'}
              </button>
              <button type="button" className={styles.secondary} onClick={printPage}>
                Print this page instead
              </button>
              <div className={styles.status} data-tone={status.tone} role="status" aria-live="polite">
                {status.text || 'PDF/A-ready vector text · fonts embedded'}
              </div>
            </footer>
          </div>
        </>
      ) : null}
    </>
  );
}