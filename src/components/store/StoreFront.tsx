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
 * One experience, four views — catalog, product, cart, checkout — driven by the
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

  const [cart, setCart] = useState<CartLine[]>(EMPTY_CART);
  const [quote, setQuote] = useState<PricedCart | null>(null);
  const [shippingMethodId, setShippingMethodId] = useState('');
  const [couponCode, setCouponCode] = useState('');

  const [view, setView] = useState<View>('catalog');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<{ order: OrderRecord; payment: PaymentStart } | null>(null);

  const quoteToken = useRef(0);

  // Load the catalog once.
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
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setCart((current) => (quantity < 1 ? current.filter((line) => line.variantId !== variantId) : current.map((line) => (line.variantId === variantId ? { ...line, quantity: Math.min(99, quantity) } : line))));
  }, []);

  const placeOrder = useCallback(async () => {
    setPlacing(true);
    setCheckoutError(null);
    const idempotencyKey = globalThis.crypto?.randomUUID?.() ?? `key-${Date.now().toString(36)}-${nextKeySuffix()}`;
    try {
      const response = await fetch('/api/store/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ idempotencyKey, email, lines: cart, shippingAddress: address, shippingMethodId: shippingMethodId || undefined, couponCode: couponCode || undefined, note: note || undefined }),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setCheckoutError(typeof data?.message === 'string' ? data.message : 'The order could not be placed.');
        return;
      }
      setPlaced({ order: data.order as OrderRecord, payment: data.payment as PaymentStart });
      setCart(EMPTY_CART);
      setView('order');
      try {
        window.localStorage.setItem(ORDER_KEY, JSON.stringify({ reference: (data.order as OrderRecord).reference, email }));
      } catch {
        /* ignore */
      }
      if (data.payment?.kind === 'redirect' && typeof data.payment.url === 'string') {
        window.location.assign(data.payment.url);
      }
    } catch {
      setCheckoutError('The checkout could not be reached. No charge was made.');
    } finally {
      setPlacing(false);
    }
  }, [address, cart, couponCode, email, note, shippingMethodId]);

  function openProduct(slug: string) {
    setActiveSlug(slug);
    setView('product');
  }

  return (
    <section className={styles.store} aria-label="KNOuX Store">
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
          onPlace={placeOrder}
          onBack={() => setView('cart')}
        />
      ) : null}

      {view === 'order' && placed ? <OrderView placed={placed} onContinue={() => setView('catalog')} /> : null}
    </section>
  );
}

function CatalogView({ catalog, state, onOpen, onAdd }: {
  catalog: CatalogProduct[];
  state: 'loading' | 'ready' | 'error';
  onOpen: (slug: string) => void;
  onAdd: (variant: CatalogVariant) => void;
}) {
  if (state === 'loading') return <p className={styles.muted}>Loading the catalog…</p>;
  if (state === 'error') return <p className={`${styles.notice} ${styles['notice--warn']}`}>The catalog could not be read right now. Nothing is shown in its place.</p>;
  if (!catalog.length) {
    return (
      <div className={styles.stack}>
        <h1 className={styles.heading}>The store is being stocked.</h1>
        <p className={styles.notice}>No product is published yet. Real products, prices and stock are entered by an operator in the back office; this store never invents a product or a price.</p>
        <p><Link className={styles.button} href="/store/admin">Open the back office</Link></p>
      </div>
    );
  }
  return (
    <div className={styles.stack}>
      <header>
        <h1 className={styles.heading}>Software, licensed and delivered.</h1>
        <p className={styles.lede}>Every entry is a KNOuX system or service. A price shown is the operator&apos;s real price; an entry without one is quoted, not guessed.</p>
      </header>
      <div className={styles.grid}>
        {catalog.map((product) => {
          const active = product.variants.filter((variant) => variant.active);
          const priced = active.filter((variant) => variant.price);
          const from = priced.length ? priced.reduce((min, variant) => (variant.price!.amountMinor < min.price!.amountMinor ? variant : min), priced[0]).price : null;
          const buyable = active.find((variant) => variant.price && (variant.stockPolicy === 'unlimited' || variant.stockQty > 0));
          return (
            <article key={product.id} className={styles.card}>
              <div className={styles.cardMeta}>
                <span className={styles.badge}>{product.kind}</span>
                {product.family ? <span className={styles.badge}>{product.family}</span> : null}
                {product.version ? <span className={styles.badge}>v{product.version}</span> : null}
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
        <button type="button" className={`${styles.button} ${styles['button--ghost']}`} onClick={onBack}>← Catalog</button>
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
                <p className={`${styles.lineMeta} ${styles.mono}`}>{variant.sku} · {availability}</p>
              </div>
              <span className={styles.price}>{variant.price ? moneyText(variant.price) : '—'}</span>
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
        <ul className={styles.lineList}>
          {cart.map((line) => {
            const priced = quote?.lines.find((entry) => entry.variantId === line.variantId);
            return (
              <li key={line.variantId} className={styles.line}>
                <div className={styles.lineBody}>
                  <p className={styles.lineName}>{priced ? priced.name : 'Resolving…'}</p>
                  <p className={`${styles.lineMeta} ${styles.mono}`}>{priced ? priced.sku : ''}</p>
                </div>
                <span className={styles.qty}>
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(line.variantId, line.quantity - 1)}>−</button>
                  <span aria-live="polite">{line.quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(line.variantId, line.quantity + 1)}>+</button>
                </span>
                <span className={styles.price}>{priced ? moneyText(priced.lineTotal) : '—'}</span>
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
              {shippingMethods.map((method) => <option key={method.id} value={method.id}>{method.name} — {moneyText(method.price)}</option>)}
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
            {quote.discount.amountMinor > 0 ? <div className={styles.summaryRow}><span>Discount {quote.couponCode ? `(${quote.couponCode})` : ''}</span><span>−{moneyText(quote.discount)}</span></div> : null}
            <div className={styles.summaryRow}><span>Delivery</span><span>{moneyText(quote.shipping)}</span></div>
            <div className={`${styles.summaryRow} ${styles['summaryRow--total']}`}><span>Total</span><span>{moneyText(quote.total)}</span></div>
            {quote.issues.length ? (
              <ul className={styles.issues}>
                {quote.issues.map((issue, index) => <li key={`${issue.code}-${index}`} className={styles.issue}>{issue.message}</li>)}
              </ul>
            ) : null}
          </>
        ) : <p className={styles.muted}>Pricing this cart…</p>}
        <button type="button" className={`${styles.button} ${styles['button--primary']}`} style={{ width: '100%', marginTop: 16 }} disabled={!quote || quote.issues.length > 0 || quote.lines.length === 0} onClick={onCheckout}>Proceed to checkout</button>
      </aside>
    </div>
  );
}

function CheckoutView({ email, setEmail, address, setAddress, note, setNote, quote, placing, error, onPlace, onBack }: {
  email: string;
  setEmail: (value: string) => void;
  address: ShippingAddress;
  setAddress: (value: ShippingAddress) => void;
  note: string;
  setNote: (value: string) => void;
  quote: PricedCart | null;
  placing: boolean;
  error: string | null;
  onPlace: () => void;
  onBack: () => void;
}) {
  const update = (key: keyof ShippingAddress) => (event: React.ChangeEvent<HTMLInputElement>) => setAddress({ ...address, [key]: event.target.value });
  return (
    <div className={styles.twoCol}>
      <form className={styles.stack} onSubmit={(event) => { event.preventDefault(); void onPlace(); }}>
        <div className={styles.rowBetween}>
          <h1 className={styles.heading}>Checkout</h1>
          <button type="button" className={`${styles.button} ${styles['button--ghost']}`} onClick={onBack}>← Cart</button>
        </div>
        {error ? <p className={`${styles.notice} ${styles['notice--warn']}`}>{error}</p> : null}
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
        <button type="submit" className={`${styles.button} ${styles['button--primary']}`} disabled={placing}>{placing ? 'Placing order…' : 'Place order'}</button>
      </form>
      <aside className={styles.panel}>
        <h2 className={styles.cardTitle}>Order total</h2>
        {quote ? (
          <>
            <div className={`${styles.summaryRow} ${styles['summaryRow--total']}`}><span>Total</span><span>{moneyText(quote.total)}</span></div>
            <p className={styles.muted} style={{ fontSize: 13, marginTop: 12 }}>Payment is collected by the configured provider. No charge is taken until the provider or an operator confirms it.</p>
          </>
        ) : <p className={styles.muted}>—</p>}
      </aside>
    </div>
  );
}

function OrderView({ placed, onContinue }: { placed: { order: OrderRecord; payment: PaymentStart }; onContinue: () => void }) {
  const { order, payment } = placed;
  return (
    <div className={styles.stack}>
      <div className={`${styles.notice} ${styles['notice--ok']}`}>
        <h1 className={styles.heading} style={{ fontSize: 26 }}>Order placed</h1>
        <p>Reference <strong className={styles.mono}>{order.reference}</strong> · total {moneyText(order.total)}</p>
      </div>
      {payment.kind === 'offline' ? <p className={`${styles.notice} ${styles['notice--warn']}`}>{payment.instructions}</p> : null}
      {payment.kind === 'redirect' ? <p className={styles.notice}>Complete payment with the provider to confirm this order.</p> : null}
      {payment.kind === 'error' ? <p className={`${styles.notice} ${styles['notice--warn']}`}>{payment.message}</p> : null}
      <dl className={styles.panel}>
        {order.items.map((item) => (
          <div key={`${item.variantId}-${item.sku}`} className={styles.summaryRow}><span>{item.quantity} × {item.name}</span><span>{moneyText(item.lineTotal)}</span></div>
        ))}
      </dl>
      <p className={styles.muted}>Keep your reference and the email you used to look the order up later.</p>
      <p><button type="button" className={styles.button} onClick={onContinue}>Continue browsing</button></p>
    </div>
  );
}
