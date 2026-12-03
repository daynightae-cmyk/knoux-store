/**
 * Transport probe: does the browser reach the server on every navigation?
 *
 * The responsive-geometry failures were `net::ERR_CONNECTION_REFUSED` on three
 * routes, and the same routes passed minutes later. This probe isolates the
 * transport from the page: it navigates the same URL repeatedly in one browser
 * context and counts how many times the connection itself was refused.
 *
 *   node qa/probe-transport.mjs --base http://localhost:3315 --route /products --attempts 40
 */
import { chromium } from 'playwright';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:3311' },
    route: { type: 'string', default: '/' },
    attempts: { type: 'string', default: '40' },
  },
});

const attempts = Number(values.attempts);
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

let refused = 0;
let ok = 0;
const failures = [];

for (let attempt = 1; attempt <= attempts; attempt += 1) {
  try {
    const response = await page.goto(`${values.base}${values.route}`, {
      waitUntil: 'domcontentloaded',
      timeout: 20_000,
    });
    if (response && response.status() < 400) ok += 1;
    else failures.push(`attempt ${attempt}: HTTP ${response?.status()}`);
  } catch (error) {
    const text = String(error);
    if (text.includes('ERR_CONNECTION_REFUSED')) refused += 1;
    failures.push(`attempt ${attempt}: ${text.split('\n')[0]}`);
  }
}

await browser.close();

console.log(
  JSON.stringify(
    {
      base: values.base,
      route: values.route,
      attempts,
      ok,
      refused,
      otherFailures: failures.length - refused,
      sample: failures.slice(0, 5),
    },
    null,
    2,
  ),
);
