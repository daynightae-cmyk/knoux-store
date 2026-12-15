import type { jsPDF } from 'jspdf';

/**
 * Document fonts.
 *
 * The storefront's own type is system sans, which is right for a screen and
 * wrong for paper: the same page printed by two machines must be the same
 * document. These four Inter subsets are the paper face, subset to Latin so a
 * four-weight family costs 134 KB instead of 1.3 MB, and fetched once per tab
 * no matter how many documents are issued afterwards.
 */

export type FontBundle = Record<'KnoxLight' | 'Knox' | 'KnoxMedium' | 'KnoxSemi', string>;

const SOURCES: readonly [keyof FontBundle, string][] = [
  ['KnoxLight', '/fonts/knoux-doc-light.ttf'],
  ['Knox', '/fonts/knoux-doc-regular.ttf'],
  ['KnoxMedium', '/fonts/knoux-doc-medium.ttf'],
  ['KnoxSemi', '/fonts/knoux-doc-semibold.ttf'],
];

let fontsPromise: Promise<FontBundle> | null = null;
let markPromise: Promise<string> | null = null;

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(index, index + chunk)) as unknown as number[]);
  }
  return btoa(binary);
}

export function loadDocumentFonts(): Promise<FontBundle> {
  if (!fontsPromise) {
    fontsPromise = Promise.all(
      SOURCES.map(async ([key, url]) => {
        const response = await fetch(url, { credentials: 'same-origin' });
        if (!response.ok) throw new Error(`font ${url} → ${response.status}`);
        return [key, toBase64(await response.arrayBuffer())] as const;
      }),
    )
      .then((entries) => Object.fromEntries(entries) as FontBundle)
      .catch((error) => {
        fontsPromise = null;
        throw error;
      });
  }
  return fontsPromise;
}

/** The canonical KNOuX mark, rasterised once from `knoux-mark-canonical.svg`. */
export function loadBrandMark(): Promise<string> {
  if (!markPromise) {
    markPromise = fetch('/pdf/knoux-mark.png', { credentials: 'same-origin' })
      .then((response) => {
        if (!response.ok) throw new Error(`mark → ${response.status}`);
        return response.blob();
      })
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          }),
      )
      .catch((error) => {
        markPromise = null;
        throw error;
      });
  }
  return markPromise;
}

export function registerDocumentFonts(pdf: jsPDF, fonts: FontBundle): void {
  for (const [family, base64] of Object.entries(fonts)) {
    const file = `${family}.ttf`;
    pdf.addFileToVFS(file, base64);
    pdf.addFont(file, family, 'normal');
  }
}