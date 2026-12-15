import { jsPDF } from 'jspdf';
import type { DocumentModel, PaperSize, RenderOptions } from './types';
import { registerDocumentFonts, type FontBundle } from './fonts';

/**
 * The paper.
 *
 * One renderer draws every document the hub can issue, from one description.
 * It is deliberately a small typographic engine rather than a template per
 * document: a page frame, a text flow with real measurement and wrapping, a
 * table that can continue, and a two-column documentation page. Adding a
 * document kind therefore adds no layout code — which is the only way the
 * sixth document looks as considered as the first.
 */

type RGB = readonly [number, number, number];

const INK: RGB = [17, 19, 24];
const BODY: RGB = [58, 63, 72];
const MUTED: RGB = [116, 122, 132];
const FAINT: RGB = [154, 159, 168];
const RULE: RGB = [222, 218, 230];
const RULE_SOFT: RGB = [238, 235, 243];
const BRAND: RGB = [95, 0, 205];
const BRAND_DEEP: RGB = [74, 0, 160];
const BRAND_TINT: RGB = [246, 241, 253];
const BRAND_LINE: RGB = [224, 210, 246];
const PAPER: RGB = [255, 255, 255];
const WHITE: RGB = [255, 255, 255];

const FAMILY = { light: 'KnoxLight', regular: 'Knox', medium: 'KnoxMedium', semibold: 'KnoxSemi' } as const;

type Face = keyof typeof FAMILY;

class Sheet {
  readonly pdf: jsPDF;
  readonly W: number;
  readonly H: number;
  readonly M: number;
  readonly k: number;
  y = 0;
  private continuation = false;

  constructor(size: PaperSize, fonts: FontBundle) {
    if (size === 'a5') {
      this.W = 419.53;
      this.H = 595.28;
      this.M = 30;
      this.k = 0.78;
    } else {
      this.W = 595.28;
      this.H = 841.89;
      this.M = 42.52;
      this.k = 1;
    }
    this.pdf = new jsPDF({ unit: 'pt', format: [this.W, this.H], compress: true, putOnlyUsedFonts: true });
    registerDocumentFonts(this.pdf, fonts);
  }

  get right(): number {
    return this.W - this.M;
  }

  get contentWidth(): number {
    return this.W - this.M * 2;
  }

  get bottom(): number {
    return this.H - 58 * this.k;
  }

  size(base: number): number {
    return base * this.k;
  }

  face(face: Face, size: number, color: RGB): void {
    this.pdf.setFont(FAMILY[face], 'normal');
    this.pdf.setFontSize(size);
    this.pdf.setTextColor(color[0], color[1], color[2]);
  }

  measure(text: string): number {
    return this.pdf.getTextWidth(text);
  }

  text(value: string, x: number, y: number, options: { face?: Face; size: number; color: RGB; align?: 'left' | 'right' | 'center'; charSpace?: number }): void {
    this.face(options.face ?? 'regular', options.size, options.color);
    if (options.charSpace) this.pdf.setCharSpace(options.charSpace);
    this.pdf.text(value, x, y, { align: options.align ?? 'left', baseline: 'alphabetic' });
    if (options.charSpace) this.pdf.setCharSpace(0);
  }

  rule(y: number, options: { from?: number; to?: number; color?: RGB; width?: number } = {}): void {
    const color = options.color ?? RULE;
    this.pdf.setDrawColor(color[0], color[1], color[2]);
    this.pdf.setLineWidth(options.width ?? 0.6);
    this.pdf.line(options.from ?? this.M, y, options.to ?? this.right, y);
  }

  /** Greedy word wrap against the measured width of the current face and size. */
  wrap(value: string, width: number, face: Face, size: number): string[] {
    this.face(face, size, BODY);
    const words = value.replace(/\s+/g, ' ').trim().split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (this.measure(candidate) <= width || !current) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);

    // Widow control: a single word alone on the last line reads as an accident.
    // Pull the previous line's last word down so the paragraph ends on two.
    if (lines.length > 1) {
      const last = lines[lines.length - 1].split(' ');
      const previous = lines[lines.length - 2].split(' ');
      if (last.length === 1 && previous.length > 1) {
        const moved = previous.pop() as string;
        if (this.measure(`${moved} ${lines[lines.length - 1]}`) <= width) {
          lines[lines.length - 2] = previous.join(' ');
          lines[lines.length - 1] = `${moved} ${lines[lines.length - 1]}`;
        }
      }
    }
    return lines;
  }

  paragraph(value: string, x: number, width: number, options: { face?: Face; size: number; color: RGB; lh: number; maxY?: number }): number {
    const face = options.face ?? 'regular';
    const lines = this.wrap(value, width, face, options.size);
    for (const line of lines) {
      if (this.y + options.lh > (options.maxY ?? this.bottom)) break;
      this.text(line, x, this.y, { face, size: options.size, color: options.color });
      this.y += options.lh;
    }
    return this.y;
  }

  /** Continue on a new page, re-drawing the running head so no page is anonymous. */
  nextPage(model: DocumentModel, brand: Brand): void {
    this.continuation = true;
    this.pdf.addPage([this.W, this.H]);
    this.y = this.M;
    this.runningHead(model, brand);
  }

  runningHead(model: DocumentModel, brand: Brand): void {
    const size = this.size(7.4);
    this.text(brand.platform.toUpperCase(), this.M, this.M + size, {
      face: 'semibold',
      size: this.size(7.2),
      color: INK,
      charSpace: 1.6,
    });
    this.text(model.meta[0]?.value ?? model.kind.toUpperCase(), this.right, this.M + size, {
      face: 'regular',
      size: this.size(7.2),
      color: FAINT,
      align: 'right',
      charSpace: 0.4,
    });
    this.rule(this.M + size + 7, { color: RULE });
    this.y = this.M + size + 26 * this.k;
    void this.continuation;
  }

  finishFooters(model: DocumentModel, brand: Brand, generated: string): void {
    const total = this.pdf.getNumberOfPages();
    for (let page = 1; page <= total; page += 1) {
      this.pdf.setPage(page);
      const base = this.H - 34 * this.k;
      this.pdf.setDrawColor(RULE[0], RULE[1], RULE[2]);
      this.pdf.setLineWidth(0.6);
      this.pdf.line(this.M, base - 12 * this.k, this.right, base - 12 * this.k);
      this.text(`${brand.name.toUpperCase()} — ${brand.tagline}`, this.M, base, {
        face: 'regular',
        size: this.size(6.9),
        color: MUTED,
        charSpace: 0.2,
      });
      this.text(`${brand.site} · ${model.meta[0]?.value ?? ''}`, this.W / 2, base, {
        face: 'regular',
        size: this.size(6.9),
        color: FAINT,
        align: 'center',
      });
      this.text(`Page ${String(page).padStart(2, '0')} of ${String(total).padStart(2, '0')}`, this.right, base, {
        face: 'medium',
        size: this.size(6.9),
        color: INK,
        align: 'right',
      });
      void generated;
    }
  }
}

type Brand = { name: string; platform: string; site: string; tagline: string; mark: string };

const BRAND_TEXT = {
  name: 'KNOuX',
  platform: 'KNOuX Store',
  site: 'knoux.store',
  tagline: 'Engineering digital systems',
};

function drawBadge(sheet: Sheet, x: number, y: number, text: string, tone: 'settled' | 'open' | 'neutral'): number {
  const size = sheet.size(7.1);
  sheet.face('semibold', size, WHITE);
  const width = sheet.measure(text.toUpperCase()) + 18 * sheet.k;
  const height = 19 * sheet.k;
  const fill = tone === 'settled' ? BRAND_DEEP : tone === 'open' ? [17, 19, 24] as RGB : [236, 233, 240] as RGB;
  const ink = tone === 'neutral' ? [70, 74, 84] as RGB : WHITE;
  sheet.pdf.setFillColor(fill[0], fill[1], fill[2]);
  sheet.pdf.roundedRect(x, y, width, height, 2.4, 2.4, 'F');
  sheet.text(text.toUpperCase(), x + width / 2, y + height - 6.2 * sheet.k, {
    face: 'semibold',
    size,
    color: ink,
    align: 'center',
    charSpace: 1.2,
  });
  return width;
}

function drawHeader(sheet: Sheet, model: DocumentModel, brand: Brand): void {
  const top = sheet.M;
  const markH = 54 * sheet.k;
  const markW = markH * (836 / 1428);
  sheet.pdf.addImage(brand.mark, 'PNG', sheet.M, top, markW, markH);

  const wordX = sheet.M + markW + 14 * sheet.k;
  sheet.text(brand.name.toUpperCase(), wordX, top + 20 * sheet.k, {
    face: 'semibold',
    size: sheet.size(14.5),
    color: INK,
    charSpace: 2.6,
  });
  sheet.text(`${brand.platform.toUpperCase()} — A KNOUX PRODUCT`, wordX, top + 33 * sheet.k, {
    face: 'medium',
    size: sheet.size(6.4),
    color: MUTED,
    charSpace: 1.5,
  });
  sheet.text(brand.site, wordX, top + 44 * sheet.k, { face: 'regular', size: sheet.size(6.9), color: FAINT });

  let ty = top + 8 * sheet.k;
  sheet.text(model.kicker.toUpperCase(), sheet.right, ty, {
    face: 'medium',
    size: sheet.size(6.3),
    color: MUTED,
    align: 'right',
    charSpace: 1.5,
  });

  ty += 27 * sheet.k;
  const titleSize = sheet.size(23);
  const lightW = model.titleLight ? (sheet.face('light', titleSize, INK), sheet.measure(model.titleLight)) : 0;
  if (model.titleLight) {
    sheet.text(model.titleLight, sheet.right - sheet.measure(model.titleStrong + ' '), ty, {
      face: 'light',
      size: titleSize,
      color: INK,
    });
  }
  sheet.text(model.titleStrong, sheet.right, ty, { face: 'semibold', size: titleSize, color: INK, align: 'right' });
  void lightW;

  ty += 17 * sheet.k;
  if (model.status.badge) {
    const label = model.status.badge.toUpperCase();
    sheet.face('semibold', sheet.size(7.1), WHITE);
    const w = sheet.measure(label) + 18 * sheet.k;
    drawBadge(sheet, sheet.right - w, ty, model.status.badge, model.status.tone);
    if (model.status.detail) {
      sheet.text(model.status.detail, sheet.right - w - 8 * sheet.k, ty + 13 * sheet.k, {
        face: 'regular',
        size: sheet.size(7.2),
        color: MUTED,
        align: 'right',
      });
    }
  }

  // meta rows: labels form their own right-aligned column so the pairs read as
  // a table rather than as two ragged lists. A value wider than its column wraps
  // inside that column instead of running underneath the label.
  let my = ty + 32 * sheet.k;
  const metaSize = sheet.size(7.3);
  const labelEdge = sheet.right - 126 * sheet.k;
  const valueWidth = sheet.right - labelEdge - 10 * sheet.k;
  for (const row of model.meta.slice(0, 4)) {
    sheet.text(row.label.toUpperCase(), labelEdge, my, {
      face: 'medium',
      size: sheet.size(5.9),
      color: FAINT,
      charSpace: 1.2,
      align: 'right',
    });
    const face: Face = row.strong ? 'medium' : 'regular';
    const lines = sheet.wrap(row.value, valueWidth, face, metaSize);
    lines.forEach((line, index) => {
      sheet.text(line, sheet.right, my + index * metaSize * 1.45, {
        face,
        size: metaSize,
        color: row.strong ? INK : BODY,
        align: 'right',
      });
    });
    my += Math.max(1, lines.length) * metaSize * 1.75;
  }

  const headerBottom = Math.max(top + markH, my) + 12 * sheet.k;
  sheet.rule(headerBottom, { color: INK, width: 1.2 });
  sheet.y = headerBottom + 22 * sheet.k;
}

function drawParties(sheet: Sheet, model: DocumentModel): void {
  const colWidth = (sheet.contentWidth - 28 * sheet.k) / 2;
  const startY = sheet.y;
  let maxY = startY;
  model.parties.slice(0, 2).forEach((party, index) => {
    const x = sheet.M + index * (colWidth + 28 * sheet.k);
    let y = startY;
    sheet.text(party.label.toUpperCase(), x, y, {
      face: 'medium',
      size: sheet.size(6.1),
      color: BRAND,
      charSpace: 1.5,
    });
    y += 13 * sheet.k;
    sheet.text(party.name, x, y, { face: 'semibold', size: sheet.size(10.6), color: INK });
    y += 12 * sheet.k;
    for (const line of party.lines) {
      for (const wrapped of sheet.wrap(line, colWidth, 'regular', sheet.size(8))) {
        sheet.text(wrapped, x, y, { face: 'regular', size: sheet.size(8), color: BODY });
        y += 10.6 * sheet.k;
      }
    }
    if (party.dim) {
      y += 2 * sheet.k;
      for (const wrapped of sheet.wrap(party.dim, colWidth, 'light', sheet.size(7.1))) {
        sheet.text(wrapped, x, y, { face: 'light', size: sheet.size(7.1), color: FAINT });
        y += 9.4 * sheet.k;
      }
    }
    maxY = Math.max(maxY, y);
  });
  sheet.y = maxY + 16 * sheet.k;
}

function drawIntro(sheet: Sheet, model: DocumentModel): void {
  if (!model.intro) return;
  const width = sheet.contentWidth;
  const startY = sheet.y;
  sheet.pdf.setDrawColor(RULE_SOFT[0], RULE_SOFT[1], RULE_SOFT[2]);
  sheet.pdf.setLineWidth(0.6);
  sheet.pdf.line(sheet.M, startY, sheet.right, startY);
  sheet.y = startY + 14 * sheet.k;
  sheet.text(model.intro.label.toUpperCase(), sheet.M, sheet.y, {
    face: 'medium',
    size: sheet.size(6.1),
    color: BRAND,
    charSpace: 1.5,
  });
  sheet.y += 12 * sheet.k;
  sheet.paragraph(model.intro.text, sheet.M, width, {
    size: sheet.size(8.7),
    color: BODY,
    lh: 12.2 * sheet.k,
  });
  if (model.intro.note) {
    sheet.y += 3 * sheet.k;
    sheet.paragraph(model.intro.note, sheet.M, width, {
      face: 'regular',
      size: sheet.size(7.2),
      color: MUTED,
      lh: 9.8 * sheet.k,
    });
  }
  sheet.y += 14 * sheet.k;
}

function drawTable(sheet: Sheet, model: DocumentModel, brand: Brand): void {
  const table = model.table;
  if (!table) return;
  const gutter = 10 * sheet.k;
  const amountW = 96 * sheet.k;
  const noW = 24 * sheet.k;
  const descX = sheet.M + noW;
  const descW = sheet.contentWidth - noW - amountW - gutter * 2;

  const header = () => {
    const y = sheet.y;
    sheet.text(table.columns[0].toUpperCase(), sheet.M, y, { face: 'medium', size: sheet.size(6.1), color: MUTED, charSpace: 1.4 });
    sheet.text(table.columns[1].toUpperCase(), descX, y, { face: 'medium', size: sheet.size(6.1), color: MUTED, charSpace: 1.4 });
    sheet.text(table.columns[2].toUpperCase(), sheet.right, y, { face: 'medium', size: sheet.size(6.1), color: MUTED, align: 'right', charSpace: 1.4 });
    sheet.rule(y + 6 * sheet.k, { color: INK, width: 1 });
    sheet.y = y + 20 * sheet.k;
  };

  header();

  // A three-line invoice and a nine-line invoice should both fill their paper.
  const rowGap = table.lines.length <= 5 ? 11 * sheet.k : 6 * sheet.k;

  for (const line of table.lines) {
    const titleLines = sheet.wrap(line.title, descW, 'regular', sheet.size(8.6));
    const noteLines = line.note ? sheet.wrap(line.note, descW, 'regular', sheet.size(7)) : [];
    const rowH = titleLines.length * 11.4 * sheet.k + noteLines.length * 9 * sheet.k + 12 * sheet.k;
    if (sheet.y + rowH > sheet.bottom - 120 * sheet.k) {
      sheet.nextPage(model, brand);
      header();
    }
    const rowTop = sheet.y;
    sheet.text(line.no ?? '', sheet.M, rowTop, { face: 'medium', size: sheet.size(7), color: FAINT });
    let ty = rowTop;
    for (const wrapped of titleLines) {
      sheet.text(wrapped, descX, ty, { face: 'regular', size: sheet.size(8.6), color: INK });
      ty += 11.4 * sheet.k;
    }
    for (const wrapped of noteLines) {
      sheet.text(wrapped, descX, ty, { face: 'regular', size: sheet.size(7), color: FAINT });
      ty += 9 * sheet.k;
    }
    if (line.amount) {
      sheet.text(line.amount, sheet.right, rowTop, {
        face: line.muted ? 'regular' : 'medium',
        size: sheet.size(8.8),
        color: line.muted ? MUTED : INK,
        align: 'right',
      });
    }
    sheet.y = Math.max(ty, rowTop + 12 * sheet.k) + rowGap;
    sheet.rule(sheet.y - 3 * sheet.k, { color: RULE_SOFT, width: 0.5 });
  }

  if (table.total) {
    sheet.y += 6 * sheet.k;
    sheet.rule(sheet.y, { color: INK, width: 1.2 });
    sheet.y += 15 * sheet.k;
    sheet.text(table.total.label.toUpperCase(), sheet.M, sheet.y, {
      face: 'semibold',
      size: sheet.size(7.1),
      color: INK,
      charSpace: 1.5,
    });
    sheet.text(table.total.value, sheet.right, sheet.y + 2 * sheet.k, {
      face: 'semibold',
      size: sheet.size(12.6),
      color: INK,
      align: 'right',
    });
    sheet.y += 13 * sheet.k;
    if (table.total.caption) {
      sheet.text(table.total.caption, sheet.right, sheet.y, {
        face: 'regular',
        size: sheet.size(7),
        color: MUTED,
        align: 'right',
      });
      sheet.y += 6 * sheet.k;
    }
  }
}

function drawClosing(sheet: Sheet, model: DocumentModel, brand: Brand): void {
  const summaryW = 196 * sheet.k;
  const leftW = sheet.contentWidth - summaryW - 22 * sheet.k;

  // Measure both halves before placing them, because the block is anchored to
  // the foot of the page: an invoice whose totals float in the middle leaves a
  // void underneath, and one that overruns the footer is worse.
  const summaryRows = model.summary?.rows ?? [];
  const summaryH =
    summaryRows.reduce((total, row) => total + (row.emphasis ? 28.4 : 13.4) * sheet.k, 0) +
    (model.summary?.badge ? 46 * sheet.k : 0);

  const closingLines = model.closing ? sheet.wrap(model.closing.text, leftW - 14 * sheet.k, 'regular', sheet.size(8.3)).length : 0;
  const closingMetaLines = model.closing?.meta
    ? sheet.wrap(model.closing.meta, leftW - 14 * sheet.k, 'regular', sheet.size(6.9)).length
    : 0;
  const closingH = closingLines * 11.6 * sheet.k + (closingMetaLines ? closingMetaLines * 9 * sheet.k + 3 * sheet.k : 0);

  const blockH = Math.max(summaryH, closingH) + 16 * sheet.k;
  const broke = sheet.y + blockH > sheet.bottom;
  if (broke) sheet.nextPage(model, brand);

  const leftover = Math.max(0, sheet.bottom - (sheet.y + blockH));
  const shift = broke ? 0 : Math.min(leftover * 0.5, 190 * sheet.k);
  const top = Math.min(sheet.y + 10 * sheet.k + shift, sheet.bottom - blockH);

  if (model.closing) {
    sheet.pdf.setDrawColor(BRAND[0], BRAND[1], BRAND[2]);
    sheet.pdf.setLineWidth(1.6);
    sheet.pdf.line(sheet.M, top - 6 * sheet.k, sheet.M, top + 22 * sheet.k);
    let y = top + 4 * sheet.k;
    for (const wrapped of sheet.wrap(model.closing.text, leftW - 14 * sheet.k, 'regular', sheet.size(8.3))) {
      sheet.text(wrapped, sheet.M + 14 * sheet.k, y, { face: 'regular', size: sheet.size(8.3), color: BODY });
      y += 11.6 * sheet.k;
    }
    if (model.closing.meta) {
      y += 3 * sheet.k;
      for (const wrapped of sheet.wrap(model.closing.meta, leftW - 14 * sheet.k, 'regular', sheet.size(6.9))) {
        sheet.text(wrapped, sheet.M + 14 * sheet.k, y, { face: 'regular', size: sheet.size(6.9), color: FAINT });
        y += 9 * sheet.k;
      }
    }
  }

  if (model.summary) {
    const x = sheet.right - summaryW;
    let y = top;
    for (const row of model.summary.rows) {
      const size = sheet.size(row.emphasis ? 9.8 : 8.1);
      const labelFace: Face = row.emphasis ? 'medium' : 'regular';
      const valueFace: Face = row.emphasis ? 'semibold' : 'medium';
      // the pair shares one line only when both columns fit; a long value drops
      // to its own line rather than printing over the label
      sheet.face(labelFace, size, MUTED);
      const labelW = sheet.measure(row.label);
      sheet.face(valueFace, size, MUTED);
      const valueW = sheet.measure(row.value);
      const fits = labelW + valueW + 10 * sheet.k <= summaryW;
      sheet.text(row.label, x, y, {
        face: labelFace,
        size,
        color: row.muted ? MUTED : row.emphasis ? INK : BODY,
      });
      sheet.text(row.value, sheet.right, fits ? y : y + size * 1.45, {
        face: valueFace,
        size,
        color: row.emphasis ? INK : row.muted ? MUTED : BODY,
        align: 'right',
      });
      if (row.emphasis) {
        y += 5 * sheet.k;
        sheet.rule(y, { from: x, to: sheet.right, color: RULE });
        y += 10 * sheet.k;
      } else {
        y += (fits ? 13.4 : 13.4 + size * 1.45) * sheet.k;
      }
    }
    if (model.summary.badge) {
      y += 6 * sheet.k;
      const h = 40 * sheet.k;
      sheet.pdf.setFillColor(BRAND_TINT[0], BRAND_TINT[1], BRAND_TINT[2]);
      sheet.pdf.setDrawColor(BRAND_LINE[0], BRAND_LINE[1], BRAND_LINE[2]);
      sheet.pdf.setLineWidth(0.6);
      sheet.pdf.roundedRect(x, y, summaryW, h, 3, 3, 'FD');
      sheet.text(model.summary.badge.label.toUpperCase(), x + 9 * sheet.k, y + 12 * sheet.k, {
        face: 'medium',
        size: sheet.size(5.9),
        color: BRAND_DEEP,
        charSpace: 1.3,
      });
      sheet.text(model.summary.badge.value, x + 9 * sheet.k, y + 22.5 * sheet.k, {
        face: 'semibold',
        size: sheet.size(8.2),
        color: INK,
      });
      if (model.summary.badge.method) {
        sheet.text(model.summary.badge.method, x + 9 * sheet.k, y + 32 * sheet.k, {
          face: 'regular',
          size: sheet.size(6.9),
          color: BRAND_DEEP,
        });
      }
      y += h;
    }
    sheet.y = Math.max(sheet.y, y);
  }
}

function drawAppendix(sheet: Sheet, model: DocumentModel, brand: Brand): void {
  sheet.nextPage(model, brand);
  const top = sheet.y - 8 * sheet.k;

  sheet.text(model.appendix.eyebrow.toUpperCase(), sheet.M, top, {
    face: 'medium',
    size: sheet.size(6.2),
    color: BRAND,
    charSpace: 1.6,
  });
  let y = top + 22 * sheet.k;
  const lightSize = sheet.size(17.4);
  sheet.face('light', lightSize, INK);
  const lightW = sheet.measure(model.appendix.titleLight);
  sheet.text(model.appendix.titleLight, sheet.M, y, { face: 'light', size: lightSize, color: INK });
  sheet.text(model.appendix.titleStrong, sheet.M + lightW, y, { face: 'semibold', size: lightSize, color: INK });
  y += 15 * sheet.k;
  sheet.text(model.appendix.subtitle, sheet.M, y, { face: 'regular', size: sheet.size(8.6), color: BODY });
  y += 14 * sheet.k;

  // facts strip: reference / customer / date
  const facts = model.meta.slice(0, 3).map((row) => `${row.label}: ${row.value}`).join('   ·   ');
  for (const wrapped of sheet.wrap(facts, sheet.contentWidth, 'regular', sheet.size(7))) {
    sheet.text(wrapped, sheet.M, y, { face: 'regular', size: sheet.size(7), color: FAINT });
    y += 9.4 * sheet.k;
  }
  y += 6 * sheet.k;
  sheet.rule(y, { color: INK, width: 1.1 });
  sheet.y = y + 16 * sheet.k;

  // Two columns, balanced by measured height rather than by luck. Each section
  // is measured with the same wrap the renderer uses, so the split is decided
  // from the actual text — a page whose left column stops a third of the way
  // down reads as a mistake even when every line is correct.
  const gap = 24 * sheet.k;
  const colW = (sheet.contentWidth - gap) / 2;
  const colTop = sheet.y;
  const columnHeight = sheet.bottom - colTop;

  const headingSize = sheet.size(6.9);
  const bodySize = sheet.size(7.5);
  const bodyLh = 10.6 * sheet.k;
  const headingH = headingSize + 9 * sheet.k;
  const bulletIndent = 6.4 * sheet.k;

  const linesOf = (value: string, width: number, face: Face, size: number) =>
    sheet.wrap(value, width, face, size).length;

  const measure = (section: (typeof model.appendix.sections)[number]): number => {
    let height = headingH;
    if (section.lead) height += linesOf(section.lead, colW, 'regular', bodySize) * bodyLh + 2 * sheet.k;
    for (const paragraph of section.paragraphs ?? []) {
      height += linesOf(paragraph, colW, 'regular', bodySize) * bodyLh + 2.4 * sheet.k;
    }
    for (const bullet of section.bullets ?? []) {
      height += linesOf(bullet, colW - bulletIndent, 'regular', bodySize) * bodyLh;
    }
    for (const numbered of section.numbered ?? []) {
      height += linesOf(numbered, colW - bulletIndent - 10 * sheet.k, 'regular', bodySize) * bodyLh + 0.6 * sheet.k;
    }
    if (section.note) {
      height += 1.6 * sheet.k + linesOf(section.note, colW, 'light', sheet.size(6.9)) * 9.4 * sheet.k;
    }
    return height + 7 * sheet.k;
  };

  const heights = model.appendix.sections.map(measure);
  const totalHeight = heights.reduce((sum, value) => sum + value, 0);

  let split = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  let running = 0;
  for (let index = 1; index <= heights.length; index += 1) {
    running += heights[index - 1];
    const rest = totalHeight - running;
    if (running > columnHeight || rest > columnHeight) continue;
    const score = Math.abs(running - rest);
    if (score < bestScore) {
      bestScore = score;
      split = index;
    }
  }

  let column = 0;
  let colX = sheet.M;
  let cursor = colTop;
  let sectionsDrawn = 0;

  const startColumn = (which: number) => {
    column = which;
    colX = which === 0 ? sheet.M : sheet.M + colW + gap;
    cursor = colTop;
  };

  const nextColumn = () => {
    if (column === 0) {
      startColumn(1);
      return;
    }
    sheet.nextPage(model, brand);
    startColumn(0);
  };

  const ensure = (needed: number) => {
    if (cursor + needed > sheet.bottom) nextColumn();
  };

  const writeBlock = (value: string, face: Face, size: number, color: RGB, lh: number, indent = 0, marker?: string) => {
    const lines = sheet.wrap(value, colW - indent - (marker ? 10 * sheet.k : 0), face, size);
    lines.forEach((line, index) => {
      ensure(lh);
      if (marker && index === 0) {
        sheet.text(marker, colX + indent, cursor, { face: 'medium', size: sheet.size(6.4), color: BRAND });
      }
      sheet.text(line, colX + indent + (marker ? 10 * sheet.k : 0), cursor, { face, size, color });
      cursor += lh;
    });
  };

  for (const section of model.appendix.sections) {
    if (split > 0 && sectionsDrawn === split && column === 0) nextColumn();
    sectionsDrawn += 1;

    ensure(headingH + bodyLh * 2);
    sheet.text(section.n, colX, cursor, { face: 'semibold', size: sheet.size(6.6), color: BRAND });
    sheet.text(section.title.toUpperCase(), colX + 13 * sheet.k, cursor, {
      face: 'semibold',
      size: headingSize,
      color: BRAND_DEEP,
      charSpace: 0.9,
    });
    cursor += headingH;

    if (section.lead) {
      writeBlock(section.lead, 'regular', bodySize, BODY, bodyLh);
      cursor += 2 * sheet.k;
    }
    for (const paragraph of section.paragraphs ?? []) {
      writeBlock(paragraph, 'regular', bodySize, BODY, bodyLh);
      cursor += 2.4 * sheet.k;
    }
    for (const bullet of section.bullets ?? []) {
      ensure(bodyLh);
      sheet.pdf.setFillColor(BRAND[0], BRAND[1], BRAND[2]);
      sheet.pdf.circle(colX + 1.6 * sheet.k, cursor - 2.4 * sheet.k, 1.25 * sheet.k, 'F');
      writeBlock(bullet, 'regular', bodySize, BODY, bodyLh, bulletIndent);
    }
    let index = 0;
    for (const numbered of section.numbered ?? []) {
      index += 1;
      writeBlock(numbered, 'regular', bodySize, BODY, bodyLh, bulletIndent, ('0' + String(index)).slice(-2));
      cursor += 0.6 * sheet.k;
    }
    if (section.note) {
      cursor += 1.6 * sheet.k;
      writeBlock(section.note, 'light', sheet.size(6.9), MUTED, 9.4 * sheet.k);
    }
    cursor += 7 * sheet.k;
  }

  // A hairline in the gutter makes the two columns read as a designed grid.
  sheet.pdf.setDrawColor(RULE_SOFT[0], RULE_SOFT[1], RULE_SOFT[2]);
  sheet.pdf.setLineWidth(0.6);
  sheet.pdf.line(sheet.M + colW + gap / 2, colTop - 4 * sheet.k, sheet.M + colW + gap / 2, sheet.bottom - 6 * sheet.k);
  sheet.y = cursor;
}

export function renderDocument(model: DocumentModel, options: RenderOptions & { fonts: FontBundle }): jsPDF {
  const brand: Brand = { ...BRAND_TEXT, mark: options.markDataUrl };
  const sheet = new Sheet(options.size, options.fonts);
  sheet.pdf.setFillColor(PAPER[0], PAPER[1], PAPER[2]);
  sheet.pdf.rect(0, 0, sheet.W, sheet.H, 'F');

  drawHeader(sheet, model, brand);
  drawParties(sheet, model);
  drawIntro(sheet, model);
  if (model.table) drawTable(sheet, model, brand);
  drawClosing(sheet, model, brand);
  drawAppendix(sheet, model, brand);
  sheet.finishFooters(model, brand, new Date().toISOString());
  return sheet.pdf;
}