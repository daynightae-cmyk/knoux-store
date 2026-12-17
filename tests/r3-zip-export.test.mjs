import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { makeZip } from '../src/components/build/r3/zip.ts';
import { bundleBuffers } from '../src/lib/build/generated-project-executor.ts';

/**
 * VISUAL_R3 §2.4 receipt.
 *
 * The Studio's Export ZIP must ship the session's *real* files, so the writer
 * itself has to be provable. This test pins three facts:
 *
 *   1. `makeZip` (browser port) and `bundleBuffers` (the repository's existing
 *      server-side ZIP tool) produce byte-identical archives for the same input,
 *      so the export cannot drift from the tool the project already trusts.
 *   2. An independent extractor (the platform's own .NET ZIP reader,
 *      `[System.IO.Compression.ZipFile]::ExtractToDirectory`, driven through
 *      Windows PowerShell) can read the archive and byte-for-byte reproduce
 *      every source file.
 *
 *      Why not `Expand-Archive`: on this host Microsoft.PowerShell.Archive in
 *      Windows PowerShell 5.1 resolves no `ExtractToDirectory` overload with
 *      three arguments when launched as a non-interactive child process, and
 *      then "succeeds" (exit 0) while extracting nothing — reproduced against
 *      a PS-native `Compress-Archive` zip as well, so the module, not this
 *      archive, is at fault (VISUAL_R4 gate, 2026-12-17). The .NET ZipFile
 *      reader in the same child process lists and extracts every entry.
 *   3. The archive carries a real CRC32 per entry and a real end-of-central
 *      directory, i.e. it is a ZIP, not a renamed blob.
 */

const REPO = path.resolve(import.meta.dirname, '..');
const SOURCES = [
  'package.json',
  'AGENTS.md',
  'src/components/build/r3/zip.ts',
  'src/components/build/r3/NeonTubeRail.tsx',
  'qa/visual-parity/audit-r3.mjs',
];

function crc32(bytes) {
  let value = 0xffffffff;
  for (const byte of bytes) {
    value ^= byte;
    for (let k = 0; k < 8; k += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return (value ^ 0xffffffff) >>> 0;
}

for (const source of SOURCES) {
  const absolute = path.join(REPO, source);
  await fs.access(absolute); // a missing source is a broken receipt, not a skip
}

const entries = await Promise.all(SOURCES.map(async (source) => ({
  path: source,
  bytes: new Uint8Array(await fs.readFile(path.join(REPO, source))),
})));

const archive = makeZip(entries);

test('§2.4 the browser exporter is byte-identical to the repository ZIP tool', () => {
  const server = bundleBuffers(entries);
  assert.equal(archive.byteLength, server.byteLength, 'archive length must match bundleBuffers');
  assert.equal(
    createHash('sha256').update(archive).digest('hex'),
    createHash('sha256').update(server).digest('hex'),
    'makeZip must reproduce bundleBuffers byte for byte',
  );
});

test('§2.4 the archive is a real ZIP with one local header and one CRC per file', () => {
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50, 'local file header signature');
  assert.equal(view.getUint32(archive.byteLength - 22, true), 0x06054b50, 'end of central directory signature');
  assert.equal(view.getUint16(archive.byteLength - 22 + 10, true), entries.length, 'recorded entry count');

  // Walk the local headers and check each CRC against an independent CRC32.
  let cursor = 0;
  let seen = 0;
  while (view.getUint32(cursor, true) === 0x04034b50) {
    const method = view.getUint16(cursor + 8, true);
    const crc = view.getUint32(cursor + 14, true);
    const size = view.getUint32(cursor + 18, true);
    const nameLength = view.getUint16(cursor + 26, true);
    const name = new TextDecoder().decode(archive.subarray(cursor + 30, cursor + 30 + nameLength));
    const body = archive.subarray(cursor + 30 + nameLength, cursor + 30 + nameLength + size);
    assert.equal(method, 0, `${name} must be stored, not deflated (matching bundleBuffers)`);
    assert.equal(crc, crc32(body), `${name} CRC32 must match its bytes`);
    assert.equal(size, entries[seen].bytes.byteLength, `${name} declared size`);
    assert.equal(name, entries[seen].path, `${name} recorded path`);
    seen += 1;
    cursor += 30 + nameLength + size;
  }
  assert.equal(seen, entries.length, 'every entry has a local header');
});

test('§2.4 an independent extractor reproduces every file byte-for-byte', async (t) => {
  const root = await fs.mkdtemp(path.join(tmpdir(), 'knoux-r3-zip-'));
  t.after(async () => { await fs.rm(root, { recursive: true, force: true }); });
  const zipPath = path.join(root, 'bundle.zip');
  await fs.writeFile(zipPath, archive);

  const target = path.join(root, 'out');
  // The extractor is Windows PowerShell's .NET bridge. Off Windows (CI runs
  // on Linux) the check is Unverified, never a fabricated pass. On Windows a
  // missing powershell binary is likewise Unverified (ENOENT), but any real
  // extraction failure must fail the test: swallowing extractor errors here
  // would hide genuine archive corruption.
  if (process.platform !== 'win32') {
    t.diagnostic('Non-Windows host; extraction check Unverified here.');
    return;
  }
  try {
    execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command',
      `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${zipPath}', '${target}')`],
    { stdio: 'pipe' });
  } catch (error) {
    if (error.code === 'ENOENT') {
      t.diagnostic('powershell not available on this host; extraction check Unverified here.');
      return;
    }
    throw error;
  }

  for (const source of SOURCES) {
    const original = await fs.readFile(path.join(REPO, source));
    const extracted = await fs.readFile(path.join(target, ...source.split('/')));
    assert.equal(
      createHash('sha256').update(extracted).digest('hex'),
      createHash('sha256').update(original).digest('hex'),
      `${source} must round-trip unchanged`,
    );
  }
});

test('§2.4 an empty file list yields a valid empty archive, never a broken download', () => {
  const empty = makeZip([]);
  const view = new DataView(empty.buffer, empty.byteOffset, empty.byteLength);
  assert.equal(empty.byteLength, 22);
  assert.equal(view.getUint32(0, true), 0x06054b50);
  assert.equal(view.getUint16(10, true), 0);
});