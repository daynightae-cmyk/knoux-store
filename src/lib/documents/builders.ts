import type { CatalogProduct, OrderRecord, PricedLine } from '@/lib/commerce/types';
import { amountText, documentId, fileStamp, slugify, stampText } from './format';
import { appendixFor } from './rights';
import type { DocLine, DocMetaRow, DocSection, DocStatus, DocSummaryRow, DocumentKind, DocumentModel } from './types';

/**
 * Document builders.
 *
 * Each builder turns a record the store already owns into the model the
 * renderer draws. They are deliberately thin: they choose wording and order,
 * never numbers. A value that is not in the record is not invented here — the
 * field is omitted, or the document says it is not recorded.
 */

const BRAND = {
  name: 'KNOuX',
  platform: 'KNOuX Store',
  site: 'knoux.store',
  tagline: 'Engineering digital systems',
};

function orderLines(items: readonly PricedLine[]): DocLine[] {
  return items.map((line, index) => ({
    no: String(index + 1).padStart(2, '0'),
    title: line.name,
    note: [line.sku, line.quantity > 1 ? `${line.quantity} × ${amountText(line.unitPrice, true)}` : null]
      .filter(Boolean)
      .join(' · '),
    amount: amountText(line.lineTotal),
    muted: line.lineTotal.amountMinor === 0,
  }));
}

function statusFor(order: OrderRecord): DocStatus {
  switch (order.paymentStatus) {
    case 'succeeded':
      return { badge: 'PAID', detail: 'received in full', tone: 'settled' };
    case 'pending':
      return { badge: 'PAYMENT PENDING', detail: 'awaiting confirmation', tone: 'open' };
    case 'failed':
      return { badge: 'PAYMENT FAILED', detail: 'not collected', tone: 'open' };
    case 'refunded':
      return { badge: 'REFUNDED', detail: 'credited against this order', tone: 'neutral' };
    default:
      return { badge: 'PAYMENT DUE', detail: 'not yet received', tone: 'open' };
  }
}

function paymentMethod(order: OrderRecord): string {
  return order.paymentProvider ? `via ${order.paymentProvider}` : 'recorded by the store, no provider recorded';
}

function orderStatusLabel(order: OrderRecord): string {
  return order.status.replace(/_/g, ' ');
}

function summaryFor(order: OrderRecord): DocSummaryRow[] {
  const rows: DocSummaryRow[] = [
    { label: 'Subtotal', value: amountText(order.subtotal, true) },
    ...(order.discount.amountMinor > 0 ? [{ label: 'Discount', value: `− ${amountText(order.discount, true)}` }] : []),
    { label: 'Delivery', value: order.shipping.amountMinor > 0 ? amountText(order.shipping, true) : 'Included' },
    { label: 'Total', value: amountText(order.total, true), emphasis: true },
  ];
  const paid = order.paymentStatus === 'succeeded' ? order.total : { ...order.total, amountMinor: 0 };
  const balance = { ...order.total, amountMinor: order.total.amountMinor - paid.amountMinor };
  rows.push({ label: 'Paid', value: amountText(paid, true) });
  rows.push({ label: 'Balance', value: amountText(balance, true), muted: balance.amountMinor === 0 });
  return rows;
}

function partyBlock(order: OrderRecord) {
  const address = order.shippingAddress;
  return [
    {
      label: 'Issued by',
      name: BRAND.name,
      lines: [`${BRAND.platform} — a KNOuX product`, BRAND.site],
      dim: 'Documents are issued electronically; no signature is required.',
    },
    {
      label: 'Issued to',
      name: address.name || order.email,
      lines: [address.line1, [address.line2, address.city, address.region].filter(Boolean).join(', '), `${address.country}${address.postalCode ? ` · ${address.postalCode}` : ''}`, order.email, address.phone ?? ''].filter(Boolean),
    },
  ];
}

function baseMeta(order: OrderRecord, referenceLabel: string): DocMetaRow[] {
  return [
    { label: referenceLabel, value: order.reference, strong: true },
    { label: 'Issued', value: stampText(order.confirmedAt ?? order.createdAt) },
    { label: 'Order status', value: orderStatusLabel(order) },
    { label: 'Currency', value: order.currency },
  ];
}

type AppendixSeed = {
  reference: string;
  createdAt: string;
  items: readonly string[];
  total: string;
  currency: string;
  customer?: string;
};

function renumber(sections: readonly DocSection[]): DocSection[] {
  return sections.map((section, index) => ({ ...section, n: ('0' + String(index + 1)).slice(-2) }));
}

function appendixSections(kind: DocumentKind, seed: AppendixSeed): DocSection[] {
  const build = appendixFor(kind);
  return [
    ...build({
      reference: seed.reference,
      customer: seed.customer ?? '',
      date: stampText(seed.createdAt),
      total: seed.total,
      currency: seed.currency,
      items: seed.items,
    }),
  ];
}

function seedFromOrder(order: OrderRecord): AppendixSeed {
  return {
    reference: order.reference,
    createdAt: order.confirmedAt ?? order.createdAt,
    items: order.items.map((line) => line.name),
    total: amountText(order.total, true),
    currency: order.currency,
    customer: order.shippingAddress.name || order.email,
  };
}

function appendixTitle(kind: DocumentKind): { eyebrow: string; titleLight: string; titleStrong: string; subtitle: string } {
  switch (kind) {
    case 'receipt':
      return { eyebrow: 'Page two — documentation', titleLight: 'PAYMENT RECORD & ', titleStrong: 'CUSTOMER RIGHTS', subtitle: 'Your payment. Your record. Your rights.' };
    case 'statement':
      return { eyebrow: 'Page two — documentation', titleLight: 'STATEMENT NOTES & ', titleStrong: 'CUSTOMER RIGHTS', subtitle: 'Your order. Its amounts. Your rights.' };
    case 'catalog':
      return { eyebrow: 'Page two — documentation', titleLight: 'CATALOG NOTES & ', titleStrong: 'CUSTOMER RIGHTS', subtitle: 'Published prices. Real terms.' };
    case 'page-record':
      return { eyebrow: 'Page two — documentation', titleLight: 'DOCUMENT NOTICE & ', titleStrong: 'DATA RIGHTS', subtitle: 'What this record is — and what it is not.' };
    default:
      return { eyebrow: 'Page two — documentation', titleLight: 'CUSTOMER RIGHTS & ', titleStrong: 'SERVICE DETAILS', subtitle: 'Your purchase. Your services. Your rights.' };
  }
}

export function buildInvoice(order: OrderRecord): DocumentModel {
  const paid = order.paymentStatus === 'succeeded';
  const status = statusFor(order);
  const kind: DocumentKind = 'invoice';
  const total = amountText(order.total, true);

  return {
    kind,
    kicker: `${BRAND.platform} · commerce record`,
    titleLight: paid ? 'PAID ' : '',
    titleStrong: 'INVOICE',
    status,
    meta: baseMeta(order, 'Document reference'),
    parties: partyBlock(order),
    intro: {
      label: 'Purchase',
      text: `Order placed through ${BRAND.platform} on ${stampText(order.createdAt)}. The services below were supplied as a single package; each line carries its own term and provider.`,
      note: `Amounts are stated in ${order.currency}. This document is generated from the order record held by the store.`,
    },
    table: {
      columns: ['No.', 'Service', `Amount (${order.currency})`],
      lines: orderLines(order.items),
      total: { label: paid ? 'Total paid' : 'Order total', value: total, caption: paid ? `Payment ${paymentMethod(order)}` : `Payment ${paymentMethod(order)}` },
    },
    summary: {
      rows: summaryFor(order),
      badge: {
        label: 'Payment status',
        value: status.badge ? `${status.badge}${status.detail ? ` — ${status.detail}` : ''}` : '—',
        method: `Method: ${paymentMethod(order)}`,
      },
    },
    closing: paid
      ? {
          text: 'Thank you for choosing KNOuX Store. The payment has been received in full, and this invoice records the purchase and the services included in it.',
          meta: `Issued ${stampText(order.createdAt)} · ${order.reference}. Page two sets out the service rights that accompany this purchase.`,
        }
      : {
          text: 'This invoice records an order that is not yet settled. The amount shown remains due until the store records a confirmed payment.',
          meta: `Issued ${stampText(order.createdAt)} · ${order.reference}. Page two sets out the terms that apply to this order.`,
        },
    appendix: { ...appendixTitle(kind), sections: appendixSections(kind, seedFromOrder(order)) },
    filename: `KNOuX_Invoice_${order.reference}_${fileStamp(order.createdAt)}.pdf`,
    subject: `Invoice for order ${order.reference}`,
  };
}

export function buildReceipt(order: OrderRecord): DocumentModel {
  const status = statusFor(order);
  const kind: DocumentKind = 'receipt';
  const total = amountText(order.total, true);

  return {
    kind,
    kicker: `${BRAND.platform} · payment record`,
    titleLight: 'PAYMENT ',
    titleStrong: 'RECEIPT',
    status,
    meta: baseMeta(order, 'Receipt reference'),
    parties: partyBlock(order),
    intro: {
      label: 'Payment',
      text: `Payment of ${total} recorded against order ${order.reference}. This receipt confirms the amount received; the invoice is the document that itemises it.`,
      note: `Amounts are stated in ${order.currency}.`,
    },
    table: {
      columns: ['No.', 'Applied to', `Amount (${order.currency})`],
      lines: orderLines(order.items),
      total: { label: 'Amount received', value: total, caption: `Payment ${paymentMethod(order)}` },
    },
    summary: {
      rows: summaryFor(order),
      badge: { label: 'Payment status', value: `${status.badge ?? '—'}${status.detail ? ` — ${status.detail}` : ''}`, method: `Method: ${paymentMethod(order)}` },
    },
    closing: {
      text: 'Keep this receipt with the invoice. Together they are the complete record of the order and of the money that settled it.',
      meta: `Issued ${stampText(order.createdAt)} · ${order.reference}.`,
    },
    appendix: { ...appendixTitle(kind), sections: appendixSections(kind, seedFromOrder(order)) },
    filename: `KNOuX_Receipt_${order.reference}_${fileStamp(order.createdAt)}.pdf`,
    subject: `Receipt for order ${order.reference}`,
  };
}

export function buildStatement(order: OrderRecord): DocumentModel {
  const status = statusFor(order);
  const kind: DocumentKind = 'statement';
  const total = amountText(order.total, true);

  return {
    kind,
    kicker: `${BRAND.platform} · order statement`,
    titleLight: 'ORDER ',
    titleStrong: 'STATEMENT',
    status,
    meta: baseMeta(order, 'Statement reference'),
    parties: partyBlock(order),
    intro: {
      label: 'Statement',
      text: `A single-order statement for ${order.reference}, generated from the record held by the store on ${stampText(order.createdAt)}.`,
    },
    table: {
      columns: ['No.', 'Line', `Amount (${order.currency})`],
      lines: orderLines(order.items),
      total: { label: 'Order total', value: total, caption: `${order.items.length} line${order.items.length === 1 ? '' : 's'} · placed ${stampText(order.createdAt)}` },
    },
    summary: {
      rows: summaryFor(order),
      badge: { label: 'Payment status', value: `${status.badge ?? '—'}${status.detail ? ` — ${status.detail}` : ''}`, method: `Method: ${paymentMethod(order)}` },
    },
    closing: {
      text: 'This statement reflects one order. It is not a consolidated account ledger and does not replace the invoice or the receipt.',
      meta: `Issued ${stampText(order.createdAt)} · ${order.reference}.`,
    },
    appendix: { ...appendixTitle(kind), sections: appendixSections(kind, seedFromOrder(order)) },
    filename: `KNOuX_Statement_${order.reference}_${fileStamp(order.createdAt)}.pdf`,
    subject: `Statement for order ${order.reference}`,
  };
}

export type PageFacts = {
  path: string;
  title: string;
  description?: string;
  section?: string;
  language?: string;
};

export function buildPageRecord(page: PageFacts, now: Date): DocumentModel {
  const reference = `KNX-PAGE-${documentId(`${page.path}:${page.title}`)}`;
  const kind: DocumentKind = 'page-record';
  const facts: DocSection = {
    n: '01',
    title: 'Page facts',
    bullets: [
      `Path — ${page.path}`,
      `Title — ${page.title}`,
      ...(page.section ? [`Section — ${page.section}`] : []),
      `Language — ${(page.language ?? 'en').toUpperCase()}`,
      `Captured — ${stampText(now)}`,
    ],
  };

  return {
    kind,
    kicker: `${BRAND.platform} · page record`,
    titleLight: 'PAGE ',
    titleStrong: 'RECORD',
    status: { badge: 'RECORD', detail: 'captured from the live page', tone: 'neutral' },
    meta: [
      { label: 'Document reference', value: reference, strong: true },
      { label: 'Captured', value: stampText(now) },
      { label: 'Path', value: page.path },
      { label: 'Format', value: 'A4 · print-ready' },
    ],
    parties: [
      { label: 'Issued by', name: BRAND.name, lines: [`${BRAND.platform} — a KNOuX product`, BRAND.site], dim: 'Generated from knoux.store without a signed record.' },
      { label: 'Subject', name: page.title, lines: [page.section ? `Section: ${page.section}` : 'General page', page.description ?? '', `${BRAND.site}${page.path}`].filter(Boolean) },
    ],
    intro: {
      label: 'Summary',
      text: page.description || `A record of the page “${page.title}” as it stood when this document was issued.`,
      note: 'This page record states what the page presented at that moment. It does not create a price, an order or an obligation.',
    },
    summary: {
      rows: [
        { label: 'Document', value: 'Page record' },
        { label: 'Source', value: `${BRAND.site}${page.path}` },
        { label: 'Captured', value: stampText(now), emphasis: true },
      ],
    },
    closing: {
      text: 'The live page remains the current statement of this content. Where the page changes, a new record is issued rather than an old one edited.',
      meta: `Issued ${stampText(now)} · ${reference}.`,
    },
    appendix: {
      ...appendixTitle(kind),
      sections: renumber([facts, ...appendixSections(kind, { reference, createdAt: now.toISOString(), items: [], total: '—', currency: 'AED' })]),
    },
    filename: `KNOuX_PageRecord_${slugify(page.path === '/' ? 'home' : page.path)}_${fileStamp(now)}.pdf`,
    subject: `Page record — ${page.title}`,
  };
}

export function buildCatalog(products: readonly CatalogProduct[], currency: string, now: Date): DocumentModel {
  const reference = `KNX-CAT-${documentId(products.map((product) => product.slug).join('|'))}`;
  const kind: DocumentKind = 'catalog';
  const priced = products.filter((product) => product.variants.some((variant) => variant.price));
  const lines: DocLine[] = products.map((product, index) => {
    const variant = product.variants.find((item) => item.price) ?? product.variants[0];
    return {
      no: String(index + 1).padStart(2, '0'),
      title: product.name,
      note: [product.family, product.kind, variant?.sku].filter(Boolean).join(' · '),
      amount: variant?.price ? amountText(variant.price) : 'On request',
      muted: !variant?.price,
    };
  });

  return {
    kind,
    kicker: `${BRAND.platform} · catalog sheet`,
    titleLight: 'CATALOG ',
    titleStrong: 'SHEET',
    status: { badge: 'PUBLIC', detail: 'published entries', tone: 'neutral' },
    meta: [
      { label: 'Sheet reference', value: reference, strong: true },
      { label: 'Issued', value: stampText(now) },
      { label: 'Entries', value: String(products.length) },
      { label: 'Currency', value: currency },
    ],
    parties: [
      { label: 'Issued by', name: BRAND.name, lines: [`${BRAND.platform} — a KNOuX product`, BRAND.site], dim: 'Prices are read from the store when the sheet is generated.' },
      { label: 'Scope', name: 'Published catalog', lines: [`${products.length} active entries`, `${priced.length} priced · ${products.length - priced.length} on request`, `Issued ${stampText(now)}`] },
    ],
    intro: {
      label: 'Catalog',
      text: 'The entries the store publishes today, with the price each one would be charged at. An entry marked “On request” has no published price; it is not free.',
      note: 'Availability, delivery and payment are confirmed at checkout, not on this sheet.',
    },
    table: {
      columns: ['No.', 'Entry', `Price (${currency})`],
      lines,
      total: { label: 'Entries listed', value: String(products.length), caption: 'Counts are entries, not units sold.' },
    },
    appendix: {
      ...appendixTitle(kind),
      sections: appendixSections(kind, { reference, createdAt: now.toISOString(), items: [], total: '—', currency }),
    },
    filename: `KNOuX_Catalog_${fileStamp(now)}.pdf`,
    subject: 'KNOuX Store catalog sheet',
  };
}