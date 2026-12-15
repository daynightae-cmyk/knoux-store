/**
 * The vocabulary of an issued KNOuX document.
 *
 * A document is described once, as data, and rendered once, by
 * `renderDocument`. There is no second layout path: the paper in the PDF and
 * the paper the operator approved are the same description, so a change to a
 * template cannot drift between two renderers.
 *
 * Everything here is presentational. No field is a claim the store has not
 * already made elsewhere: an amount is the order's own total, a status is the
 * order's own payment state, and an absent value is absent rather than filled
 * with a plausible-looking placeholder.
 */

export type DocumentKind = 'invoice' | 'receipt' | 'statement' | 'page-record' | 'catalog';

/** A4 is the issued paper; A5 is the same document for a phone screen or a small printer. */
export type PaperSize = 'a4' | 'a5';

export type DocMetaRow = { label: string; value: string; strong?: boolean };

export type DocStatus = {
  /** The badge text, e.g. `PAID`. Null when the document has no status to show. */
  badge: string | null;
  /** The line under the badge, e.g. `received in full`. */
  detail?: string;
  /** Colour role of the badge: settled, open, neutral. */
  tone: 'settled' | 'open' | 'neutral';
};

export type DocParty = {
  label: string;
  name: string;
  lines: readonly string[];
  dim?: string;
};

export type DocLine = {
  no?: string;
  title: string;
  note?: string;
  amount?: string;
  /** A zero-value or complimentary line is drawn in the quieter ink. */
  muted?: boolean;
};

export type DocSummaryRow = { label: string; value: string; emphasis?: boolean; muted?: boolean };

export type DocSection = {
  n: string;
  title: string;
  lead?: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  numbered?: readonly string[];
  note?: string;
};

export type DocumentModel = {
  kind: DocumentKind;
  /** Shown as the running kicker in the header, e.g. `KNOuX Store · Commerce record`. */
  kicker: string;
  titleLight: string;
  titleStrong: string;
  status: DocStatus;
  meta: readonly DocMetaRow[];
  parties: readonly DocParty[];
  intro?: { label: string; text: string; note?: string };
  table?: {
    columns: readonly [string, string, string];
    lines: readonly DocLine[];
    total?: { label: string; value: string; caption?: string };
  };
  summary?: { rows: readonly DocSummaryRow[]; badge?: { label: string; value: string; method?: string } };
  closing?: { text: string; meta?: string };
  /** Page 2, the part that makes the document a record rather than a receipt. */
  appendix: { eyebrow: string; titleLight: string; titleStrong: string; subtitle: string; sections: readonly DocSection[] };
  filename: string;
  subject: string;
};

export type RenderOptions = {
  size: PaperSize;
  /** The brand mark as a data URL; resolved by the caller so the renderer stays synchronous. */
  markDataUrl: string;
};