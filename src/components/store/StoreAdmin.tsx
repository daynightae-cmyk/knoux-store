'use client';

import { useCallback, useEffect, useState } from 'react';
import { fromMinor, toMinor } from '@/lib/commerce/money';
import type { CatalogProduct, OrderRecord, OrderStatus } from '@/lib/commerce/types';

import styles from './store.module.css';

/**
 * The store back office.
 *
 * This is the management path for real product data. Every product and price
 * here is entered by a person; the storefront shows exactly what was entered.
 * The page itself holds no authority — every read and write goes through the
 * operator-gated APIs, and this screen is honest whenever it is not allowed in.
 */

type VariantDraft = {
  id: string;
  sku: string;
  name: string;
  price: string;
  currency: string;
  stockPolicy: 'unlimited' | 'finite';
  stockQty: number;
  active: boolean;
};

type ProductDraft = {
  id: string;
  slug: string;
  kind: 'software' | 'service' | 'license' | 'digital';
  name: string;
  summary: string;
  description: string;
  status: 'draft' | 'active' | 'archived';
  family: string;
  imagePath: string;
  repository: string;
  liveUrl: string;
  version: string;
  license: string;
  sortOrder: number;
};

const BLANK_PRODUCT: ProductDraft = {
  id: '',
  slug: '',
  kind: 'software',
  name: '',
  summary: '',
  description: '',
  status: 'draft',
  family: '',
  imagePath: '',
  repository: '',
  liveUrl: '',
  version: '',
  license: '',
  sortOrder: 0,
};

const ORDER_STATUSES: OrderStatus[] = ['pending', 'awaiting_payment', 'paid', 'processing', 'fulfilled', 'cancelled', 'refunded'];

let uuidSuffix = 0;
function uuid(): string {
  const native = globalThis.crypto?.randomUUID?.();
  if (native) return native;
  uuidSuffix = (uuidSuffix + 1) % 0xff_ffff;
  return `id-${Date.now().toString(36)}-${uuidSuffix.toString(36)}`;
}

export function StoreAdmin({ allowed = true }: Readonly<{ allowed?: boolean }> = {}) {
  /* The page proves the operator session on the server (`readBuildSession` ->
     operator id in KNOUX_BUILD_OPERATOR_IDS). When that proof is absent the
     component opens in the forbidden state and never fires the guarded
     /api/commerce reads - the guard would answer 401 and the browser would
     log it. Direct API calls still hit the real guard. */
  const [state, setState] = useState<'loading' | 'ready' | 'forbidden' | 'error'>(allowed ? 'loading' : 'forbidden');
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [payment, setPayment] = useState<{ id: string; label: string } | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(BLANK_PRODUCT);
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        fetch('/api/commerce/products', { cache: 'no-store' }),
        fetch('/api/commerce/orders', { cache: 'no-store' }),
      ]);
      if (
        productsResponse.status === 401 ||
        productsResponse.status === 403 ||
        ordersResponse.status === 401 ||
        ordersResponse.status === 403
      ) {
        setState('forbidden');
        return;
      }
      if (!productsResponse.ok || !ordersResponse.ok) {
        setState('error');
        return;
      }
      const productData = await productsResponse.json();
      const orderData = await ordersResponse.json();
      setProducts(productData.products ?? []);
      setOrders(orderData.orders ?? []);
      setPayment(orderData.payment ?? null);
      setState('ready');
    } catch {
      setState('error');
    }
  }, []);

  useEffect(() => {
    if (!allowed) return;
    let alive = true;
    void Promise.resolve().then(() => {
      if (alive) void load();
    });
    return () => {
      alive = false;
    };
  }, [load, allowed]);

  function edit(product: CatalogProduct) {
    setDraft({
      id: product.id,
      slug: product.slug,
      kind: product.kind,
      name: product.name,
      summary: product.summary,
      description: product.description ?? '',
      status: product.status,
      family: product.family ?? '',
      imagePath: product.imagePath ?? '',
      repository: product.repository ?? '',
      liveUrl: product.liveUrl ?? '',
      version: product.version ?? '',
      license: product.license ?? '',
      sortOrder: product.sortOrder,
    });
    setVariants(
      product.variants.map((variant) => ({
        id: variant.id,
        sku: variant.sku,
        name: variant.name,
        price: variant.price ? String(fromMinor(variant.price.amountMinor, variant.price.currency)) : '',
        currency: variant.price?.currency ?? 'USD',
        stockPolicy: variant.stockPolicy,
        stockQty: variant.stockQty,
        active: variant.active,
      })),
    );
    setMessage(null);
  }

  function newProduct() {
    setDraft(BLANK_PRODUCT);
    setVariants([{ id: uuid(), sku: '', name: 'Standard', price: '', currency: 'USD', stockPolicy: 'unlimited', stockQty: 0, active: true }]);
    setMessage(null);
  }

  async function save() {
    setBusy(true);
    setMessage(null);
    try {
      const id = draft.id || draft.slug;
      const payload = {
        product: { ...draft, id, source: 'operator' },
        variants: variants.map((variant) => {
          let priceMinor: number | null = null;
          let currency: string | null = null;
          if (variant.price.trim()) {
            currency = variant.currency.toUpperCase();
            priceMinor = toMinor(variant.price.trim(), currency);
          }
          return {
            id: variant.id || uuid(),
            sku: variant.sku,
            name: variant.name,
            priceMinor,
            currency,
            stockPolicy: variant.stockPolicy,
            stockQty: variant.stockQty,
            active: variant.active,
          };
        }),
      };
      const editing = Boolean(draft.id);
      const response = await fetch(editing ? `/api/commerce/products/${encodeURIComponent(draft.id)}` : '/api/commerce/products', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setMessage(typeof data?.error === 'string' ? `Save failed: ${data.error}` : 'Save failed.');
        return;
      }
      setMessage('Saved.');
      await load();
    } catch {
      setMessage('Save failed: the request could not be completed.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setBusy(true);
    try {
      await fetch(`/api/commerce/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function orderAction(id: string, body: Record<string, unknown>) {
    setBusy(true);
    try {
      await fetch(`/api/commerce/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      await load();
    } finally {
      setBusy(false);
    }
  }

  if (state === 'loading') return <div className={styles.stack}><h1 className={styles.heading}>Store back office</h1><p className={styles.muted}>Loading the back office…</p></div>;
  if (state === 'forbidden') return <div className={styles.stack}><h1 className={styles.heading}>Store back office</h1><p className={`${styles.notice} ${styles['notice--warn']}`}>The back office requires a signed-in operator listed in <code>KNOUX_BUILD_OPERATOR_IDS</code>. No store data is shown to anyone else.</p></div>;
  if (state === 'error') return <div className={styles.stack}><h1 className={styles.heading}>Store back office</h1><p className={`${styles.notice} ${styles['notice--warn']}`}>The back office could not reach the store database.</p></div>;

  return (
    <div className={styles.stack}>
      <header className={styles.rowBetween}>
        <h1 className={styles.heading}>Store back office</h1>
        <span className={styles.cardMeta}>
          <span className={styles.badge}>{products.length} products</span>
          <span className={styles.badge}>{orders.length} orders</span>
          <span className={styles.badge}>{payment ? `Payment: ${payment.label}` : 'No payment provider'}</span>
        </span>
      </header>
      {message ? <p className={styles.notice}>{message}</p> : null}

      <section className={styles.panel}>
        <div className={styles.rowBetween}>
          <h2 className={styles.cardTitle}>Products</h2>
          <div className={styles.rowBetween}>
            <button type="button" className={styles.button} onClick={newProduct}>New product</button>
            <button type="button" className={`${styles.button} ${styles['button--primary']}`} disabled={busy} onClick={() => void save()}>Save</button>
          </div>
        </div>
        <div className={styles.formGrid} style={{ marginTop: 14 }}>
          <div className={styles.field}><label htmlFor="p-name">Name</label><input id="p-name" className={styles.input} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></div>
          <div className={styles.field}><label htmlFor="p-slug">Slug</label><input id="p-slug" className={styles.input} value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} /></div>
          <div className={styles.field}><label htmlFor="p-id">ID (stable)</label><input id="p-id" className={styles.input} value={draft.id} onChange={(event) => setDraft({ ...draft, id: event.target.value })} placeholder="defaults to slug" /></div>
          <div className={styles.field}><label htmlFor="p-kind">Kind</label>
            <select id="p-kind" className={styles.select} value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as ProductDraft['kind'] })}>
              {['software', 'service', 'license', 'digital'].map((kind) => <option key={kind} value={kind}>{kind}</option>)}
            </select>
          </div>
          <div className={styles.field}><label htmlFor="p-status">Status</label>
            <select id="p-status" className={styles.select} value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as ProductDraft['status'] })}>
              {['draft', 'active', 'archived'].map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <div className={styles.field}><label htmlFor="p-family">Family</label><input id="p-family" className={styles.input} value={draft.family} onChange={(event) => setDraft({ ...draft, family: event.target.value })} /></div>
          <div className={styles.field}><label htmlFor="p-image">Image path</label><input id="p-image" className={styles.input} value={draft.imagePath} onChange={(event) => setDraft({ ...draft, imagePath: event.target.value })} placeholder="/knoux-universe/…" /></div>
          <div className={styles.field}><label htmlFor="p-repo">Repository</label><input id="p-repo" className={styles.input} value={draft.repository} onChange={(event) => setDraft({ ...draft, repository: event.target.value })} /></div>
        </div>
        <div className={styles.field} style={{ marginTop: 14 }}><label htmlFor="p-summary">Summary</label><textarea id="p-summary" className={styles.textarea} value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} /></div>
        <div className={styles.field} style={{ marginTop: 14 }}><label htmlFor="p-desc">Description</label><textarea id="p-desc" className={styles.textarea} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></div>

        <h3 className={styles.cardTitle} style={{ marginTop: 20 }}>Variants</h3>
        <table className={styles.adminTable}>
          <thead><tr><th scope="col">SKU</th><th scope="col">Name</th><th scope="col">Price</th><th scope="col">Currency</th><th scope="col">Stock policy</th><th scope="col">Qty</th><th scope="col">Active</th><th scope="col" /></tr></thead>
          <tbody>
            {variants.map((variant, index) => (
              <tr key={variant.id}>
                <td><input aria-label="SKU" className={styles.input} value={variant.sku} onChange={(event) => setVariants(variants.map((entry, i) => (i === index ? { ...entry, sku: event.target.value } : entry)))} /></td>
                <td><input aria-label="Variant name" className={styles.input} value={variant.name} onChange={(event) => setVariants(variants.map((entry, i) => (i === index ? { ...entry, name: event.target.value } : entry)))} /></td>
                <td><input aria-label="Price" className={styles.input} value={variant.price} onChange={(event) => setVariants(variants.map((entry, i) => (i === index ? { ...entry, price: event.target.value } : entry)))} placeholder="blank = request pricing" /></td>
                <td><input aria-label="Currency" className={styles.input} style={{ width: 70 }} value={variant.currency} onChange={(event) => setVariants(variants.map((entry, i) => (i === index ? { ...entry, currency: event.target.value } : entry)))} /></td>
                <td>
                  <select aria-label="Stock policy" className={styles.select} value={variant.stockPolicy} onChange={(event) => setVariants(variants.map((entry, i) => (i === index ? { ...entry, stockPolicy: event.target.value as VariantDraft['stockPolicy'] } : entry)))}>
                    <option value="unlimited">unlimited</option>
                    <option value="finite">finite</option>
                  </select>
                </td>
                <td><input aria-label="Quantity" type="number" className={styles.input} style={{ width: 80 }} value={variant.stockQty} onChange={(event) => setVariants(variants.map((entry, i) => (i === index ? { ...entry, stockQty: Number(event.target.value) } : entry)))} disabled={variant.stockPolicy === 'unlimited'} /></td>
                <td><input aria-label="Active" type="checkbox" checked={variant.active} onChange={(event) => setVariants(variants.map((entry, i) => (i === index ? { ...entry, active: event.target.checked } : entry)))} /></td>
                <td><button type="button" className={`${styles.button} ${styles['button--ghost']}`} onClick={() => setVariants(variants.filter((_, i) => i !== index))}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className={styles.button} style={{ marginTop: 12 }} onClick={() => setVariants([...variants, { id: uuid(), sku: '', name: '', price: '', currency: variants[0]?.currency ?? 'USD', stockPolicy: 'unlimited', stockQty: 0, active: true }])}>Add variant</button>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.cardTitle}>Catalog</h2>
        <table className={styles.adminTable}>
          <thead><tr><th scope="col">Name</th><th scope="col">Slug</th><th scope="col">Status</th><th scope="col">Variants</th><th scope="col">Price</th><th scope="col" /></tr></thead>
          <tbody>
            {products.map((product) => {
              const priced = product.variants.filter((variant) => variant.price);
              return (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td className={styles.mono}>{product.slug}</td>
                  <td>{product.status}</td>
                  <td>{product.variants.length}</td>
                  <td>{priced.length ? `${priced.length} priced` : 'request pricing'}</td>
                  <td className={styles.rowBetween}>
                    <button type="button" className={styles.button} onClick={() => edit(product)}>Edit</button>
                    <button type="button" className={`${styles.button} ${styles['button--ghost']}`} disabled={busy} onClick={() => void remove(product.id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.cardTitle}>Orders</h2>
        {orders.length === 0 ? <p className={styles.muted}>No orders yet.</p> : (
          <table className={styles.adminTable}>
            <thead><tr><th scope="col">Reference</th><th scope="col">Email</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col">Payment</th><th scope="col">Actions</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className={styles.mono}>{order.reference}</td>
                  <td>{order.email}</td>
                  <td>{fromMinor(order.total.amountMinor, order.total.currency).toFixed(2)} {order.total.currency}</td>
                  <td>
                    <select aria-label={`Status for ${order.reference}`} className={styles.select} value={order.status} onChange={(event) => void orderAction(order.id, { action: 'status', status: event.target.value })}>
                      {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </td>
                  <td>{order.paymentStatus}</td>
                  <td>
                    <button type="button" className={styles.button} disabled={busy || order.paymentStatus === 'succeeded'} onClick={() => void orderAction(order.id, { action: 'confirm-payment', provider: order.paymentProvider ?? 'manual' })}>Confirm payment</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
