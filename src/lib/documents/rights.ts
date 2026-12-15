import type { DocSection, DocumentKind } from './types';

/**
 * The documentation page of every issued document.
 *
 * This is not boilerplate pasted under a heading. Each set is written for the
 * kind of document it accompanies, and the service list is generated from the
 * lines that were actually purchased: an order that contains a domain gets
 * registrant rights, an order that contains an AI service gets the honest
 * "no guaranteed reach" clause, and a document with no goods at all gets no
 * goods vocabulary.
 *
 * Nothing here invents a term the store cannot stand behind: no refund window,
 * no trial length, no SLA, no jurisdiction, no VAT number.
 */

type Build = (input: { reference: string; customer: string; date: string; total: string; currency: string; items: readonly string[] }) => readonly DocSection[];

const accessSection: DocSection = {
  n: '04',
  title: 'Account and access',
  paragraphs: ['Access to a purchased service follows the account it was issued against. KNOuX never asks for a password, an API key or a private credential in a document, and none is printed here.'],
  bullets: [
    'Keep the credentials for your own account confidential.',
    'Keep the email used at checkout reachable — it is how a record is matched to you.',
    'Ask for a correction when the name or contact detail on a record is wrong.',
  ],
};

const privacySection: DocSection = {
  n: '06',
  title: 'Privacy and data',
  bullets: [
    'Order information is used to fulfil, support and account for the purchase.',
    'A record is not shared beyond the providers that deliver the service.',
    'You may ask for a correction of inaccurate personal information at any time.',
    'Requests are handled under applicable privacy law and the published policy on knoux.store.',
  ],
};

const supportSection: DocSection = {
  n: '07',
  title: 'Support',
  paragraphs: ['Questions about this document are answered through the official channels, and quoting the reference below is what lets the team find the right record.'],
  bullets: ['knoux.store — the storefront and contact route', 'The order reference printed on page one of this document'],
  note: 'No telephone number or response-time guarantee is stated here, because neither is published.',
};

const noticeSection: DocSection = {
  n: '08',
  title: 'Document notice',
  paragraphs: [
    'This document records what the store held at the moment it was issued. Third-party services — payment processing, hosting, domains, deployment platforms — remain subject to their own provider terms, technical limits and applicable regulation. Where a service entitlement exists, it is governed by that service’s own record.',
  ],
};

/** Words that change what a buyer needs to be told about a line they paid for. */
const SERVICE_NOTES: readonly { match: RegExp; sentence: string }[] = [
  {
    match: /domain|dns/i,
    sentence: 'Domain registration is held with the registrar that issued it; registrant control, transfers and renewals follow that registrar’s own rules.',
  },
  {
    match: /hosting|wordpress/i,
    sentence: 'Hosting is provisioned on a managed environment; the plan’s resource limits are those of the hosting provider, not an open-ended allowance.',
  },
  {
    match: /ssl|security|sitelock|vpn/i,
    sentence: 'Security and certificate services run for the term of their subscription and are configured against the site they were bought for.',
  },
  {
    match: /social|ai|campaign|growth|review/i,
    sentence: 'AI-assisted services produce drafting and analysis support; no specific reach, ranking, follower count or commercial outcome is guaranteed.',
  },
  {
    match: /vercel|deploy|platform/i,
    sentence: 'Deployment runs on a third-party platform, so build minutes, bandwidth and runtime limits are the platform’s published limits.',
  },
];

/** The clause that belongs to one purchased line, if the store has one for it. */
export function noteFor(item: string): string | null {
  for (const rule of SERVICE_NOTES) {
    if (rule.match.test(item)) return rule.sentence;
  }
  return null;
}

/** Every clause the order needs, deduplicated, for a compact summary. */
export function serviceRights(items: readonly string[]): readonly string[] {
  const found: string[] = [];
  for (const item of items) {
    const note = noteFor(item);
    if (note && !found.includes(note)) found.push(note);
  }
  return found;
}

export const invoiceAppendix: Build = ({ reference, date, total, items }) => {
  const sections: DocSection[] = [
    {
      n: '01',
      title: 'Purchase record',
      paragraphs: [`This invoice is the record of a completed purchase made through KNOuX Store on ${date}, for a total of ${total}. The reference ${reference} identifies the order in every conversation with the store.`],
    },
    {
      n: '02',
      title: 'What was purchased',
      paragraphs: ['The services listed on page one were supplied as a single package. Each line is a separate entitlement with its own term, provider and renewal behaviour.'],
    },
    {
      n: '03',
      title: 'Service terms by line',
      paragraphs: ['The following applies to the services on this invoice, in the order they appear:'],
numbered: items.map((item) => {
        const note = noteFor(item);
        return note ? `${item} — ${note}` : `${item} — delivered under the provider terms that apply to that service.`;
      }),
    },
    accessSection,
    {
      n: '05',
      title: 'Renewals and cancellation',
      bullets: [
        'Some lines renew on a term; a renewal is a new charge and is not included in this payment.',
        'Renewal pricing is the provider’s price at the moment of renewal, not the price paid here.',
        'A cancellation request is made in writing through the official channel before the renewal date.',
        'Domain, hosting and platform lines may follow the cancellation rules of their provider.',
      ],
      note: 'No refund window is printed on this invoice, because the store publishes none. Requests are assessed case by case against applicable law and the terms of the provider involved.',
    },
    privacySection,
    supportSection,
    noticeSection,
  ];
  return sections;
};

export const receiptAppendix: Build = ({ reference, date, total }) => [
  {
    n: '01',
    title: 'Payment record',
    paragraphs: [`Payment of ${total} was recorded against order ${reference} on ${date}. This receipt confirms the money was received; it does not replace the invoice, which lists what the payment bought.`],
  },
  {
    n: '02',
    title: 'What this receipt proves',
    bullets: [
      'The amount shown was received and applied to the reference shown.',
      'Nothing further is due on that amount at the time of issue.',
      'A refund, if one is granted, is recorded against the same reference.',
    ],
  },
  accessSection,
  privacySection,
  supportSection,
  noticeSection,
];

export const statementAppendix: Build = ({ reference, date }) => [
  {
    n: '01',
    title: 'Statement basis',
    paragraphs: [`This statement is generated from the record of ${reference} as it stood on ${date}. It is a summary of that one record, not a consolidated account ledger.`],
  },
  {
    n: '02',
    title: 'How to read the amounts',
    bullets: [
      'Subtotal, discount and delivery are the components the order was priced from.',
      'The total is the amount the order was placed for.',
      'The balance is what remained outstanding when this statement was generated.',
    ],
  },
  accessSection,
  privacySection,
  supportSection,
  noticeSection,
];

export const pageRecordAppendix: Build = ({ reference, date }) => [
  {
    n: '01',
    title: 'What this document is',
    paragraphs: [`This is a document of record for a page of knoux.store, captured on ${date} under reference ${reference}. It states what the page presented at that moment; it is not a contract, a quotation or an invoice.`],
  },
  {
    n: '02',
    title: 'What it does not do',
    bullets: [
      'It does not create a price, an order or a payment obligation.',
      'It does not extend a warranty beyond the terms published for the service it describes.',
      'It does not override a page that has since changed.',
    ],
  },
  {
    n: '03',
    title: 'Records and corrections',
    paragraphs: ['Page content changes as the institution ships work, so the live page is always the current statement. If a captured detail is wrong, it is corrected in the source and a new document is issued rather than edited in place.'],
  },
  privacySection,
  {
    n: '05',
    title: 'Support',
    paragraphs: ['Questions about anything printed here are answered through the official channels on knoux.store.'],
  },
];

export const catalogAppendix: Build = ({ date }) => [
  {
    n: '01',
    title: 'Catalog basis',
    paragraphs: [`This sheet lists the entries the store published on ${date}. Availability and price are read from the store at that moment and can change afterwards.`],
  },
  {
    n: '02',
    title: 'Prices and availability',
    bullets: [
      'A price is the amount the store would charge for that item at the time of issue.',
      'An unpriced entry is shown as unpriced; it is not a free item.',
      'Stock, delivery and payment are confirmed at checkout, not on this sheet.',
    ],
  },
  {
    n: '03',
    title: 'Service terms',
    paragraphs: ['Each entry is delivered under its own provider terms. Nothing on this sheet creates a warranty, a support window or a refund entitlement.'],
  },
  privacySection,
  supportSection,
];

export function appendixFor(kind: DocumentKind): Build {
  switch (kind) {
    case 'invoice':
      return invoiceAppendix;
    case 'receipt':
      return receiptAppendix;
    case 'statement':
      return statementAppendix;
    case 'catalog':
      return catalogAppendix;
    default:
      return pageRecordAppendix;
  }
}