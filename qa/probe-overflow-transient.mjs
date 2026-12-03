/**
 * Transient-overflow probe for a single route.
 *
 * The responsive suite measures a page once, after the layout has settled, and
 * asserts that the document does not scroll sideways. A page can be clean at
 * rest and still be measured mid-transition, and then the suite reports a
 * defect a visitor would never see. The opposite is also possible: a page
 * that is dirty at rest, with the suite's own wait hiding it.
 *
 * This probe settles nothing. It samples the document's geometry from the
 * first paint, continuously, and records every sample where the document
 * scrolls sideways together with the elements responsible.
 *
 * The sampler is installed with `addInitScript`, so it is already running
 * before the first paint of the response — a late `evaluate` would miss
 * exactly the transient it is looking for.
 *
 *   node qa/probe-overflow-transient.mjs --base http://127.0.0.1:3317 \
 *     --route /wordpress --profile mobile --width 1280 --height 800
 */
import { chromium, devices } from 'playwright';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://127.0.0.1:3317' },
    route: { type: 'string', default: '/wordpress' },
    profile: { type: 'string', default: 'mobile' },
    width: { type: 'string', default: '1280' },
    height: { type: 'string', default: '800' },
    duration: { type: 'string', default: '6000' },
    interval: { type: 'string', default: '50' },
    runs: { type: 'string', default: '3' },
  },
});

const PROFILES = {
  desktop: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  tablet: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 } },
  mobile: { ...devices['Pixel 7'] },
};

const browser = await chromium.launch({ headless: true });
const runs = Number(values.runs);

for (let run = 1; run <= runs; run += 1) {
  const context = await browser.newContext({ ...PROFILES[values.profile], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.setViewportSize({ width: Number(values.width), height: Number(values.height) });

  await page.addInitScript(
    ({ interval, duration }) => {
      window.__knouxSamples = [];
      const started = performance.now();
      const timer = setInterval(() => {
        const doc = document.documentElement;
        const overflow = doc.scrollWidth - doc.clientWidth;
        const offenders = [];
        if (overflow > 1 && document.body) {
          for (const el of Array.from(document.body.querySelectorAll('*'))) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0) continue;
            if (rect.right > doc.clientWidth + 1) {
              const classes =
                typeof el.className === 'string'
                  ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
                  : '';
              offenders.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${classes}@${Math.round(rect.right)}`);
              if (offenders.length >= 6) break;
            }
          }
        }
        window.__knouxSamples.push({
          t: Math.round(performance.now() - started),
          overflow,
          clientWidth: doc.clientWidth,
          scrollWidth: doc.scrollWidth,
          wide: window.matchMedia('(min-width: 1101px)').matches,
          offenders,
        });
        if (performance.now() - started > duration) clearInterval(timer);
      }, interval);
    },
    { interval: Number(values.interval), duration: Number(values.duration) },
  );

  await page.goto(`${values.base}${values.route}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(Number(values.duration) + 500);

  const samples = await page.evaluate(() => window.__knouxSamples ?? []);
  const dirty = samples.filter((sample) => sample.overflow > 1);
  const first = samples[0];
  const last = samples[samples.length - 1];
  console.log(
    JSON.stringify(
      {
        run,
        route: values.route,
        profile: values.profile,
        viewport: `${values.width}x${values.height}`,
        sampleCount: samples.length,
        dirtySamples: dirty.length,
        first: first && { t: first.t, overflow: first.overflow, clientWidth: first.clientWidth, wide: first.wide },
        last: last && { t: last.t, overflow: last.overflow, clientWidth: last.clientWidth, wide: last.wide },
        offendersSeen: [...new Set(dirty.flatMap((sample) => sample.offenders))].slice(0, 10),
        sampleTrace: samples
          .filter(
            (sample, index) =>
              index === 0 ||
              sample.overflow !== samples[index - 1].overflow ||
              sample.clientWidth !== samples[index - 1].clientWidth ||
              sample.wide !== samples[index - 1].wide,
          )
          .slice(0, 25)
          .map(
            (sample) =>
              `t=${sample.t} overflow=${sample.overflow} cw=${sample.clientWidth} sw=${sample.scrollWidth} wide=${sample.wide}`,
          ),
      },
      null,
      2,
    ),
  );
  await context.close();
}

await browser.close();
