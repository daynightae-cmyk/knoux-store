/** Source-level regression checks for the safe offline KNOuX repair handoff.
 * Does NOT claim live bridge pairing, Supabase credentials, or browser UI passed.
 *
 * These assertions describe the merged tree after the growth-branch integration:
 * the dev surface kept the newer app implementation (English chrome, main's
 * bridge/PtyPreloadBuffer mechanics), so the checks below pin the properties
 * that actually matter - write-only secrets, measured bridge state, bounded PTY
 * preload - rather than the superseded branch-side file shapes.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('provider secrets stay write-only and the vault gates persistence, not entry', () => {
  // The Providers milestone migrated ProviderCenter into ProviderStage (vault
  // gating) + ProviderProfileView (credential entry). Every original intent is
  // pinned against the successor files.
  const stage = source('src/components/build/providers/ProviderStage.tsx');
  assert.match(stage, /snapshot\?\.persistence === 'AVAILABLE'/);
  assert.match(stage, /writable && Boolean\(snapshot\?\.secretStore\.writable\)/);

  const center = source('src/components/build/providers/ProviderProfileView.tsx');
  // Masked by default, revealable, and never autocompleted from a saved value.
  assert.match(center, /type=\{showSecret \? 'text' : 'password'\}/);
  assert.match(center, /autoComplete="new-password"/);
  assert.match(center, /aria-pressed=\{showSecret\}/);
  assert.match(center, /setShowSecret\(value => !value\)/);

  // A token is always rendered LTR, even on an RTL page.
  assert.match(center, /id="provider-secret-key"[\s\S]{0,220}?dir="ltr"/);

  // The field is gated only by an in-flight request, never by vault state:
  // a disabled input was the reported "locked field" and blocked paste.
  assert.match(center, /id="provider-secret-key"[\s\S]{0,500}?disabled=\{api\.busy\}/);
  assert.doesNotMatch(center, /id="provider-secret-key"[\s\S]{0,500}?disabled=\{!api\.vaultWritable\}/);

  // Paste, show/hide and clear all exist; direct typing is the input itself.
  assert.match(center, /Paste from clipboard/);
  assert.match(center, /onClick=\{\(\) => setSecret\(''\)\}>Clear/);

  // Persistence is refused explicitly, and the entered value is retained.
  assert.match(center, /if \(!api\.vaultWritable\) \{/);
  assert.match(center, /the key was not saved/i);

  // A raw secret is never written to browser storage, and the read path never
  // decrypts: the server snapshot carries metadata only.
  assert.doesNotMatch(center, /localStorage|sessionStorage/);
  assert.doesNotMatch(stage, /localStorage|sessionStorage/);
  assert.match(source('src/app/api/build/provider-os/route.ts'), /Secrets are write-only/);
  assert.doesNotMatch(source('src/lib/ai/provider-os/repository.ts'), /\.decrypt\(/);
});

test('terminal and PowerShell require real bridge status and give actionable login/pairing guidance', () => {
  for (const file of ['TerminalPage', 'PowerShellPage']) {
    const text = source(`src/components/build/dev/${file}.tsx`);
    assert.match(text, /fetch\('\/api\/build\/bridge\/status'/);
    assert.match(text, /response\.status === 401/);
    assert.match(text, /\/build\/settings/);
    assert.match(text, /setCwd\(''\)/);
    assert.doesNotMatch(text, /setCwd\(body\.handshake\.root\)/);
  }
});

test('PowerShell buffers only actual PTY output until xterm mounts, bounded', () => {
  const page = source('src/components/build/dev/PowerShellPage.tsx');
  const preload = source('src/lib/build/pty-preload.ts');
  assert.match(page, /onOutput: \(data\) => \{/);
  assert.match(page, /preloadRef\.current\.push\(data\)/);
  assert.match(page, /preloadRef\.current\.drain\(\)/);
  assert.match(page, /preloadRef\.current\.reset\(\)/);
  assert.match(preload, /DEFAULT_PRELOAD_LIMIT_BYTES = 128 \* 1024/);
  assert.doesNotMatch(page, /child_process|node-pty|powershell:run/);
});

test('Settings bridge check reports measured state instead of claiming shell availability', () => {
  const page = source('src/components/build/dev/SettingsPage.tsx');
  assert.match(page, /fetch\('\/api\/build\/bridge\/status'/);
  assert.match(page, /body\.reachable && body\.handshake/);
  assert.match(page, /response\.status === 401/);
  assert.match(page, /CHECK BRIDGE CONNECTION/);
});
