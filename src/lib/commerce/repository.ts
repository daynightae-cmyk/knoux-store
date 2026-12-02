import 'server-only';

import { createAdminClient } from '@/lib/supabase/admin';
import { money, type Money } from './money';
import type {
  CatalogProduct,
  CatalogVariant,
  Coupon,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  ShippingAddress,
  ShippingMethod,
} from './types';

/**
 * The Supabase persistence adapter for the commerce core.
 *
 * Server-only and service-role: the browser never touches these tables. Every
 * read that a visitor can cause goes through a route handler that uses this
 * module, and every write is either an operator-gated route or the checkout
 * route — both of which run here.
 *
 * The adapter does not compute prices. It stores the numbers `pricing.ts`
 * produced and returns rows; deciding what something costs is the job of the
 * pricing layer, and keeping the two apart is what stops a persistence change
 * from silently changing a total.
 */

type ProductRow = {
  id: string;
  slug: string;
  kind: CatalogProduct['kind'];
  name: string;
  summary: string;
  description: string | null;
  status: CatalogProduct['status'];
  family: string | null;
  image_path: string | null;
  repository: string | null;
  live_url: string | null;
  source: string;
  version: string | null;
  license: string | null;
  sort_order: number;
};

type VariantRow = {
  id: string;
  product_id: string;
  sku: string;
  name: string;
  price_minor: number | null;
  currency: string | null;
  stock_policy: CatalogVariant['stockPolicy'];
  stock_qty: number;
  active: boolean;
};

function mapVariant(row: VariantRow): CatalogVariant {
  const price: Money | null =
    row.price_minor === null || row.currency === null ? null : money(row.price_minor, row.currency);
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    price,
    stockPolicy: row.stock_policy,
    stockQty: row.stock_qty,
    active: row.active,
  };
}

function mapProduct(row: ProductRow, variants: readonly CatalogVariant[]): CatalogProduct {
  return {
    id: row.id,
    slug: row.slug,
    kind: row.kind,
    name: row.name,
    summary: row.summary,
    description: row.description ?? undefined,
    status: row.status,
    family: row.family ?? undefined,
    imagePath: row.image_path ?? undefined,
    repository: row.repository ?? undefined,
    liveUrl: row.live_url ?? undefined,
    source: row.source,
    version: row.version ?? undefined,
    license: row.license ?? undefined,
    sortOrder: row.sort_order,
    variants,
  };
}

/** Active products with their active variants, for the storefront. */
export async function loadCatalog(): Promise<CatalogProduct[]> {
  const supabase = createAdminClient();
  const [products, variants] = await Promise.all([
    supabase.from('knoux_store_products').select('*').eq('status', 'active').order('sort_order'),
    supabase
      .from('knoux_store_product_variants')
      .select('*')
      .eq('active', true)
      .order('sort_order'),
  ]);
  if (products.error) throw new Error(products.error.message);
  if (variants.error) throw new Error(variants.error.message);
  return assemble((products.data ?? []) as ProductRow[], (variants.data ?? []) as VariantRow[]);
}

/** Every product and variant, including drafts and disabled ones, for operators. */
export async function loadCatalogAll(): Promise<CatalogProduct[]> {
  const supabase = createAdminClient();
  const [products, variants] = await Promise.all([
    supabase.from('knoux_store_products').select('*').order('sort_order'),
    supabase.from('knoux_store_product_variants').select('*').order('sort_order'),
  ]);
  if (products.error) throw new Error(products.error.message);
  if (variants.error) throw new Error(variants.error.message);
  return assemble((products.data ?? []) as ProductRow[], (variants.data ?? []) as VariantRow[]);
}

function assemble(products: readonly ProductRow[], variants: readonly VariantRow[]): CatalogProduct[] {
  const byProduct = new Map<string, CatalogVariant[]>();
  for (const row of variants) {
    const list = byProduct.get(row.product_id) ?? [];
    list.push(mapVariant(row));
    byProduct.set(row.product_id, list);
  }
  return products.map((row) => mapProduct(row, byProduct.get(row.id) ?? []));
}

export async function loadShippingMethods(): Promise<ShippingMethod[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('knoux_store_shipping_methods')
    .select('*')
    .eq('active', true)
    .order('sort_order');
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    price: money(row.price_minor as number, row.currency as string),
    active: row.active as boolean,
    etaNote: (row.eta_note as string | null) ?? undefined,
  }));
}

export async function loadCoupon(code: string): Promise<Coupon | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('knoux_store_coupons')
    .select('*')
    .eq('code', code.toUpperCase())
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return {
    code: data.code as string,
    kind: data.kind as Coupon['kind'],
    value: data.value as number,
    currency: data.currency as string,
    active: data.active as boolean,
    minSubtotalMinor: data.min_subtotal_minor as number,
    expiresAt: (data.expires_at as string | null) ?? null,
    maxRedemptions: (data.max_redemptions as number | null) ?? null,
    redeemed: data.redeemed as number,
  };
}

export type CreateOrderInput = {
  idempotencyKey: string;
  reference: string;
  email: string;
  currency: string;
  items: readonly {
    variantId: string;
    productId: string;
    productSlug: string;
    name: string;
    sku: string;
    quantity: number;
    unitPriceMinor: number;
    lineTotalMinor: number;
  }[];
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  totalMinor: number;
  couponCode: string | null;
  shippingMethodId: string | null;
  shippingAddress: ShippingAddress;
  note: string | null;
};

/** Create an order atomically. Returns the new order id (or the existing one). */
export async function createOrder(input: CreateOrderInput): Promise<string> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc('knoux_store_create_order', {
    p_idempotency_key: input.idempotencyKey,
    p_reference: input.reference,
    p_email: input.email,
    p_currency: input.currency,
    p_items: input.items.map((item) => ({
      variant_id: item.variantId,
      product_id: item.productId,
      product_slug: item.productSlug,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      unit_price_minor: item.unitPriceMinor,
      line_total_minor: item.lineTotalMinor,
    })),
    p_subtotal_minor: input.subtotalMinor,
    p_discount_minor: input.discountMinor,
    p_shipping_minor: input.shippingMinor,
    p_total_minor: input.totalMinor,
    p_coupon_code: input.couponCode,
    p_shipping_method_id: input.shippingMethodId,
    p_shipping_address: input.shippingAddress,
    p_note: input.note,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

type OrderRow = {
  id: string;
  reference: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_provider: string | null;
  currency: string;
  email: string;
  customer_id: string | null;
  subtotal_minor: number;
  discount_minor: number;
  shipping_minor: number;
  total_minor: number;
  coupon_code: string | null;
  shipping_method_id: string | null;
  shipping_address: ShippingAddress;
  note: string | null;
  created_at: string;
  updated_at: string;
  confirmed_at: string | null;
};

async function mapOrder(row: OrderRow): Promise<OrderRecord> {
  const supabase = createAdminClient();
  const { data: items, error } = await supabase
    .from('knoux_store_order_items')
    .select('*')
    .eq('order_id', row.id)
    .order('created_at');
  if (error) throw new Error(error.message);
  return {
    id: row.id,
    reference: row.reference,
    status: row.status,
    paymentStatus: row.payment_status,
    paymentProvider: row.payment_provider,
    currency: row.currency,
    email: row.email,
    customerId: row.customer_id,
    subtotal: money(row.subtotal_minor, row.currency),
    discount: money(row.discount_minor, row.currency),
    shipping: money(row.shipping_minor, row.currency),
    total: money(row.total_minor, row.currency),
    couponCode: row.coupon_code,
    shippingMethodId: row.shipping_method_id,
    shippingAddress: row.shipping_address,
    note: row.note ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    confirmedAt: row.confirmed_at ?? undefined,
    items: (items ?? []).map((item) => ({
      variantId: (item.variant_id as string | null) ?? '',
      productId: (item.product_id as string | null) ?? '',
      productSlug: item.product_slug as string,
      name: item.name as string,
      sku: item.sku as string,
      quantity: item.quantity as number,
      unitPrice: money(item.unit_price_minor as number, item.currency as string),
      lineTotal: money(item.line_total_minor as number, item.currency as string),
    })),
  };
}

export async function getOrderByReference(reference: string): Promise<OrderRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('knoux_store_orders')
    .select('*')
    .eq('reference', reference)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapOrder(data as OrderRow) : null;
}

export async function getOrderById(id: string): Promise<OrderRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('knoux_store_orders')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapOrder(data as OrderRow) : null;
}

export async function listOrders(limit = 100): Promise<OrderRecord[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('knoux_store_orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(1, limit), 500));
  if (error) throw new Error(error.message);
  return Promise.all((data ?? []).map((row) => mapOrder(row as OrderRow)));
}

export async function setOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.rpc('knoux_store_set_order_status', {
    p_order_id: orderId,
    p_status: status,
  });
  if (error) throw new Error(error.message);
}

export async function confirmPayment(orderId: string, provider: string, ref: string | null): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.rpc('knoux_store_confirm_payment', {
    p_order_id: orderId,
    p_provider: provider,
    p_ref: ref,
  });
  if (error) throw new Error(error.message);
}

export async function setOrderPaymentProvider(
  orderId: string,
  provider: string,
  ref: string | null,
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('knoux_store_orders')
    .update({ payment_provider: provider, payment_ref: ref, payment_status: 'pending', status: 'awaiting_payment' })
    .eq('id', orderId);
  if (error) throw new Error(error.message);
}

/** Record a webhook event id. Returns true when this delivery is new. */
export async function recordWebhookEvent(id: string, provider: string, type: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc('knoux_store_record_webhook_event', {
    p_id: id,
    p_provider: provider,
    p_type: type,
  });
  if (error) throw new Error(error.message);
  return Boolean(data);
}

/** Remove a recorded event so a failed processing attempt can be retried. */
export async function deleteWebhookEvent(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.rpc('knoux_store_delete_webhook_event', { p_id: id });
  if (error) throw new Error(error.message);
}

/** Mark a payment attempt failed without cancelling the order. */
export async function markPaymentFailed(orderId: string, provider: string, ref: string | null): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.rpc('knoux_store_mark_payment_failed', {
    p_order_id: orderId,
    p_provider: provider,
    p_ref: ref,
  });
  if (error) throw new Error(error.message);
}

export async function adjustStock(variantId: string, delta: number, note: string): Promise<number> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc('knoux_store_adjust_stock', {
    p_variant_id: variantId,
    p_delta: delta,
    p_note: note,
  });
  if (error) throw new Error(error.message);
  return data as number;
}

export type ProductWrite = {
  id: string;
  slug: string;
  kind: CatalogProduct['kind'];
  name: string;
  summary: string;
  description?: string | null;
  status: CatalogProduct['status'];
  family?: string | null;
  imagePath?: string | null;
  repository?: string | null;
  liveUrl?: string | null;
  source: string;
  version?: string | null;
  license?: string | null;
  sortOrder: number;
};

export async function upsertProduct(product: ProductWrite): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('knoux_store_products').upsert({
    id: product.id,
    slug: product.slug,
    kind: product.kind,
    name: product.name,
    summary: product.summary,
    description: product.description ?? null,
    status: product.status,
    family: product.family ?? null,
    image_path: product.imagePath ?? null,
    repository: product.repository ?? null,
    live_url: product.liveUrl ?? null,
    source: product.source,
    version: product.version ?? null,
    license: product.license ?? null,
    sort_order: product.sortOrder,
  });
  if (error) throw new Error(error.message);
}

export type VariantWrite = {
  id: string;
  productId: string;
  sku: string;
  name: string;
  priceMinor: number | null;
  currency: string | null;
  stockPolicy: CatalogVariant['stockPolicy'];
  stockQty: number;
  active: boolean;
  sortOrder: number;
};

export async function upsertVariant(variant: VariantWrite): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('knoux_store_product_variants').upsert({
    id: variant.id,
    product_id: variant.productId,
    sku: variant.sku,
    name: variant.name,
    price_minor: variant.priceMinor,
    currency: variant.priceMinor === null ? null : variant.currency,
    stock_policy: variant.stockPolicy,
    stock_qty: variant.stockQty,
    active: variant.active,
    sort_order: variant.sortOrder,
  });
  if (error) throw new Error(error.message);
}

export async function deleteProduct(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('knoux_store_products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
