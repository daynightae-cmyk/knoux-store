import { addMoney, compareMoney, money, subtractMoney, sumMoney, zeroMoney } from './money';
import { resolveVariant } from './catalog';
import type {
  CatalogProduct,
  Coupon,
  PricedCart,
  PricedLine,
  PricingIssue,
  RequestedLine,
  ShippingMethod,
} from './types';

/**
 * Server-side cart pricing.
 *
 * This is the only place a price is decided. The browser may send variant ids
 * and quantities; it never sends a price, and any price it did send would be
 * ignored. `priceCart` resolves every line against the catalog the server
 * holds, so a tampered client cannot buy a product for one cent.
 *
 * A line that cannot be priced is dropped from the total *and* reported as an
 * issue, rather than silently disappearing: the checkout must be able to tell
 * the customer exactly which line it refused.
 */

export const MIN_LINE_QUANTITY = 1;
export const MAX_LINE_QUANTITY = 99;

function quantityIssue(quantity: number, variantId: string): PricingIssue | null {
  if (!Number.isSafeInteger(quantity) || quantity < MIN_LINE_QUANTITY || quantity > MAX_LINE_QUANTITY) {
    return {
      code: 'quantity-invalid',
      message: `Quantity for ${variantId} must be a whole number between ${MIN_LINE_QUANTITY} and ${MAX_LINE_QUANTITY}.`,
      variantId,
    };
  }
  return null;
}

export type CouponResult =
  | { ok: true; discountMinor: number }
  | { ok: false; issue: PricingIssue };

/**
 * Validate a coupon against a subtotal and compute the discount.
 *
 * The discount can never exceed the subtotal, so a fixed coupon larger than
 * the cart reduces the total to zero rather than paying the customer. A percent
 * coupon is stored in basis points and rounded down to the cent, so the store
 * never gives away a fraction of a unit it does not have.
 */
export function couponDiscount(
  subtotalMinor: number,
  coupon: Coupon,
  currency: string,
  now: Date = new Date(),
): CouponResult {
  const reject = (message: string): CouponResult => ({
    ok: false,
    issue: { code: 'coupon-invalid', message, couponCode: coupon.code },
  });

  if (!coupon.active) return reject('This code is not active.');
  if (coupon.currency !== currency) return reject('This code is not valid in the store currency.');
  if (coupon.expiresAt) {
    const expiry = Date.parse(coupon.expiresAt);
    if (!Number.isFinite(expiry) || expiry < now.getTime()) return reject('This code has expired.');
  }
  if (coupon.maxRedemptions !== null && coupon.redeemed >= coupon.maxRedemptions) {
    return reject('This code has reached its limit.');
  }
  if (subtotalMinor < coupon.minSubtotalMinor) {
    return reject('This cart does not meet the minimum for this code.');
  }
  if (coupon.kind === 'percent') {
    if (coupon.value <= 0 || coupon.value > 10_000) return reject('This code is misconfigured.');
    const discountMinor = Math.min(subtotalMinor, Math.floor((subtotalMinor * coupon.value) / 10_000));
    return { ok: true, discountMinor };
  }
  if (coupon.value <= 0) return reject('This code is misconfigured.');
  return { ok: true, discountMinor: Math.min(subtotalMinor, coupon.value) };
}

export type PriceCartInput = {
  products: readonly CatalogProduct[];
  lines: readonly RequestedLine[];
  currency: string;
  coupon?: Coupon | null;
  shippingMethods?: readonly ShippingMethod[];
  shippingMethodId?: string | null;
  now?: Date;
};

export function priceCart(input: PriceCartInput): PricedCart {
  const currency = input.currency;
  const issues: PricingIssue[] = [];
  const pricedLines: PricedLine[] = [];

  for (const requested of input.lines) {
    const product = input.products.find((candidate) =>
      candidate.variants.some((variant) => variant.id === requested.variantId),
    );
    if (!product) {
      issues.push({
        code: 'unknown-item',
        message: 'A line refers to a product that is no longer available.',
        variantId: requested.variantId,
      });
      continue;
    }
    const variant = resolveVariant(product, requested.variantId);
    if (!variant) {
      issues.push({
        code: 'unknown-item',
        message: 'A line refers to a variant that is no longer available.',
        variantId: requested.variantId,
      });
      continue;
    }
    const badQuantity = quantityIssue(requested.quantity, requested.variantId);
    if (badQuantity) {
      issues.push(badQuantity);
      continue;
    }
    if (!variant.active) {
      issues.push({
        code: 'inactive-item',
        message: `${variant.name} is not currently available.`,
        variantId: variant.id,
      });
      continue;
    }
    if (!variant.price) {
      issues.push({
        code: 'unpriced-item',
        message: `${variant.name} has no price yet; request a quote instead of buying.`,
        variantId: variant.id,
      });
      continue;
    }
    if (variant.price.currency !== currency) {
      issues.push({
        code: 'unpriced-item',
        message: `${variant.name} is priced in ${variant.price.currency}, not ${currency}.`,
        variantId: variant.id,
      });
      continue;
    }
    if (variant.stockPolicy === 'finite' && variant.stockQty < requested.quantity) {
      issues.push({
        code: 'out-of-stock',
        message: `${variant.name} has only ${variant.stockQty} left.`,
        variantId: variant.id,
      });
      continue;
    }

    pricedLines.push({
      variantId: variant.id,
      productId: product.id,
      productSlug: product.slug,
      name: product.name,
      sku: variant.sku,
      quantity: requested.quantity,
      unitPrice: variant.price,
      lineTotal: money(variant.price.amountMinor * requested.quantity, currency),
    });
  }

  const subtotal = pricedLines.length
    ? sumMoney(
        pricedLines.map((line) => line.lineTotal),
        currency,
      )
    : zeroMoney(currency);

  let discount = zeroMoney(currency);
  let couponCode: string | null = null;
  if (input.coupon) {
    const result = couponDiscount(subtotal.amountMinor, input.coupon, currency, input.now);
    if (result.ok) {
      discount = money(result.discountMinor, currency);
      couponCode = input.coupon.code;
    } else {
      issues.push(result.issue);
    }
  }

  let shipping = zeroMoney(currency);
  let shippingMethodId: string | null = null;
  if (input.shippingMethodId) {
    const method = input.shippingMethods?.find((candidate) => candidate.id === input.shippingMethodId);
    if (!method || !method.active) {
      issues.push({
        code: 'shipping-invalid',
        message: 'The selected delivery method is not available.',
        shippingMethodId: input.shippingMethodId,
      });
    } else if (method.price.currency !== currency) {
      issues.push({
        code: 'shipping-invalid',
        message: 'The selected delivery method is priced in another currency.',
        shippingMethodId: input.shippingMethodId,
      });
    } else {
      shipping = method.price;
      shippingMethodId = method.id;
    }
  }

  const afterDiscount = subtractMoney(subtotal, discount);
  const floored = compareMoney(afterDiscount, zeroMoney(currency)) < 0 ? zeroMoney(currency) : afterDiscount;
  const total = addMoney(floored, shipping);

  return {
    currency,
    lines: pricedLines,
    subtotal,
    discount,
    shipping,
    total,
    couponCode,
    shippingMethodId,
    issues,
  };
}
