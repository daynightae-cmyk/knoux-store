'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatMoney } from '@/lib/commerce/money';
import type {
  CatalogProduct,
  CatalogVariant,
  OrderRecord,
  PaymentStart,
  PricedCart,
  ShippingAddress,
  ShippingMethod,
} from '@/lib/commerce/types';

import styles from './store.module.css';

/**
 * The KNOuX Store storefront.
 *
 * One experience, four views - catalog, product, cart, checkout - driven by the
 * server's own endpoints. Prices are never computed here: every total comes
 * back from `/api/store/quote`, which prices against the server's catalog. The
 * browser only remembers which variants and quantities the visitor chose.
 *
 * When no product is published yet the catalog shows an honest empty state
 * rather than a fixture; when no payment provider is configured the checkout
 * refuses and says so, and no order is created.
 */

const CART_KEY = 'knoux.store.cart.v1';
const ORDER_KEY = 'knoux.store.last-order.v1';

type CartLine = { variantId: string; quantity: number };
type View = 'catalog' | 'product' | 'cart' | 'checkout' | 'order';

const EMPTY_CART: CartLine[] = [];

/**
 * A monotonic suffix for the fallback idempotency key.
 *
 * The key only needs to be unique per checkout attempt, not unpredictable.
 * A process counter is enough and, unlike `Math.random()`, is not a weak
 * generator standing in for an identifier the server trusts.
 */
let keySuffix = 0;
function nextKeySuffix(): string {
  keySuffix = (keySuffix + 1) % 0xff_ffff;
  return keySuffix.toString(36);
}

/**
 * The unresolved checkout attempt, kept across reloads.
 *
 * A key is per attempt, and an attempt is the exact payload that was sent. The
 * signature makes that explicit: editing the cart or the address starts a new
 * attempt with a new key, while retrying the same payload reuses the key — so
 * the server can return the order the first request created instead of making
 * a second one.
 */
const CHECKOUT_ATTEMPT_KEY = 'knoux.store.checkout-attempt.v1';

type CheckoutAttempt = { key: string; signature: string };

function readCheckoutAttempt(): CheckoutAttempt | null {
  try {
    const raw = window.localStorage.getItem(CHECKOUT_ATTEMPT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CheckoutAttempt> | null;
    return typeof parsed?.key === 'string' && typeof parsed?.signature === 'string'
      ? { key: parsed.key, signature: parsed.signature }
      : null;
  } catch {
    return null;
  }
}

function writeCheckoutAttempt(attempt: CheckoutAttempt | null): void {
  try {
    if (attempt) window.localStorage.setItem(CHECKOUT_ATTEMPT_KEY, JSON.stringify(attempt));
    else window.localStorage.removeItem(CHECKOUT_ATTEMPT_KEY);
  } catch {
    /* storage disabled: the attempt lives for this page only */
  }
}

type ReconciledOrder = { reference: string; status: string; paymentStatus: string };
type ReconcileOutcome =
  | { kind: 'found'; order: ReconciledOrder }
  | { kind: 'absent' }
  | { kind: 'unavailable' };

/**
 * Ask the server what the attempt's key produced.
 *
 * `absent` is a real answer ("no order"), not a guess, and it is the only
 * answer that permits telling the buyer nothing was charged.
 */
async function reconcileCheckout(idempotencyKey: string): Promise<ReconcileOutcome> {
  try {
    const response = await fetch('/api/store/checkout/reconcile', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ idempotencyKey }),
    });
    if (!response.ok) return { kind: 'unavailable' };
    const data = (await response.json().catch(() => null)) as
      | { found?: boolean; order?: Partial<ReconciledOrder> | null }
      | null;
    if (data?.found && typeof data.order?.reference === 'string') {
      return {
        kind: 'found',
        order: {
          reference: data.order.reference,
          status: typeof data.order.status === 'string' ? data.order.status : 'unknown',
          paymentStatus: typeof data.order.paymentStatus === 'string' ? data.order.paymentStatus : 'unknown',
        },
      };
    }
    return { kind: 'absent' };
  } catch {
    return { kind: 'unavailable' };
  }
}

function moneyText(value: { amountMinor: number; currency: string }): string {
  return formatMoney({ amountMinor: value.amountMinor, currency: value.currency });
}

const EMPTY_ADDRESS: ShippingAddress = {
  name: '',
  line1: '',
  city: '',
  country: '',
  region: '',
  postalCode: '',
  phone: '',
};

export function StoreFront() {
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [currency, setCurrency] = useState('USD');
  const [catalogState, setCatalogState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [catalogAttempt, setCatalogAttempt] = useState(0);

  const [cart, setCart] = useState<CartLine[]>(EMPTY_CART);
  const [quote, setQuote] = useState<PricedCart | null>(null);
  const [shippingMethodId, setShippingMethodId] = useState('');
  const [couponCode, setCouponCode] = useState('');

  const [view, setView] = useState<View>('catalog');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  // Discovery state. These only ever filter the server's catalog; they never
  // manufacture a product or a price to make the grid look populated.
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [family, setFamily] = useState('all');
  const [sort, setSort] = useState<'featured' | 'name' | 'price-low' | 'price-high'>('featured');

  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [reconciled, setReconciled] = useState<ReconciledOrder | null>(null);
  const [placed, setPlaced] = useState<{ order: OrderRecord; payment: PaymentStart } | null>(null);

  const quoteToken = useRef(0);

  // Read the catalog from the server. A failure is a real 503 from the
  // commerce backend, so the store says the catalog is unavailable instead of
  // substituting products the owner never published.
  useEffect(() => {
    let alive = true;
    fetch('/api/store/catalog', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('catalog');
        return response.json() as Promise<{ currency: string; products: CatalogProduct[]; shippingMethods: ShippingMethod[] }>;
      })
      .then((data) => {
        if (!alive) return;
        setCatalog(data.products);
        setShippingMethods(data.shippingMethods);
        setCurrency(data.currency);
        setCatalogState('ready');
      })
      .catch(() => alive && setCatalogState('error'));
    return () => {
      alive = false;
    };
  }, [catalogAttempt]);

  // Retry is a user action, so the loading transition belongs to the handler
  // rather than to an effect body (which would cascade a render on mount).
  const retryCatalog = useCallback(() => {
    setCatalogState('loading');
    setCatalogAttempt((attempt) => attempt + 1);
  }, []);

  // Restore the cart. Read inside a microtask so the effect body does not
  // synchronously set state (which would cascade a render on every mount).
  useEffect(() => {
    let alive = true;
    void Promise.resolve().then(() => {
      if (!alive) return;
      try {
        const raw = window.localStorage.getItem(CART_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          setCart(parsed.filter((line) => typeof line.variantId === 'string' && Number.isInteger(line.quantity)));
        }
      } catch {
        /* a corrupt cart is simply empty */
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* storage disabled: the cart stays in memory */
    }
  }, [cart]);

  // Price the cart on the server whenever it, the coupon or the method changes.
  // An empty cart keeps the last quote; the cart view does not render a total
  // for an empty cart, so a stale quote is never shown.
  useEffect(() => {
    if (!cart.length) return;
    const token = ++quoteToken.current;
    fetch('/api/store/quote', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lines: cart, couponCode: couponCode || undefined, shippingMethodId: shippingMethodId || undefined }),
    })
      .then(async (response) => {
        const data = (await response.json()) as PricedCart | { error: string };
        if (token !== quoteToken.current) return;
        if ('lines' in data) setQuote(data);
      })
      .catch(() => undefined);
  }, [cart, couponCode, shippingMethodId]);

  const productsBySlug = useMemo(() => new Map(catalog.map((product) => [product.slug, product])), [catalog]);
  const activeProduct = activeSlug ? productsBySlug.get(activeSlug) ?? null : null;
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const addToCart = useCallback((variant: CatalogVariant) => {
    setCart((current) => {
      const existing = current.find((line) => line.variantId === variant.id);
      if (existing) return current.map((line) => (line.variantId === variant.id ? { ...line, quantity: Math.min(99, line.quantity + 1) } : line));
      return [...current, { variantId: variant.id, quantity: 1 }];
    });
    setView('cart');
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setCart((current) => (quantity < 1 ? current.filter((line) => line.variantId !== variantId) : current.map((line) => (line.variantId === variantId ? { ...line, quantity: Math.min(99, quantity) } : line))));
  }, []);

  const placeOrder = useCallback(async () => {
    setPlacing(true);
    setCheckoutError(null);
    setReconciled(null);

    const payload = {
      email,
      lines: cart,
      shippingAddress: address,
      shippingMethodId: shippingMethodId || undefined,
      couponCode: couponCode || undefined,
      note: note || undefined,
    };
    const signature = JSON.stringify(payload);
    const stored = readCheckoutAttempt();
    const idempotencyKey =
      stored && stored.signature === signature
        ? stored.key
        : globalThis.crypto?.randomUUID?.() ?? `key-${Date.now().toString(36)}-${nextKeySuffix()}`;
    writeCheckoutAttempt({ key: idempotencyKey, signature });

    const resolveUnknownOutcome = async (key: string) => {
      const outcome = await reconcileCheckout(key);
      if (outcome.kind === 'found') {
        setReconciled(outcome.order);
        return;
      }
      if (outcome.kind === 'absent') {
        setCheckoutError(
          'The checkout did not reach the order service, so no order exists and nothing was charged. Retry when ready.',
        );
        return;
      }
      setCheckoutError(
        'The checkout outcome could not be confirmed. If a payment page was shown, do not pay again — retry this checkout, which reuses the same key and returns the same order.',
      );
    };

    try {
      const response = await fetch('/api/store/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ idempotencyKey, ...payload }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; order?: OrderRecord; payment?: PaymentStart }
        | null;

      if (response.ok && data?.ok && data.order) {
        // The attempt is resolved; the next order must get its own key.
        writeCheckoutAttempt(null);
        setPlaced({
          order: data.order,
          payment:
            data.payment ?? {
              kind: 'error',
              code: 'missing-payment-state',
              message: 'The order was placed, but its payment state was not returned.',
            },
        });
        setCart(EMPTY_CART);
        setView('order');
        try {
          window.localStorage.setItem(ORDER_KEY, JSON.stringify({ reference: data.order.reference, email }));
        } catch {
          /* ignore */
        }
        if (data.payment?.kind === 'redirect' && typeof data.payment.url === 'string') {
          window.location.assign(data.payment.url);
        }
        return;
      }

      if (response.status >= 400 && response.status < 500) {
        // The server refused this attempt before or while pricing it; there is
        // no order to reconcile. Clear the key so a corrected cart starts clean.
        writeCheckoutAttempt(null);
        setCheckoutError(typeof data?.message === 'string' ? data.message : 'The order could not be placed.');
        return;
      }

      // A 5xx is not proof that nothing happened: the order may have been
      // written before the failure. Ask the key what exists before saying
      // anything about a charge.
      await resolveUnknownOutcome(idempotencyKey);
    } catch {
      await resolveUnknownOutcome(idempotencyKey);
    } finally {
      setPlacing(false);
    }
  }, [address, cart, couponCode, email, note, shippingMethodId]);

  function openProduct(slug: string) {
    setActiveSlug(slug);
    setView('product');
  }

  const kinds = useMemo(() => ['all', ...new Set(catalog.map((product) => product.kind))], [catalog]);
  const families = useMemo(
    () => ['all', ...new Set(catalog.map((product) => product.family).filter((value): value is string => Boolean(value)))],
    [catalog],
  );

  return (
    <section className={styles.store} aria-label="KNOuX Store">
      <header className={styles.storeHead}>
        <p className={styles.kicker}><i aria-hidden="true" /> THE KNOUX STORE</p>
        <div className={styles.storeHeadRow}>
          <div>
            <h1 className={styles.storeTitle}>Systems made to be <em>owned.</em></h1>
            <p className={styles.storeLede}>Software, licences and delivery from the KNOuX catalogue. Prices are the operator&rsquo;s real prices; an entry without one is quoted, never guessed.</p>
          </div>
          <div className={styles.storeSignal} role="status" aria-live="polite">
            <span className={styles.storeSignalLabel}>CATALOGUE</span>
            <strong>{catalogState === 'ready' ? `${catalog.length} published` : catalogState === 'error' ? 'Unavailable' : 'Reading\u2026'}</strong>
            <small>{catalogState === 'ready' ? `${cartCount} item${cartCount === 1 ? '' : 's'} in cart \u00b7 ${currency}` : catalogState === 'error' ? 'The shop has not invented a replacement.' : 'Contacting the commerce service'}</small>
          </div>
        </div>
      </header>

      <div className={styles.toolbar}>
        <nav className={styles.tabs} aria-label="Store sections">
          <button type="button" className={styles.tab} aria-current={view === 'catalog' || view === 'product'} onClick={() => setView('catalog')}>Catalog</button>
          <button type="button" className={styles.tab} aria-current={view === 'cart' || view === 'checkout'} onClick={() => setView('cart')}>Cart{cartCount ? ` (${cartCount})` : ''}</button>
        </nav>
        <span className={styles.spacer} />
        <span className={styles.muted} style={{ fontSize: 13 }}>Currency {currency}</span>
      </div>

      {view === 'catalog' ? (
        <CatalogView
          catalog={catalog}
          state={catalogState}
          query={query}
          setQuery={setQuery}
          kind={kind}
          setKind={setKind}
          kinds={kinds}
          family={family}
          setFamily={setFamily}
          families={families}
          sort={sort}
          setSort={setSort}
          onRetry={retryCatalog}
          onOpen={openProduct}
          onAdd={addToCart}
        />
      ) : null}

      {view === 'product' && activeProduct ? (
        <ProductView product={activeProduct} onBack={() => setView('catalog')} onAdd={(variant) => { addToCart(variant); setView('cart'); }} />
      ) : null}

      {view === 'cart' ? (
        <CartView
          cart={cart}
          quote={quote}
          shippingMethods={shippingMethods}
          shippingMethodId={shippingMethodId}
          setShippingMethodId={setShippingMethodId}
          couponCode={couponCode}
          setCouponCode={setCouponCode}
          setQuantity={setQuantity}
          onCheckout={() => { setView('checkout'); setCheckoutError(null); }}
          onBrowse={() => setView('catalog')}
        />
      ) : null}

      {view === 'checkout' ? (
        <CheckoutView
          email={email}
          setEmail={setEmail}
          address={address}
          setAddress={setAddress}
          note={note}
          setNote={setNote}
          quote={quote}
          placing={placing}
          error={checkoutError}
          reconciled={reconciled}
          onPlace={placeOrder}
          onBack={() => setView('cart')}
        />
      ) : null}

      {view === 'order' && placed ? <OrderView placed={placed} onContinue={() => setView('catalog')} /> : null}
    </section>
  );
}

function productPrice(product: CatalogProduct) {
  const active = product.variants.filter((variant) => variant.active);
  const priced = active.filter((variant) => variant.price);
  return priced.length
    ? priced.reduce((min, variant) => (variant.price!.amountMinor < min.price!.amountMinor ? variant : min), priced[0]).price
    : null;
}

function ProductArt({ product }: { product: CatalogProduct }) {
  const initials = product.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  return (
    <div className={styles.productArt} aria-hidden="true">
      {product.imagePath ? (
        // eslint-disable-next-line @next/next/no-img-element -- owner-published catalog asset, not a placeholder
        <img src={product.imagePath} alt="" loading="lazy" />
      ) : (
        <span className={styles.productMonogram}>{initials}</span>
      )}
      <span className={styles.productArtRule} />
      <span className={styles.productKind}>{product.kind}</span>
    </div>
  );
}

function CatalogView({ catalog, state, query, setQuery, kind, setKind, kinds, family, setFamily, families, sort, setSort, onRetry, onOpen, onAdd }: {
  catalog: CatalogProduct[];
  state: 'loading' | 'ready' | 'error';
  query: string;
  setQuery: (value: string) => void;
  kind: string;
  setKind: (value: string) => void;
  kinds: string[];
  family: string;
  setFamily: (value: string) => void;
  families: string[];
  sort: 'featured' | 'name' | 'price-low' | 'price-high';
  setSort: (value: 'featured' | 'name' | 'price-low' | 'price-high') => void;
  onRetry: () => void;
  onOpen: (slug: string) => void;
  onAdd: (variant: CatalogVariant) => void;
}) {
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = catalog.filter((product) => {
      if (kind !== 'all' && product.kind !== kind) return false;
      if (family !== 'all' && product.family !== family) return false;
      if (!needle) return true;
      return [product.name, product.summary, product.description, product.family, product.version]
        .some((value) => value?.toLowerCase().includes(needle));
    });
    const priceOf = (product: CatalogProduct) => productPrice(product)?.amountMinor ?? Number.POSITIVE_INFINITY;
    if (sort === 'name') return matches.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'price-low') return matches.sort((a, b) => priceOf(a) - priceOf(b) || a.sortOrder - b.sortOrder);
    if (sort === 'price-high') return matches.sort((a, b) => {
      const aPrice = priceOf(a);
      const bPrice = priceOf(b);
      return (aPrice === Number.POSITIVE_INFINITY ? -1 : bPrice === Number.POSITIVE_INFINITY ? 1 : bPrice - aPrice) || a.sortOrder - b.sortOrder;
    });
    return matches;
  }, [catalog, family, kind, query, sort]);

  if (state === 'loading') {
    return (
      <div className={styles.statePanel} role="status" aria-live="polite">
        <span className={styles.stateCode}>READING / CATALOGUE</span>
        <h2>The catalogue is being read.</h2>
        <p>Products appear only after the commerce service answers. No sample product is shown meanwhile.</p>
        <div className={styles.stateSkeletons} aria-hidden="true"><i /><i /><i /></div>
      </div>
    );
  }
  if (state === 'error') {
    return (
      <div className={`${styles.statePanel} ${styles.statePanelWarn}`} role="alert">
        <span className={styles.stateCode}>COMMERCE / UNAVAILABLE</span>
        <h2>The catalog could not be read right now.</h2>
        <p>The storefront is connected to the real commerce service, and that service did not answer. Nothing is shown in its place, and no order can be placed until it does.</p>
        <div className={styles.stateActions}>
          <button type="button" className={`${styles.button} ${styles['button--primary']}`} onClick={onRetry}>Retry the catalogue</button>
          <Link className={styles.button} href="/store/admin">Open the back office</Link>
        </div>
      </div>
    );
  }
  if (!catalog.length) {
    return (
      <div className={styles.statePanel}>
        <span className={styles.stateCode}>CATALOGUE / EMPTY</span>
        <h2>The store is being stocked.</h2>
        <p>No product is published yet. Real products, prices and stock are entered by an operator in the back office; this store never invents a product or a price.</p>
        <div className={styles.stateActions}>
          <button type="button" className={styles.button} onClick={onRetry}>Check again</button>
          <Link className={`${styles.button} ${styles['button--primary']}`} href="/store/admin">Open the back office</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      <div className={styles.discovery} role="group" aria-label="Catalogue filters">
        <label className={styles.search}>
          <span className={styles.visuallyHidden}>Search the catalogue</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search software, licences, services\u2026" maxLength={120} />
        </label>
        <div className={styles.kindTabs} role="group" aria-label="Product kind">
          {kinds.map((value) => (
            <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}>
              {value === 'all' ? 'All entries' : value}
            </button>
          ))}
        </div>
        <div className={styles.filterRow}>
          {families.length > 1 ? (
            <label className={styles.compactField}>
              <span>Family</span>
              <select value={family} onChange={(event) => setFamily(event.target.value)}>
                {families.map((value) => <option key={value} value={value}>{value === 'all' ? 'All families' : value}</option>)}
              </select>
            </label>
          ) : null}
          <label className={styles.compactField}>
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
              <option value="featured">Featured order</option>
              <option value="name">Name A\u2013Z</option>
              <option value="price-low">Price, low first</option>
              <option value="price-high">Price, high first</option>
            </select>
          </label>
          <span className={styles.resultCount} aria-live="polite">{filtered.length} / {catalog.length} entries</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={styles.statePanel} role="status">
          <span className={styles.stateCode}>FILTER / NO MATCH</span>
          <h2>No published entry matches those filters.</h2>
          <p>That is a filter result, not an empty catalogue. Clear the filters to see all {catalog.length} published entries.</p>
          <div className={styles.stateActions}>
            <button type="button" className={styles.button} onClick={() => { setQuery(''); setKind('all'); setFamily('all'); }}>Clear filters</button>
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((product, index) => {
            const active = product.variants.filter((variant) => variant.active);
            const from = productPrice(product);
            const buyable = active.find((variant) => variant.price && (variant.stockPolicy === 'unlimited' || variant.stockQty > 0));
            return (
              <article key={product.id} className={styles.card} data-index={String(index + 1).padStart(2, '0')}>
                <ProductArt product={product} />
                <div className={styles.cardTop}>
                  <span className={styles.cardIndex}>{String(index + 1).padStart(2, '0')}</span>
                  <div className={styles.cardMeta}>
                    <span className={styles.badge}>{product.kind}</span>
                    {product.family ? <span className={styles.badge}>{product.family}</span> : null}
                    {product.version ? <span className={styles.badge}>v{product.version}</span> : null}
                  </div>
                </div>
                <h2 className={styles.cardTitle}>{product.name}</h2>
                <p className={styles.cardSummary}>{product.summary}</p>
                <div className={styles.cardFoot}>
                  {from ? <span className={styles.price}>From {moneyText(from)}</span> : <span className={styles.priceNote}>Request pricing</span>}
                  <span className={styles.spacer} />
                  <button type="button" className={`${styles.button} ${styles['button--ghost']}`} onClick={() => onOpen(product.slug)}>Details</button>
                  {buyable ? <button type="button" className={`${styles.button} ${styles['button--primary']}`} onClick={() => onAdd(buyable)}>Add</button> : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProductView({ product, onBack, onAdd }: {
  product: CatalogProduct;
  onBack: () => void;
  onAdd: (variant: CatalogVariant) => void;
}) {
  return (
    <div className={styles.stack}>
      <div className={styles.rowBetween}>
        <button type="button" className={`${styles.button} ${styles['button--ghost']}`} onClick={onBack}>\u2190 Catalog</button>
        <span className={styles.cardMeta}><span className={styles.badge}>{product.kind}</span>{product.family ? <span className={styles.badge}>{product.family}</span> : null}</span>
      </div>
      <h1 className={styles.heading}>{product.name}</h1>
      <p className={styles.lede}>{product.description || product.summary}</p>
      {product.repository ? <p className={styles.muted}>Repository: <a href={product.repository} rel="noreferrer noopener" target="_blank">{product.repository}</a></p> : null}
      <ul className={styles.lineList}>
        {product.variants.map((variant) => {
          const soldOut = variant.stockPolicy === 'finite' && variant.stockQty <= 0;
          const availability = !variant.active ? 'Unavailable' : !variant.price ? 'Request pricing' : soldOut ? 'Sold out' : variant.stockPolicy === 'unlimited' ? 'Available now' : `${variant.stockQty} in stock`;
          return (
            <li key={variant.id} className={`${styles.line} ${styles.panel}`}>
              <div className={styles.lineBody}>
                <p className={styles.lineName}>{variant.name}</p>
                <p className={`${styles.lineMeta} ${styles.mono}`}>{variant.sku} \u2014 {availability}</p>
              </div>
              <span className={styles.price}>{variant.price ? moneyText(variant.price) : '-'}</span>
              <button type="button" className={`${styles.button} ${styles['button--primary']}`} disabled={!variant.active || !variant.price || soldOut} onClick={() => onAdd(variant)}>Add to cart</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CartView({ cart, quote, shippingMethods, shippingMethodId, setShippingMethodId, couponCode, setCouponCode, setQuantity, onCheckout, onBrowse }: {
  cart: CartLine[];
  quote: PricedCart | null;
  shippingMethods: ShippingMethod[];
  shippingMethodId: string;
  setShippingMethodId: (value: string) => void;
  couponCode: string;
  setCouponCode: (value: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  onCheckout: () => void;
  onBrowse: () => void;
}) {
  if (!cart.length) {
    return (
      <div className={styles.stack}>
        <h1 className={styles.heading}>Your cart is empty.</h1>
        <p><button type="button" className={styles.button} onClick={onBrowse}>Browse the catalog</button></p>
      </div>
    );
  }
  return (
    <div className={styles.twoCol}>
      <div className={styles.stack}>
        <h1 className={styles.heading}>Cart</h1>
        <ul className={styles.lineList} aria-label="Cart items">
          {cart.map((line) => {
            const priced = quote?.lines.find((entry) => entry.variantId === line.variantId);
            return (
              <li key={line.variantId} className={styles.line}>
                <div className={styles.lineBody}>
                  <p className={styles.lineName}>{priced ? priced.name : 'Resolving\u2026'}</p>
                  <p className={`${styles.lineMeta} ${styles.mono}`}>{priced ? priced.sku : ''}</p>
                </div>
                <span className={styles.qty}>
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(line.variantId, line.quantity - 1)}>-</button>
                  <span aria-live="polite">{line.quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(line.variantId, line.quantity + 1)}>+</button>
                </span>
                <span className={styles.price}>{priced ? moneyText(priced.lineTotal) : '-'}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <aside className={styles.panel}>
        <h2 className={styles.cardTitle}>Summary</h2>
        {shippingMethods.length ? (
          <div className={styles.field} style={{ margin: '12px 0' }}>
            <label htmlFor="ship">Delivery method</label>
            <select id="ship" className={styles.select} value={shippingMethodId} onChange={(event) => setShippingMethodId(event.target.value)}>
              <option value="">None</option>
              {shippingMethods.map((method) => <option key={method.id} value={method.id}>{method.name} - {moneyText(method.price)}</option>)}
            </select>
          </div>
        ) : null}
        <div className={styles.field} style={{ margin: '12px 0' }}>
          <label htmlFor="coupon">Discount code</label>
          <input id="coupon" className={styles.input} value={couponCode} onChange={(event) => setCouponCode(event.target.value)} placeholder="Optional" />
        </div>
        {quote ? (
          <>
            <div className={styles.summaryRow}><span>Subtotal</span><span>{moneyText(quote.subtotal)}</span></div>
            {quote.discount.amountMinor > 0 ? <div className={styles.summaryRow}><span>Discount {quote.couponCode ? `(${quote.couponCode})` : ''}</span><span>-{moneyText(quote.discount)}</span></div> : null}
            <div className={styles.summaryRow}><span>Delivery</span><span>{moneyText(quote.shipping)}</span></div>
            <div className={`${styles.summaryRow} ${styles['summaryRow--total']}`}><span>Total</span><span>{moneyText(quote.total)}</span></div>
            {quote.issues.length ? (
              <ul className={styles.issues}>
                {quote.issues.map((issue, index) => <li key={`${issue.code}-${index}`} className={styles.issue}>{issue.message}</li>)}
              </ul>
            ) : null}
          </>
        ) : <p className={styles.muted}>Pricing this cart.</p>}
        <button type="button" className={`${styles.button} ${styles['button--primary']}`} style={{ width: '100%', marginTop: 16 }} disabled={!quote || quote.issues.length > 0 || quote.lines.length === 0} onClick={onCheckout}>Proceed to checkout</button>
      </aside>
    </div>
  );
}

function CheckoutView({ email, setEmail, address, setAddress, note, setNote, quote, placing, error, reconciled, onPlace, onBack }: {
  email: string;
  setEmail: (value: string) => void;
  address: ShippingAddress;
  setAddress: (value: ShippingAddress) => void;
  note: string;
  setNote: (value: string) => void;
  quote: PricedCart | null;
  placing: boolean;
  error: string | null;
  reconciled: ReconciledOrder | null;
  onPlace: () => void;
  onBack: () => void;
}) {
  const update = (key: keyof ShippingAddress) => (event: React.ChangeEvent<HTMLInputElement>) => setAddress({ ...address, [key]: event.target.value });
  return (
    <div className={styles.twoCol}>
      <form className={styles.stack} onSubmit={(event) => { event.preventDefault(); void onPlace(); }}>
        <div className={styles.rowBetween}>
          <h1 className={styles.heading}>Checkout</h1>
          <button type="button" className={`${styles.button} ${styles['button--ghost']}`} onClick={onBack}>\u2190 Cart</button>
        </div>
        {error ? <p className={`${styles.notice} ${styles['notice--warn']}`}>{error}</p> : null}
        {reconciled ? (
          <p className={`${styles.notice} ${styles['notice--warn']}`} role="status">
            Order <strong className={styles.mono}>{reconciled.reference}</strong> already exists with status{' '}
            <strong>{reconciled.status.replace('_', ' ')}</strong> and payment{' '}
            <strong>{reconciled.paymentStatus}</strong>. This checkout will not create or charge a second one.{' '}
            <Link href={`/store/order/${reconciled.reference}`}>Open the order</Link>.
          </p>
        ) : null}
        <div className={styles.field}>
          <label htmlFor="email">Email for the order</label>
          <input id="email" className={styles.input} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className={styles.formGrid}>
          <div className={styles.field}><label htmlFor="name">Full name</label><input id="name" className={styles.input} required value={address.name} onChange={update('name')} /></div>
          <div className={styles.field}><label htmlFor="line1">Address</label><input id="line1" className={styles.input} required value={address.line1 ?? ''} onChange={update('line1')} /></div>
          <div className={styles.field}><label htmlFor="line2">Address line 2</label><input id="line2" className={styles.input} value={address.line2 ?? ''} onChange={update('line2')} /></div>
          <div className={styles.field}><label htmlFor="city">City</label><input id="city" className={styles.input} required value={address.city} onChange={update('city')} /></div>
          <div className={styles.field}><label htmlFor="region">Region</label><input id="region" className={styles.input} value={address.region ?? ''} onChange={update('region')} /></div>
          <div className={styles.field}><label htmlFor="postal">Postal code</label><input id="postal" className={styles.input} value={address.postalCode ?? ''} onChange={update('postalCode')} /></div>
          <div className={styles.field}><label htmlFor="country">Country</label><input id="country" className={styles.input} required value={address.country} onChange={update('country')} /></div>
          <div className={styles.field}><label htmlFor="phone">Phone</label><input id="phone" className={styles.input} value={address.phone ?? ''} onChange={update('phone')} /></div>
        </div>
        <div className={styles.field}><label htmlFor="note">Order note</label><textarea id="note" className={styles.textarea} value={note} onChange={(event) => setNote(event.target.value)} /></div>
        <button type="submit" className={`${styles.button} ${styles['button--primary']}`} disabled={placing || Boolean(reconciled)}>{placing ? 'Placing order.' : 'Place order'}</button>
      </form>
      <aside className={styles.panel}>
        <h2 className={styles.cardTitle}>Order total</h2>
        {quote ? (
          <>
            <div className={`${styles.summaryRow} ${styles['summaryRow--total']}`}><span>Total</span><span>{moneyText(quote.total)}</span></div>
            <p className={styles.muted} style={{ fontSize: 13, marginTop: 12 }}>Payment is collected by the configured provider. No charge is taken until the provider or an operator confirms it.</p>
          </>
        ) : <p className={styles.muted}>-</p>}
      </aside>
    </div>
  );
}

function OrderView({ placed, onContinue }: { placed: { order: OrderRecord; payment: PaymentStart }; onContinue: () => void }) {
  const { order, payment } = placed;
  return (
    <div className={styles.stack}>
      <div className={`${styles.notice} ${payment.kind === 'existing' && payment.paymentStatus === 'refunded' ? styles['notice--warn'] : styles['notice--ok']}`}>
        <h1 className={styles.heading} style={{ fontSize: 26 }}>{payment.kind === 'existing' ? 'Existing order' : 'Order placed'}</h1>
        <p>Reference <strong className={styles.mono}>{order.reference}</strong> \u2014 total {moneyText(order.total)}</p>
      </div>
      {payment.kind === 'offline' ? <p className={`${styles.notice} ${styles['notice--warn']}`}>{payment.instructions}</p> : null}
      {payment.kind === 'redirect' ? <p className={styles.notice}>Complete payment with the provider to confirm this order.</p> : null}
      {payment.kind === 'existing' ? <p className={styles.notice}>{payment.instructions}</p> : null}
      {payment.kind === 'error' ? <p className={`${styles.notice} ${styles['notice--warn']}`}>{payment.message}</p> : null}
      <dl className={styles.panel}>
        {order.items.map((item) => (
          <div key={`${item.variantId}-${item.sku}`} className={styles.summaryRow}><span>{item.quantity} x {item.name}</span><span>{moneyText(item.lineTotal)}</span></div>
        ))}
      </dl>
      <p className={styles.muted}>Keep your reference and the email you used to look the order up later.</p>
      <p><button type="button" className={styles.button} onClick={onContinue}>Continue browsing</button></p>
    </div>
  );
}