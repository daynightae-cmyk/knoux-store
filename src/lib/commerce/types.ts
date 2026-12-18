import type { Money } from './money';

/**
 * The commerce domain vocabulary.
 *
 * These types describe only what the store can actually do today: a catalog of
 * real entries, priced or explicitly unpriced, a server-priced cart, an order
 * lifecycle and a payment state that starts unpaid. Nothing here models a
 * "test order" or a "sample price" — an absent price is `null` and is shown as
 * "request pricing" rather than invented.
 */

export type ProductKind = 'software' | 'service' | 'license' | 'digital';

export type ProductStatus = 'draft' | 'active' | 'archived';

/**
 * How availability is decided for a variant.
 *
 * `unlimited` is for a digital good or a made-to-order service, where there is
 * no finite count to exhaust. `finite` carries a non-negative count and the
 * store refuses to sell below zero.
 */
export type StockPolicy = 'unlimited' | 'finite';

export type CatalogVariant = {
  id: string;
  sku: string;
  name: string;
  /** `null` means the owner has not set a price; the store shows "request pricing". */
  price: Money | null;
  stockPolicy: StockPolicy;
  /** Only meaningful when `stockPolicy === 'finite'`. */
  stockQty: number;
  active: boolean;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  /** One line shown on a catalog card. */
  summary: string;
  /** Longer body shown on the product page. Optional. */
  description?: string;
  status: ProductStatus;
  /** Grouping label, e.g. "Windows Intelligence". Optional. */
  family?: string;
  /** A real asset path under `public/`. Never a placeholder. */
  imagePath?: string;
  repository?: string;
  liveUrl?: string;
  /** Where this entry's facts came from, e.g. the audited data module. */
  source: string;
  version?: string;
  license?: string;
  sortOrder: number;
  variants: readonly CatalogVariant[];
};

/** A line as it is requested (before the server resolves prices). */
export type RequestedLine = { variantId: string; quantity: number };

export type AvailabilityState = 'in-stock' | 'made-to-order' | 'out-of-stock' | 'request-pricing';

export type CouponKind = 'percent' | 'fixed';

export type Coupon = {
  code: string;
  kind: CouponKind;
  /** Percent in basis points (100 = 1%) or a fixed amount in minor units. */
  value: number;
  currency: string;
  active: boolean;
  minSubtotalMinor: number;
  /** ISO date. `null` means no expiry. */
  expiresAt: string | null;
  maxRedemptions: number | null;
  redeemed: number;
};

export type ShippingMethod = {
  id: string;
  name: string;
  price: Money;
  active: boolean;
  etaNote?: string;
};

export type PricingIssue = {
  code: 'unpriced-item' | 'out-of-stock' | 'inactive-item' | 'unknown-item' | 'quantity-invalid' | 'coupon-invalid' | 'shipping-invalid';
  message: string;
  variantId?: string;
  couponCode?: string;
  shippingMethodId?: string;
};

export type PricedLine = {
  variantId: string;
  productId: string;
  productSlug: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: Money;
  lineTotal: Money;
};

export type PricedCart = {
  currency: string;
  lines: readonly PricedLine[];
  subtotal: Money;
  discount: Money;
  shipping: Money;
  total: Money;
  couponCode: string | null;
  shippingMethodId: string | null;
  issues: readonly PricingIssue[];
};

export type OrderStatus =
  | 'pending'
  | 'awaiting_payment'
  | 'paid'
  | 'processing'
  | 'fulfilled'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'unpaid' | 'pending' | 'succeeded' | 'failed' | 'refunded';

export type ShippingAddress = {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postalCode?: string;
  country: string;
  phone?: string;
};

export type CheckoutRequest = {
  /** Client-supplied key so a double submit produces one order, not two. */
  idempotencyKey: string;
  email: string;
  lines: readonly RequestedLine[];
  shippingAddress: ShippingAddress;
  shippingMethodId?: string;
  couponCode?: string;
  note?: string;
};

export type OrderRecord = {
  id: string;
  reference: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: string | null;
  currency: string;
  email: string;
  customerId: string | null;
  subtotal: Money;
  discount: Money;
  shipping: Money;
  total: Money;
  couponCode: string | null;
  shippingMethodId: string | null;
  shippingAddress: ShippingAddress;
  items: readonly PricedLine[];
  note?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
};

/**
 * The outcome of asking a payment provider to start collecting payment.
 *
 * `beginPayment` is never allowed to return `paid`: only a verified provider
 * webhook (or, for the offline method, an operator) may move an order to a
 * settled state. This keeps "the customer reached the payment page" from being
 * mistaken for "the customer paid".
 */
export type PaymentStart =
  | { kind: 'offline'; orderStatus: OrderStatus; paymentStatus: PaymentStatus; instructions: string }
  | { kind: 'redirect'; url: string; providerRef: string }
  /**
   * The key already owns an order, so this request is a replay. No payment was
   * started: the order is returned in whatever state it is really in, and the
   * buyer is pointed at that state instead of being charged again.
   */
  | { kind: 'existing'; orderStatus: OrderStatus; paymentStatus: PaymentStatus; instructions: string }
  | { kind: 'error'; code: string; message: string };
