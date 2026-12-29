import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { openProviderCatalog, providerFixture } from './fixtures/provider-os';
import { operatorSession } from './fixtures/operator';
const widths = [[1904, 880], [1600, 1000], [1440, 900], [1366, 768], [1280, 800], [1024, 1366], [820, 1180], [768, 1024], [430, 932], [390, 844], [375, 812], [360, 800]] as const;
const rails = 'div[data-side] button';
test.beforeEach(async ({ page }) => {
    // The refusal-state assertions in this file are measured against the real
    // 401 the server answers to an anonymous caller: the operator session only
    // lets the page issue the request so that measured refusal is what renders,
    // exactly as it did before the P5 guest shortcut.
    await operatorSession(page);
    await page.addInitScript(() => sessionStorage.setItem('knoux-dev-entry-intent', 'Provider operating system'));
});
test('Provider OS HTTP boundary refuses anonymous and cross-site credential access without echoes', async ({ request }) => {
    const response = await request.get('/api/build/provider-os');
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.persistence).toBe('AUTH_REQUIRED');
    expect(body.profiles).toEqual([]);
    expect(body.credentials).toEqual([]);
    expect(body.definitions.length).toBeGreaterThan(10);
    const value = 'TEST_ONLY_SENTINEL_WRITE_ONLY';
    for (const options of [{ data: { action: 'CREDENTIAL_CREATE', secret: value } }, { headers: { origin: 'https://evil.example' }, data: { action: 'CREDENTIAL_CREATE', secret: value } }]) {
        const result = await request.post('/api/build/provider-os', options);
        expect([401, 403]).toContain(result.status());
        expect(await result.text()).not.toContain(value);
    }
});
test('one key action connects the provider, activates its profile and reveals the discovered catalog', async ({ page }) => {
    const fixture = await providerFixture(page);
    await page.goto('/build/providers');
    const catalog = await openProviderCatalog(page);
    await catalog.getByRole('button', { name: /^Open OpenAI/ }).click();
    await expect(page.locator('[data-provider-view="profile"]')).toBeVisible();
    const tabs = page.getByRole('navigation', { name: 'OpenAI profile sections' });
    await tabs.getByRole('button', { name: 'Credentials', exact: true }).click();
    const value = 'TEST_ONLY_SENTINEL_WRITE_ONLY';
    await page.getByLabel('Secret key').fill(value);
    await page.getByRole('button', { name: 'SAVE KEY & CONNECT', exact: true }).click();
    // The command result is the stage's own status line, and a successful save
    // moves the profile to the models it just discovered.
    await expect(page.locator('[data-provider-view] p[role="status"]')).toContainText('Key stored in the server vault');
    await expect(page.getByRole('region', { name: 'Models', exact: true })).toContainText('Text · CONTRACT FIXTURE');
    const request = fixture.requests.at(-1) as { action?: string; secret?: string; providerId?: string };
    expect(request.action).toBe('CONNECT_PROVIDER');
    expect(request.providerId).toBe('openai');
    expect(request.secret).toBe(value);
    expect(await page.locator('body').innerText()).not.toContain(value);
    // The activated profile reports the canonical connection label, and the
    // stage projects that same fact onto the provider rail.
    await tabs.getByRole('button', { name: 'Overview', exact: true }).click();
    await expect(page.locator('[data-provider-connection]')).toHaveText('VERIFIED');
    await page.getByRole('button', { name: 'Back to stage', exact: true }).click();
    await expect(page.getByRole('button', { name: /^Select OpenAI/ })).toHaveAttribute('data-status', 'connected');
});
test('catalog tiers, provider switching, disabling and write-only credential rotation have truthful UI contracts', async ({ page }) => {
    const fixture = await providerFixture(page);
    await page.goto('/build/providers');
    // Provider switching: the rail selects the provider the router describes.
    const groq = page.getByRole('button', { name: /^Select Groq/ });
    await groq.click();
    await expect(groq).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('navigation', { name: 'Groq router sections' })).toBeVisible();
    await page.getByRole('button', { name: 'Configure', exact: true }).click();
    await expect(page.locator('[data-provider-view="profile"]')).toBeVisible();
    const tabs = page.getByRole('navigation', { name: 'Groq profile sections' });
    await tabs.getByRole('button', { name: 'Models', exact: true }).click();
    const models = page.getByRole('region', { name: 'Models', exact: true });
    const row = (name: string) => models.locator('li').filter({ hasText: name });
    await expect(row('Text · CONTRACT FIXTURE')).toBeVisible();
    await expect(row('Embedding · CONTRACT FIXTURE')).toBeVisible();
    await expect(row('Free · CONTRACT FIXTURE')).toBeVisible();
    // Every discovered model is listed; the tier chip is a measured fact, so a
    // model that cannot build is CATALOG, a zero-priced one is FREE and a text
    // model is ELIGIBLE. Nothing is filtered away and nothing is invented.
    await expect(row('Embedding · CONTRACT FIXTURE').locator('[data-tone="catalog"]')).toHaveText('CATALOG');
    await expect(row('Free · CONTRACT FIXTURE').locator('[data-tone="free"]')).toHaveText('FREE');
    await expect(row('Text · CONTRACT FIXTURE').locator('[data-tone="eligible"]')).toHaveText('ELIGIBLE');
    await tabs.getByRole('button', { name: 'Routing', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Routing', exact: true })).toContainText('Eligible for canonical Router V2');
    await page.getByRole('button', { name: 'Disable', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Enable', exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Routing', exact: true })).toContainText('PROVIDER_DISABLED');
    await page.getByRole('button', { name: 'Enable', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Disable', exact: true })).toBeVisible();
    await tabs.getByRole('button', { name: 'Credentials', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Delete Shared · CONTRACT FIXTURE' })).toBeDisabled();
    await page.getByRole('button', { name: 'Rotate Shared · CONTRACT FIXTURE' }).click();
    const value = 'TEST_ONLY_SENTINEL_WRITE_ONLY';
    await page.getByLabel('Secret key').fill(value);
    await page.getByRole('button', { name: 'Save replacement', exact: true }).click();
    // A successful rotation cannot leave the secret on the page: the field is
    // unmounted with the credentials form and the models it invalidated are gone.
    await expect(page.getByLabel('Secret key')).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Models', exact: true })).toContainText('No model has been discovered');
    expect(fixture.requests.at(-1)?.action).toBe('CREDENTIAL_ROTATE');
    expect(fixture.requests.at(-1)?.secret).toBe(value);
    expect(await page.locator('body').innerText()).not.toContain(value);
    const storage = await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }));
    expect(storage).not.toContain(value);
    await tabs.getByRole('button', { name: 'Overview', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Overview', exact: true })).toContainText('UNTESTED');
    await expect(page.locator('[data-provider-connection]')).toHaveText('NOT_CONFIGURED');
});
test('credential entry takes focus and billing acknowledgement stays separate from connection testing', async ({ page }) => {
    await providerFixture(page);
    await page.goto('/build/providers');
    const catalog = await openProviderCatalog(page);
    await catalog.getByRole('button', { name: /^Open Groq/ }).click();
    await page.getByRole('button', { name: 'Configure', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Credentials', exact: true })).toBeVisible();
    await expect(page.getByLabel('Secret key', { exact: true })).toBeFocused();
    await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Diagnostics', exact: true }).click();
    const live = page.getByRole('button', { name: 'RUN LIVE GENERATION TEST' });
    await expect(live).toBeDisabled();
    await page.getByLabel(/I acknowledge/).check();
    await expect(live).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Test connection', exact: true })).toBeEnabled();
});
test('catalog states, adapter-less providers and accessibility stay truthful', async ({ page }) => {
    await providerFixture(page);
    await page.goto('/build/providers');
    const catalog = await openProviderCatalog(page);
    await expect(catalog.getByRole('button')).toHaveCount(33);
    // The shared R3 header also carries an icon button labelled "Search"; the
    // catalog's own filter controls live inside the page content region.
    for (const filter of ['Search', 'Category', 'Provider type', 'Hosting', 'Setup state', 'Integration state', 'Model discovery'])
        await expect(page.locator('#main-content').getByLabel(filter)).toBeVisible();
    // A curated name is never presented as a working connection: an entry with
    // no runtime adapter states that and offers no credential form at all.
    const unregistered = page.locator('nav[aria-label="Provider catalog"] button:not([data-state="REGISTERED"]):not([data-state="DISABLED"])');
    expect(await unregistered.count()).toBeGreaterThan(0);
    await unregistered.first().click();
    await expect(page.locator('[data-provider-view="profile"]')).toBeVisible();
    await expect(page.getByText('This provider has no canonical runtime adapter in this deployment')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Connect', exact: true })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'SAVE KEY & CONNECT' })).toHaveCount(0);
    const audit = await new AxeBuilder({ page }).include('#main-content').analyze();
    expect(audit.violations).toEqual([]);
});
for (const width of [1440, 390])
    test(`provider refusal and navigation visual states at ${width}`, async ({ page }, info) => {
        test.skip(info.project.name !== 'desktop', 'Exact viewport is supplied here.');
        // Anonymous refusal, fixture search, four connection states and the
        // model/usage captures: the same envelope as the visual contract test.
        test.setTimeout(120_000);
        await page.setViewportSize({ width, height: 900 });
        const directory = path.resolve('references/provider-os/qa', `states-${width}`);
        await mkdir(directory, { recursive: true });
        const capture = async (name: string) => { expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); await page.screenshot({ path: path.join(directory, `${name}.png`) }); };
        await page.goto('/build/providers');
        // Anonymous: the real API refuses, so the stage states the measured
        // refusal and claims no connection, no model and no write control.
        await expect(page.locator('ul[aria-label="Provider status summary"] li')).toHaveCount(5);
        await expect(page.locator('ul[aria-label="Provider status summary"] li[data-tone="connected"] strong')).toHaveText('0');
        await expect(page.locator(rails)).toHaveCount(10);
        await expect(page.locator('[data-provider-connection]')).toHaveText('NOT_CONFIGURED');
        await expect(page.getByRole('button', { name: 'Test Connection', exact: true })).toBeDisabled();
        await expect(page.getByRole('button', { name: /^Select Model/ })).toBeDisabled();
        await capture('real-anonymous-auth-required');
        const fixture = await providerFixture(page);
        // The real page was served to an anonymous guest, whose server-proven
        // session carries canRead:false. The fixture grants the Playwright
        // operator seam cookie, so reload once: the next request proves the
        // session server-side and the page issues its guarded reads (which the
        // fixture intercepts) instead of staying in the guest-no-fetch state.
        await page.reload();
        await expect(page.locator('[data-provider-view="stage"]')).toBeVisible();
        await page.getByRole('button', { name: 'Refresh Status', exact: true }).click();
        await page.getByRole('navigation', { name: 'OpenAI router sections' }).getByRole('button', { name: 'Configuration', exact: true }).click();
        await expect(page.getByRole('region', { name: 'Configuration', exact: true })).toContainText('CONTRACT FIXTURE');
        await openProviderCatalog(page);
        await page.getByRole('searchbox', { name: 'Search' }).fill('Groq');
        await expect(page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button')).toHaveCount(1);
        await capture('fixture-search');
        await page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button', { name: /^Open Groq/ }).click();
        const tabs = page.getByRole('navigation', { name: 'Groq profile sections' });
        for (const state of ['AUTH_REQUIRED', 'CONFIG_REQUIRED', 'RATE_LIMITED', 'BILLING_REQUIRED']) {
            fixture.data.profiles[0].connection.configuration = state === 'CONFIG_REQUIRED' ? 'CONFIG_REQUIRED' : 'CONFIGURED';
            fixture.data.profiles[0].connection.auth = state === 'AUTH_REQUIRED' ? 'FAILED' : 'AUTHENTICATED';
            fixture.data.profiles[0].connection.runtime = state === 'RATE_LIMITED' ? 'RATE_LIMITED' : state === 'BILLING_REQUIRED' ? 'BLOCKED' : 'UNTESTED';
            fixture.data.profiles[0].connection.lastErrorCategory = state;
            fixture.data.profiles[0].connection.blocker = `${state} — CONTRACT FIXTURE visual state`;
            fixture.data.profiles[0].connection.health = 'BLOCKED';
            await page.getByRole('button', { name: 'Refresh', exact: true }).click();
            const overview = page.getByRole('region', { name: 'Overview', exact: true });
            await expect(overview).toContainText(state);
            await expect(page.locator('[data-provider-connection]')).not.toHaveText('VERIFIED');
            await overview.getByText(`${state} — CONTRACT FIXTURE visual state`, { exact: true }).scrollIntoViewIfNeeded();
            await capture(`fixture-${state.toLowerCase()}`);
        }
        await tabs.getByRole('button', { name: 'Models', exact: true }).click();
        await page.getByRole('region', { name: 'Models', exact: true }).scrollIntoViewIfNeeded();
        await capture('fixture-full-catalog');
        // A zero-priced model is labelled from its measured pricing, so the
        // tier chip is the only filter the new surface needs.
        await expect(page.getByRole('region', { name: 'Models', exact: true }).locator('[data-tone="free"]')).toHaveText('FREE');
        await capture('fixture-free-tier');
        await tabs.getByRole('button', { name: 'Usage', exact: true }).click();
        await page.getByRole('region', { name: 'Usage', exact: true }).scrollIntoViewIfNeeded();
        await capture('fixture-unknown-usage');
        await page.getByRole('button', { name: 'Back to catalog', exact: true }).click();
        await page.getByRole('searchbox', { name: 'Search' }).fill('');
        // The old class chips are the catalog's own faceted filters: hosting
        // selects the local runtimes, and a category nothing implements is
        // reported as an empty catalog instead of a fabricated provider.
        await page.getByLabel('Hosting').selectOption('LOCAL');
        await expect(page.getByRole('navigation', { name: 'Provider catalog' }).getByRole('button')).toHaveCount(2);
        await capture('fixture-local-runtime');
        await page.getByLabel('Hosting').selectOption('ALL');
        await page.getByLabel('Category').selectOption('CODING_AGENT');
        await expect(page.getByRole('navigation', { name: 'Provider catalog' })).toContainText('No catalog entry matches these filters.');
        await capture('fixture-coding-agent-empty');
    });
for (const [width, height] of widths)
    test(`provider visual contract ${width}x${height}`, async ({ page }, info) => {
        test.skip(info.project.name !== 'desktop', 'This test supplies all twelve exact viewports.');
        test.setTimeout(120000);
        await page.setViewportSize({ width, height });
        await providerFixture(page);
        await page.goto('/build/providers');
        const directory = path.resolve('references/provider-os/qa', `${width}x${height}`);
        await mkdir(directory, { recursive: true });
        const shots: string[] = [];
        const capture = async (state: string) => { expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); const file = path.join(directory, `${state}.png`); await page.screenshot({ path: file }); shots.push(path.relative(process.cwd(), file).replaceAll('\\', '/')); };
        await expect(page.locator('[data-hero] h1')).toHaveText('KNOUX Providers');
        await expect(page.locator(rails)).toHaveCount(10);
        await capture('stage');
        if (width <= 650) {
            await openProviderCatalog(page);
            await capture('mobile-catalog');
            await page.getByRole('button', { name: 'Back to stage', exact: true }).click();
            await expect(page.locator('[data-provider-view="stage"]')).toBeVisible();
            await expect(page.getByRole('navigation', { name: 'Provider catalog' })).toHaveCount(0);
            await capture('mobile-stage');
        }
        await page.getByRole('button', { name: /^Select Groq/ }).click();
        const router = page.getByRole('article', { name: 'KNOUX model router' });
        await router.scrollIntoViewIfNeeded();
        await capture('router-overview');
        const routerTabs = page.getByRole('navigation', { name: 'Groq router sections' });
        for (const tab of ['Models', 'Configuration', 'Test', 'Limits']) {
            await routerTabs.getByRole('button', { name: tab, exact: true }).click();
            await page.getByRole('region', { name: tab, exact: true }).scrollIntoViewIfNeeded();
            await capture(`router-${tab.toLowerCase()}`);
        }
        await page.getByRole('button', { name: 'Configure', exact: true }).click();
        await expect(page.locator('[data-provider-view="profile"]')).toBeVisible();
        await capture('profile');
        const profileTabs = page.getByRole('navigation', { name: 'Groq profile sections' });
        for (const tab of ['Overview', 'Models', 'Credentials', 'Routing', 'Usage', 'Diagnostics']) {
            await profileTabs.getByRole('button', { name: tab, exact: true }).click();
            await page.getByRole('region', { name: tab, exact: true }).scrollIntoViewIfNeeded();
            await capture(`profile-${tab.toLowerCase()}`);
        }
        await page.getByRole('button', { name: 'Back to stage', exact: true }).click();
        await expect(page.locator('#main-content canvas')).toHaveCount(0); // Reuses the application-wide star canvas.
        await writeFile(path.join(directory, 'evidence.json'), JSON.stringify({ kind: 'EXPLICIT CONTRACT FIXTURE — UI only, no live provider proof', viewport: { width, height }, screenshots: shots, noHorizontalOverflow: true }, null, 2));
    });

// Restored coverage: the profile wizard, multi-profile management and the
// coding-agent workspace were removed by the first migration and are restored
// here against the rebuilt UI. The intent of every original assertion is kept.
test('connection wizard traps focus and billing acknowledgement is separate from connection testing', async ({ page }) => {
    await providerFixture(page);
    await page.goto('/build/providers');
    const catalog = await openProviderCatalog(page);
    await catalog.getByRole('button', { name: /^Open Groq/ }).click();
    await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Profiles', exact: true }).click();
    const add = page.getByRole('button', { name: 'Add profile +' });
    await add.click();
    const dialog = page.getByRole('dialog', { name: 'Add Groq profile' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel('Profile name')).toBeFocused();
    await dialog.getByLabel('Profile name').fill('Third · CONTRACT FIXTURE');
    await dialog.getByLabel('Stored credential').selectOption('33333333-3333-4333-8333-333333333333');
    await dialog.getByRole('button', { name: 'Create profile', exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await expect(add).toBeFocused();
    await add.click();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(add).toBeFocused();
    await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Diagnostics', exact: true }).click();
    const live = page.getByRole('button', { name: 'RUN LIVE GENERATION TEST' });
    await expect(live).toBeDisabled();
    await page.getByLabel(/I acknowledge/).check();
    await expect(live).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Test connection', exact: true })).toBeEnabled();
});
test('profile switching is atomic and disabling stays truthful', async ({ page }) => {
    await providerFixture(page);
    await page.goto('/build/providers');
    const catalog = await openProviderCatalog(page);
    await catalog.getByRole('button', { name: /^Open Groq/ }).click();
    await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Profiles', exact: true }).click();
    await page.getByRole('button', { name: 'Use Company · CONTRACT FIXTURE', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Use Company · CONTRACT FIXTURE', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'Disable', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Enable', exact: true })).toBeVisible();
    await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Routing', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Routing', exact: true })).toContainText('PROVIDER_DISABLED');
});
test('coding agent permissions, environment names and real inventory binding states remain separate', async ({ page }) => {
    await providerFixture(page);
    await page.goto('/build/providers');
    await openProviderCatalog(page);
    await page.getByRole('button', { name: /^Open Codex · CONTRACT FIXTURE/ }).click();
    const tabs = page.getByRole('navigation', { name: 'Codex · CONTRACT FIXTURE profile sections' });
    await expect(page.getByRole('region', { name: 'Overview', exact: true })).toContainText('EXECUTOR_NOT_CONNECTED');
    await tabs.getByRole('button', { name: 'Permissions', exact: true }).click();
    await page.getByLabel(/^PUSH ·/).selectOption('ALLOW');
    await page.getByRole('button', { name: 'Save permission policy' }).click();
    // R3 adds its own live status nodes (indicator + announcer); the policy
    // result is the status inside the page content that names the ceiling.
    await expect(page.locator('#main-content').getByRole('status').filter({ hasText: 'server-side ceiling' })).toBeVisible();
    for (const tab of ['Environment', 'MCP', 'Plugins', 'Skills']) {
        await tabs.getByRole('button', { name: tab, exact: true }).click();
        await expect(page.getByRole('region', { name: tab, exact: true })).toBeVisible();
    }
    const audit = await new AxeBuilder({ page }).include('#main-content').analyze();
    expect(audit.violations).toEqual([]);
});
test('a missing coding agent CLI reports CLI_NOT_FOUND truthfully', async ({ page }) => {
    const fixture = await providerFixture(page);
    fixture.data.agents[0].detected = false;
    fixture.data.agents[0].state = 'CLI_NOT_FOUND';
    await page.goto('/build/providers');
    await openProviderCatalog(page);
    await page.getByRole('button', { name: /^Open Codex · CONTRACT FIXTURE/ }).click();
    await expect(page.getByRole('region', { name: 'Overview', exact: true })).toContainText('CLI_NOT_FOUND');
});
test('default model selection and custom model entry issue truthful routing commands', async ({ page }) => {
    const fixture = await providerFixture(page);
    await page.goto('/build/providers');
    const catalog = await openProviderCatalog(page);
    await catalog.getByRole('button', { name: /^Open Groq/ }).click();
    await page.getByRole('navigation', { name: 'Groq profile sections' }).getByRole('button', { name: 'Models', exact: true }).click();
    await page.getByRole('button', { name: 'Set as default' }).first().click();
    // The route handler records the command over an IPC round trip; poll for
    // the recorded command instead of racing the very next microtask.
    await expect.poll(() => (fixture.requests.at(-1) as { action?: string } | undefined)?.action, { timeout: 10_000 }).toBe('PROFILE_UPDATE');
    const defaultRequest = fixture.requests.at(-1) as { action?: string; patch?: { routing?: { defaultModel?: string } } };
    expect(defaultRequest.action).toBe('PROFILE_UPDATE');
    expect(defaultRequest.patch?.routing?.defaultModel).toBe('fixture-text');
    await expect(page.getByRole('button', { name: 'Clear default model' })).toBeVisible();
    await page.getByLabel('Model id').fill('fixture-custom');
    await page.getByRole('button', { name: 'Add custom model' }).click();
    await expect.poll(() => {
        const last = fixture.requests.at(-1) as { patch?: { routing?: { manualModels?: string[] } } } | undefined;
        return last?.patch?.routing?.manualModels?.includes('fixture-custom') ?? false;
    }, { timeout: 10_000 }).toBe(true);
    const customRequest = fixture.requests.at(-1) as { action?: string; patch?: { routing?: { manualModels?: string[] } } };
    expect(customRequest.action).toBe('PROFILE_UPDATE');
    expect(customRequest.patch?.routing?.manualModels).toContain('fixture-custom');
});
