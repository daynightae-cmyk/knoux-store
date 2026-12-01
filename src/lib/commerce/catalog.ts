import { money, type Money } from './money';
import type {
  AvailabilityState,
  CatalogProduct,
  CatalogVariant,
  ProductKind,
} from './types';

/**
 * The catalog surface. Everything here is a pure function over catalog entries
 * so the storefront, the API and the tests all decide visibility, availability
 * and pricing the same way.
 */

/** Products a visitor may see: only entries the owner has marked active. */
export function visibleProducts(products: readonly CatalogProduct[]): CatalogProduct[] {
  return products
    .filter((product) => product.status === 'active')
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export function findProductBySlug(
  products: readonly CatalogProduct[],
  slug: string,
): CatalogProduct | undefined {
  return products.find((product) => product.slug === slug);
}

export type CatalogFilter = {
  query?: string;
  kind?: ProductKind;
  family?: string;
};

/** Case-insensitive substring match over name, summary and family. */
export function filterProducts(
  products: readonly CatalogProduct[],
  filter: CatalogFilter,
): CatalogProduct[] {
  const query = filter.query?.trim().toLowerCase() ?? '';
  return products.filter((product) => {
    if (filter.kind && product.kind !== filter.kind) return false;
    if (filter.family && product.family !== filter.family) return false;
    if (!query) return true;
    return [product.name, product.summary, product.family ?? '', product.slug]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });
}

/** The variant a product page selects by default: the first active one. */
export function defaultVariant(product: CatalogProduct): CatalogVariant | undefined {
  return product.variants.find((variant) => variant.active);
}

export function resolveVariant(
  product: CatalogProduct,
  variantId?: string | null,
): CatalogVariant | undefined {
  if (variantId) return product.variants.find((variant) => variant.id === variantId);
  return defaultVariant(product);
}

/**
 * Whether a variant can be bought, and how its price is shown.
 *
 * Order matters: an unpriced variant is "request pricing" even when it also
 * has stock, because the store must not add a line it cannot total. An inactive
 * variant is out of stock regardless of count.
 */
export function availabilityOf(variant: CatalogVariant): AvailabilityState {
  if (!variant.active) return 'out-of-stock';
  if (!variant.price) return 'request-pricing';
  if (variant.stockPolicy === 'finite' && variant.stockQty <= 0) return 'out-of-stock';
  if (variant.stockPolicy === 'unlimited') return 'in-stock';
  return 'in-stock';
}

export type ProductPricing = {
  /** True when every active variant carries a price. */
  priced: boolean;
  /** The lowest active price, when there is one. */
  from: Money | null;
};

export function productPricing(product: CatalogProduct): ProductPricing {
  const active = product.variants.filter((variant) => variant.active);
  const prices = active
    .map((variant) => variant.price)
    .filter((price): price is Money => price !== null);
  const priced = active.length > 0 && prices.length === active.length;
  if (!prices.length) return { priced: false, from: null };
  const lowest = prices.reduce((min, price) =>
    price.amountMinor < min.amountMinor ? price : min,
  );
  return { priced, from: money(lowest.amountMinor, lowest.currency) };
}

/**
 * The currency the store trades in.
 *
 * Read from the environment and normalised, because a marketplace cannot mix
 * currencies in one cart. Defaults to USD; the value is validated against the
 * supported set by `money()` the moment it is used.
 */
export function storeCurrency(env: Record<string, string | undefined> = process.env): string {
  return (env.KNOUX_STORE_CURRENCY?.trim() || 'USD').toUpperCase();
}
