# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: generation-lifecycle.spec.ts >> fixture-backed cancel and revision contracts against the owned production server
- Location: e2e/generation-lifecycle.spec.ts:16:1

# Error details

```
Error: Command failed: /opt/hostedtoolcache/node/24.24.0/x64/bin/node --disable-warning=ExperimentalWarning tests/generation-preview.browser.mjs
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /KNOuX Assistant/ })
    - locator resolved to <button type="button" aria-expanded="false" class="DXsGuq_assistantLaunch">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="kx-host"></div> from <div id="knoux-intro" aria-hidden="true">…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="kx-host"></div> from <div id="knoux-intro" aria-hidden="true">…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    47 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="kx-host"></div> from <div id="knoux-intro" aria-hidden="true">…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable

    at openAssistant (/home/runner/work/knoux-store/knoux-store/tests/generation-preview.browser.mjs:26:18)
    at async file:///home/runner/work/knoux-store/knoux-store/tests/generation-preview.browser.mjs:60:23 {
  log: [
    "  - waiting for getByRole('button', { name: /KNOuX Assistant/ })",
    '    - locator resolved to <button type="button" aria-expanded="false" class="DXsGuq_assistantLaunch">…</button>',
    '  - attempting click action',
    '    2 × waiting for element to be visible, enabled and stable',
    '      - element is visible, enabled and stable',
    '      - scrolling into view if needed',
    '      - done scrolling',
    '      - <div class="kx-host"></div> from <div id="knoux-intro" aria-hidden="true">…</div> subtree intercepts pointer events',
    '    - retrying click action',
    '    - waiting 20ms',
    '    2 × waiting for element to be visible, enabled and stable',
    '      - element is visible, enabled and stable',
    '      - scrolling into view if needed',
    '      - done scrolling',
    '      - <div class="kx-host"></div> from <div id="knoux-intro" aria-hidden="true">…</div> subtree intercepts pointer events',
    '    - retrying click action',
    '      - waiting 100ms',
    '    47 × waiting for element to be visible, enabled and stable',
    '       - element is visible, enabled and stable',
    '       - scrolling into view if needed',
    '       - done scrolling',
    '       - <div class="kx-host"></div> from <div id="knoux-intro" aria-hidden="true">…</div> subtree intercepts pointer events',
    '     - retrying click action',
    '       - waiting 500ms',
    '    - waiting for element to be visible, enabled and stable'
  ],
  name: 'TimeoutError'
}

Node.js v24.24.0

```