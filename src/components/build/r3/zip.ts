/**
 * Client-side deterministic ZIP store for VISUAL_R3 §2.4.
 *
 * The repository already owns a ZIP tool: `bundleBuffers()` in
 * `src/lib/build/generated-project-executor.ts` (server-side, store method,
 * CRC32, no third-party pack command). This is the same algorithm ported to
 * Uint8Array for the browser so the Studio can export the *session's* real
 * files without a round trip. No dependency was added.
 *
 * If compression is ever required, `fflate` (~8 kB, tree-shakeable, no
 * native deps) is the justified small library; it is NOT added here because
 * the existing tool is store-only and this export must match it byte-for-byte
 * in structure.
 */
const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let value = 0xffffffff;
  for (const byte of bytes) value = TABLE[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

export type ZipEntry = { path: string; bytes: Uint8Array };

export function makeZip(entries: ZipEntry[]): Uint8Array {
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  const enc = new TextEncoder();
  let offset = 0;
  for (const entry of entries) {
    const name = enc.encode(entry.path);
    const crc = crc32(entry.bytes);
    const header = new Uint8Array(30 + name.length);
    const h = new DataView(header.buffer);
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x0800, true); // UTF-8 flag
    h.setUint16(8, 0, true);      // store
    h.setUint16(10, 0, true);     // last-mod time
    h.setUint16(12, 0x21, true);  // last-mod date: 1980-01-01, fixed so archives are reproducible
    h.setUint32(14, crc, true);
    h.setUint32(18, entry.bytes.byteLength, true);
    h.setUint32(22, entry.bytes.byteLength, true);
    h.setUint16(26, name.length, true);
    header.set(name, 30);
    local.push(header, entry.bytes);

    const directory = new Uint8Array(46 + name.length);
    const d = new DataView(directory.buffer);
    d.setUint32(0, 0x02014b50, true);
    d.setUint16(4, 20, true);
    d.setUint16(6, 20, true);
    d.setUint16(8, 0x0800, true);
    d.setUint16(10, 0, true);
    d.setUint16(14, 0x21, true); // external attributes
    d.setUint32(16, crc, true);
    d.setUint32(20, entry.bytes.byteLength, true);
    d.setUint32(24, entry.bytes.byteLength, true);
    d.setUint16(28, name.length, true);
    d.setUint32(42, offset, true);
    directory.set(name, 46);
    central.push(directory);
    offset += header.byteLength + entry.bytes.byteLength;
  }
  const centralBytes = central.reduce((sum, e) => sum + e.byteLength, 0);
  const end = new Uint8Array(22);
  const e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, entries.length, true);
  e.setUint16(10, entries.length, true);
  e.setUint32(12, centralBytes, true);
  e.setUint32(16, offset, true);
  const parts = [...local, ...central, end];
  const size = parts.reduce((sum, p) => sum + p.byteLength, 0);
  const out = new Uint8Array(size);
  let cursor = 0;
  for (const part of parts) { out.set(part, cursor); cursor += part.byteLength; }
  return out;
}

export function downloadZip(filename: string, bytes: Uint8Array) {
  const blob = new Blob([bytes as BlobPart], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
