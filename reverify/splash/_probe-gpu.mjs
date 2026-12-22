import { chromium } from '@playwright/test';
const BASE = process.argv[2] ?? 'http://127.0.0.1:3342';
const variants = [
  { name: 'headless-shell swiftshader', opts: { headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } },
  { name: 'chromium-channel headless d3d11', opts: { channel: 'chromium', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] } },
  { name: 'chromium-channel headless default', opts: { channel: 'chromium', headless: true, args: ['--ignore-gpu-blocklist'] } },
];
for (const v of variants) {
  let b;
  try {
    b = await chromium.launch(v.opts);
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const s0 = Date.now();
    await page.goto(`${BASE}/contact?splash=off`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    const gotoMs = Date.now() - s0;
    await page.waitForTimeout(800);
    const gpu = await page.evaluate(() => {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('webgl2');
      if (!gl) return { webgl: false };
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return { webgl: true, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR) };
    });
    let shotMs = -1;
    try { const s1 = Date.now(); await page.screenshot({ path: `reverify/splash/_probe/gpu-${v.name.replace(/\W+/g, '-')}.jpg`, type: 'jpeg', quality: 82, timeout: 60000 }); shotMs = Date.now() - s1; } catch (e) { shotMs = 'ERR ' + e.message.split('\n')[0]; }
    console.log(v.name, '| goto', gotoMs, 'ms | shot', shotMs, 'ms |', JSON.stringify(gpu));
    await ctx.close();
  } catch (e) {
    console.log(v.name, '| LAUNCH ERR', String(e.message).split('\n')[0]);
  } finally { try { await b?.close(); } catch {} }
}
