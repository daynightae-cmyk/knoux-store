import { chromium } from '@playwright/test';
const b = await chromium.launch({ headless: false });
const ctx = await b.newContext();
const p1 = await ctx.newPage();
const p2 = await ctx.newPage();
await p1.goto('data:text/html,<title>one</title>one');
await p2.goto('data:text/html,<title>two</title>two');
await p1.bringToFront();
await p1.waitForTimeout(500);
console.log('front p1 -> p1.hidden=', await p1.evaluate(() => document.hidden), 'p2.hidden=', await p2.evaluate(() => document.hidden));
await p2.bringToFront();
await p2.waitForTimeout(500);
console.log('front p2 -> p1.hidden=', await p1.evaluate(() => document.hidden), 'p2.hidden=', await p2.evaluate(() => document.hidden));
// CDP: Emulation.setFocusEmulationEnabled? Page.setWebLifecycleState frozen -> does it make hidden?
const cdp = await ctx.newCDPSession(p1);
await p1.bringToFront();
const log = [];
await p1.evaluate(() => { window.__v = []; document.addEventListener('visibilitychange', () => window.__v.push(document.visibilityState + '@' + Math.round(performance.now()))); });
try { await cdp.send('Page.setWebLifecycleState', { state: 'frozen' }); log.push('frozen sent'); } catch (e) { log.push('frozen err ' + e.message); }
await p1.waitForTimeout(300);
console.log('after frozen: hidden=', await p1.evaluate(() => document.hidden), 'state=', await p1.evaluate(() => document.visibilityState));
try { await cdp.send('Page.setWebLifecycleState', { state: 'active' }); } catch {}
// Try Target.activateTarget / Page.bringToFront via CDP
try { const t = await cdp.send('Browser.getWindowForTarget'); log.push('window ' + JSON.stringify(t)); } catch (e) { log.push('win err ' + e.message); }
console.log(log.join(' | '));
await b.close();

