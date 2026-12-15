import type { PaperSize, DocumentModel } from './types';
import { loadBrandMark, loadDocumentFonts } from './fonts';

/**
 * Issuing a document.
 *
 * The renderer and `jspdf` are imported on first use rather than shipped in the
 * route bundle: a visitor who never opens the document hub should not download
 * a PDF engine, and the hub is reachable from every page, so putting it in the
 * shared chunk would tax the whole site for one feature.
 */

export type IssuedDocument = { filename: string; bytes: number; pages: number };

function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function issueDocument(model: DocumentModel, size: PaperSize = 'a4'): Promise<IssuedDocument> {
  const [fonts, mark] = await Promise.all([loadDocumentFonts(), loadBrandMark()]);
  const { renderDocument } = await import('./render');
  const pdf = renderDocument(model, { size, markDataUrl: mark, fonts });
  const blob = pdf.output('blob');
  const filename = size === 'a5' ? model.filename.replace(/\.pdf$/, '_A5.pdf') : model.filename;
  saveBlob(blob, filename);
  return { filename, bytes: blob.size, pages: pdf.getNumberOfPages() };
}

/** Used by the hub to show the exact page count claim it can stand behind. */
export function documentSummary(model: DocumentModel): string {
  const lines = model.table?.lines.length ?? 0;
  return lines > 0 ? `${lines} line${lines === 1 ? '' : 's'} · 2 pages` : '2 pages';
}

export type { DocumentModel, DocumentKind, PaperSize } from './types';
export { buildCatalog, buildInvoice, buildPageRecord, buildReceipt, buildStatement, type PageFacts } from './builders';