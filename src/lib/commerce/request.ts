import { isSupportedCurrency } from './money';
import { MAX_LINE_QUANTITY, MIN_LINE_QUANTITY } from './pricing';
import type { CheckoutRequest, RequestedLine, ShippingAddress } from './types';

/**
 * Request-body parsing for the public store routes.
 *
 * Kept pure and separate from the handlers so the exact acceptance rules are
 * unit-tested: a line whose quantity is `"2"`, `2.5` or missing is refused
 * here, before any pricing or database work happens. The handler stays a thin
 * transport around this and the pricing layer.
 */

const MAX_LINES = 50;
const MAX_ID_LENGTH = 200;

export function parseCartLines(value: unknown): RequestedLine[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_LINES) return null;
  const lines: RequestedLine[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') return null;
    const record = entry as Record<string, unknown>;
    const variantId = typeof record.variantId === 'string' ? record.variantId.trim() : '';
    if (!variantId || variantId.length > MAX_ID_LENGTH) return null;
    const quantity = record.quantity;
    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < MIN_LINE_QUANTITY ||
      quantity > MAX_LINE_QUANTITY
    ) {
      return null;
    }
    lines.push({ variantId, quantity });
  }
  return lines;
}

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

export function parseShippingAddress(value: unknown): ShippingAddress | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const name = text(record.name, 120);
  const line1 = text(record.line1, 200);
  const city = text(record.city, 120);
  const country = text(record.country, 80);
  if (!name || !line1 || !city || !country) return null;
  return {
    name,
    line1,
    city,
    country,
    line2: typeof record.line2 === 'string' ? record.line2.trim().slice(0, 200) : undefined,
    region: typeof record.region === 'string' ? record.region.trim().slice(0, 120) : undefined,
    postalCode: typeof record.postalCode === 'string' ? record.postalCode.trim().slice(0, 40) : undefined,
    phone: typeof record.phone === 'string' ? record.phone.trim().slice(0, 40) : undefined,
  };
}

export function parseCheckoutRequest(value: unknown): CheckoutRequest | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const idempotencyKey = typeof record.idempotencyKey === 'string' ? record.idempotencyKey.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const lines = parseCartLines(record.lines);
  const shippingAddress = parseShippingAddress(record.shippingAddress);
  if (!idempotencyKey || !email || !lines || !shippingAddress) return null;
  return {
    idempotencyKey,
    email,
    lines,
    shippingAddress,
    shippingMethodId: typeof record.shippingMethodId === 'string' ? record.shippingMethodId.trim().slice(0, 120) : undefined,
    couponCode: typeof record.couponCode === 'string' ? record.couponCode.trim().slice(0, 40) : undefined,
    note: typeof record.note === 'string' ? record.note.trim().slice(0, 1000) : undefined,
  };
}

/* ------------------------------------------------------------ operator writes */

const PRODUCT_KINDS = ['software', 'service', 'license', 'digital'] as const;
const PRODUCT_STATUSES = ['draft', 'active', 'archived'] as const;
const STOCK_POLICIES = ['unlimited', 'finite'] as const;
const ORDER_STATUSES = ['pending', 'awaiting_payment', 'paid', 'processing', 'fulfilled', 'cancelled', 'refunded'] as const;

export type ProductWriteInput = {
  id: string;
  slug: string;
  kind: (typeof PRODUCT_KINDS)[number];
  name: string;
  summary: string;
  description: string | null;
  status: (typeof PRODUCT_STATUSES)[number];
  family: string | null;
  imagePath: string | null;
  repository: string | null;
  liveUrl: string | null;
  source: string;
  version: string | null;
  license: string | null;
  sortOrder: number;
};

export type VariantWriteInput = {
  id: string;
  productId: string;
  sku: string;
  name: string;
  priceMinor: number | null;
  currency: string | null;
  stockPolicy: (typeof STOCK_POLICIES)[number];
  stockQty: number;
  active: boolean;
  sortOrder: number;
};

function optionalText(value: unknown, max: number): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function requiredText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
}

export function parseProductWrite(value: unknown): ProductWriteInput | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const id = requiredText(record.id, 120);
  const slug = requiredText(record.slug, 120);
  const name = requiredText(record.name, 200);
  const summary = typeof record.summary === 'string' ? record.summary.trim().slice(0, 500) : '';
  const source = requiredText(record.source, 120) ?? 'manual';
  const kind = PRODUCT_KINDS.find((candidate) => candidate === record.kind);
  const status = PRODUCT_STATUSES.find((candidate) => candidate === record.status);
  const sortOrder = Number.isInteger(record.sortOrder) ? (record.sortOrder as number) : 0;
  if (!id || !slug || !name || !kind || !status) return null;
  return {
    id,
    slug,
    kind,
    name,
    summary,
    description: optionalText(record.description, 8000),
    status,
    family: optionalText(record.family, 120),
    imagePath: optionalText(record.imagePath, 400),
    repository: optionalText(record.repository, 400),
    liveUrl: optionalText(record.liveUrl, 400),
    source,
    version: optionalText(record.version, 80),
    license: optionalText(record.license, 120),
    sortOrder,
  };
}

export function parseVariantWrite(value: unknown, productId: string): VariantWriteInput | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const id = requiredText(record.id, 120);
  const sku = requiredText(record.sku, 120);
  const name = requiredText(record.name, 200);
  const stockPolicy = STOCK_POLICIES.find((candidate) => candidate === record.stockPolicy);
  if (!id || !sku || !name || !stockPolicy) return null;

  let priceMinor: number | null = null;
  let currency: string | null = null;
  if (record.priceMinor !== undefined && record.priceMinor !== null) {
    if (!Number.isInteger(record.priceMinor) || (record.priceMinor as number) < 0) return null;
    priceMinor = record.priceMinor as number;
    currency = requiredText(record.currency, 3)?.toUpperCase() ?? null;
    if (!currency || !isSupportedCurrency(currency)) return null;
  }

  const stockQty = Number.isInteger(record.stockQty) ? (record.stockQty as number) : 0;
  if (stockQty < 0) return null;

  return {
    id,
    productId,
    sku,
    name,
    priceMinor,
    currency,
    stockPolicy,
    stockQty: stockPolicy === 'unlimited' ? 0 : stockQty,
    active: record.active !== false,
    sortOrder: Number.isInteger(record.sortOrder) ? (record.sortOrder as number) : 0,
  };
}

export type OrderPatchInput =
  | { action: 'status'; status: (typeof ORDER_STATUSES)[number] }
  | { action: 'confirm-payment'; provider: string; ref: string | null }
  | { action: 'adjust-stock'; variantId: string; delta: number; note: string };

export function parseOrderPatch(value: unknown): OrderPatchInput | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (record.action === 'status') {
    const status = ORDER_STATUSES.find((candidate) => candidate === record.status);
    return status ? { action: 'status', status } : null;
  }
  if (record.action === 'confirm-payment') {
    const provider = requiredText(record.provider, 60) ?? 'manual';
    const ref = optionalText(record.ref, 200);
    return { action: 'confirm-payment', provider, ref };
  }
  if (record.action === 'adjust-stock') {
    const variantId = requiredText(record.variantId, 120);
    if (!variantId || !Number.isInteger(record.delta)) return null;
    return { action: 'adjust-stock', variantId, delta: record.delta as number, note: optionalText(record.note, 300) ?? '' };
  }
  return null;
}
