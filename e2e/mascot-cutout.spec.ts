import { expect, test, type Page } from '@playwright/test';
import { SPLASH_PROBE_SCRIPT, readProbe } from './splash-probe';

const splash = (page: Page) => page.locator('[data-splash]');
const TRANSPARENT = /^(transparent|rgba\(0, 0, 0, 0\))$/;

test.use({ reducedMotion: 'no-preference' });

test('the splash is one transparent KnouxMascot SVG cutout — no frame, badge, image or second rig — and the same node carries every beat', async ({
  page,
}) => {
  await page.addInitScript(SPLASH_PROBE_SCRIPT);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const root = splash(page);
  await expect(root).toHaveAttribute('data-scene', 'mystery', { timeout: 6_000 });

  const audit = await root.evaluate((el) => {
    const wraps = Array.from(el.querySelectorAll('[data-kx-mascot]'));
    const wrap = wraps[0] as HTMLElement | undefined;
    const svg = (wrap?.querySelector('svg') as SVGSVGElement | null) ?? null;
    (window as unknown as { __rigNode?: Element | null }).__rigNode = svg;
    const nodes = svg ? [svg, ...Array.from(svg.querySelectorAll('*'))] : [];
    const bgImages = nodes.map((node) => getComputedStyle(node).backgroundImage).filter((value) => value && value !== 'none');
    const texts = svg ? Array.from(svg.querySelectorAll('text')).map((node) => node.textContent ?? '') : [];
    const fullBleedRects = svg
      ? Array.from(svg.querySelectorAll('rect')).filter((rect) => {
          const x = parseFloat(rect.getAttribute('x') ?? '0');
          const y = parseFloat(rect.getAttribute('y') ?? '0');
          const width = parseFloat(rect.getAttribute('width') ?? '0');
          const height = parseFloat(rect.getAttribute('height') ?? '0');
          return x <= 5 && y <= 5 && width >= 590 && height >= 740;
        }).length
      : -1;
    return {
      wraps: wraps.length,
      svgs: el.querySelectorAll('[data-kx-mascot] svg').length,
      allSvgs: el.querySelectorAll('svg').length,
      viewBox: svg?.getAttribute('viewBox') ?? null,
      bgImages,
      fullBleedRects,
      media: el.querySelectorAll('img, image, picture, video, canvas, iframe, object, embed').length,
      base64: /data:image|base64/i.test(svg?.outerHTML ?? ''),
      pose: svg?.getAttribute('data-pose') ?? null,
      texts,
      svgBg: svg ? getComputedStyle(svg).backgroundColor : null,
      svgBgImage: svg ? getComputedStyle(svg).backgroundImage : null,
      svgBorder: svg ? getComputedStyle(svg).borderTopWidth : null,
      cosmos: el.querySelectorAll('[data-cosmos-backdrop]').length,
    };
  });

  expect(audit.wraps).toBe(1);
  expect(audit.svgs).toBe(1);
  expect(audit.allSvgs).toBe(1);
  expect(audit.viewBox).toBe('0 0 600 760');
  expect(audit.bgImages).toEqual([]);
  expect(audit.fullBleedRects).toBe(0);
  expect(audit.media).toBe(0);
  expect(audit.base64).toBe(false);
  expect(audit.pose).toBe('success');
  expect(audit.texts).toContain('K');
  expect(audit.texts).toContain('استجابة');
  expect(audit.svgBg).toMatch(TRANSPARENT);
  expect(audit.svgBgImage).toBe('none');
  expect(audit.svgBorder).toBe('0px');
  expect(audit.cosmos).toBe(1);

  // First gesture: jump to the welcome lockup, where the cutout is on stage.
  await page.keyboard.press('Escape');
  await expect(root).toHaveAttribute('data-scene', 'welcome', { timeout: 1_500 });

  const cutout = await root.evaluate((el) => {
    const svg = el.querySelector('[data-kx-mascot] svg') as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const chain: { tag: string; bg: string; bgImage: string; border: string[]; shadow: string }[] = [];
    for (let node = svg.parentElement as HTMLElement | null; node && node !== el; node = node.parentElement) {
      const css = getComputedStyle(node);
      chain.push({
        tag: node.tagName,
        bg: css.backgroundColor,
        bgImage: css.backgroundImage,
        border: [css.borderTopWidth, css.borderRightWidth, css.borderBottomWidth, css.borderLeftWidth],
        shadow: css.boxShadow,
      });
    }
    const welcome = el.querySelector('[data-splash-welcome]') as HTMLElement;
    const wordmark = el.querySelector('[data-splash-wordmark]') as HTMLElement;
    const tagline = el.querySelector('[data-splash-tagline]') as HTMLElement;
    const prompt = el.querySelector('[data-splash-prompt]') as HTMLElement;
    return {
      width: box.width,
      height: box.height,
      chain,
      sameNode: (window as unknown as { __rigNode?: Element | null }).__rigNode === svg,
      wrapOpacity: parseFloat(getComputedStyle(svg.parentElement as HTMLElement).opacity),
      welcomeText: (welcome.textContent ?? '').trim(),
      welcomeDir: getComputedStyle(welcome).direction,
      wordmarkDir: getComputedStyle(wordmark).direction,
      wordmarkText: (wordmark.textContent ?? '').trim(),
      wordmarkLetters: wordmark.querySelectorAll('[data-letter]').length,
      taglineText: (tagline.textContent ?? '').trim(),
      taglinePacks: tagline.children.length,
      promptText: (prompt.textContent ?? '').trim(),
      promptSize: parseFloat(getComputedStyle(prompt).fontSize),
      welcomeWords: welcome.querySelectorAll('[data-word]').length,
      welcomeLetterSplit: welcome.querySelectorAll('[data-letter]').length,
    };
  });

  expect(cutout.sameNode).toBe(true);
  expect(cutout.wrapOpacity).toBe(1);
  expect(cutout.width).toBeGreaterThan(140);
  expect(cutout.width / cutout.height).toBeCloseTo(600 / 760, 1);
  expect(cutout.chain.length).toBeGreaterThanOrEqual(2);
  for (const ancestor of cutout.chain) {
    expect(ancestor.bg, `${ancestor.tag} background`).toMatch(TRANSPARENT);
    expect(ancestor.bgImage, `${ancestor.tag} background-image`).toBe('none');
    expect(ancestor.border, `${ancestor.tag} border`).toEqual(['0px', '0px', '0px', '0px']);
    expect(ancestor.shadow, `${ancestor.tag} shadow`).toBe('none');
  }
  // Arabic copy is word-level (never split into letters) and stays RTL even
  // when the visitor preference makes the app shell LTR.
  expect(cutout.welcomeText).toBe('أهلًا بكم في عالم');
  expect(cutout.welcomeDir).toBe('rtl');
  expect(cutout.welcomeWords).toBe(4);
  expect(cutout.welcomeLetterSplit).toBe(0);
  expect(cutout.wordmarkDir).toBe('ltr');
  expect(cutout.wordmarkText).toBe('KNOuX');
  expect(cutout.wordmarkLetters).toBe(5);
  expect(cutout.taglineText).toBe('استجابة — دائمًا معك');
  expect(cutout.taglinePacks).toBe(4);
  expect(cutout.promptText).toBe('اضغط أو Enter للدخول');
  expect(cutout.promptSize).toBeGreaterThanOrEqual(12);

  // CHEER: the same rig node shows ^ ^ arcs, the thumb and 12 particles.
  await expect(root).toHaveAttribute('data-scene', 'cheer', { timeout: 6_000 });
  const cheer = await root.evaluate((el) => {
    const svg = el.querySelector('[data-kx-mascot] svg') as SVGSVGElement;
    const display = (selector: string) => {
      const node = svg.querySelector(selector);
      return node ? getComputedStyle(node).display : null;
    };
    const tagline = el.querySelector('[data-splash-tagline]') as HTMLElement;
    const welcome = el.querySelector('[data-splash-welcome]') as HTMLElement;
    return {
      sameNode: (window as unknown as { __rigNode?: Element | null }).__rigNode === svg,
      rigCount: el.querySelectorAll('[data-kx-mascot] svg').length,
      loco: svg.getAttribute('data-loco'),
      eyes: svg.getAttribute('data-eyes'),
      open: svg.getAttribute('data-open'),
      arcs: display('[data-part="cheer-arcs"]'),
      eyeL: display('[data-part="eye-l"]'),
      eyeR: display('[data-part="eye-r"]'),
      halos: display('[data-part="eye-halos"]'),
      thumb: display('[data-part="hand-thumb"]'),
      particles: el.querySelectorAll('[data-splash-particle]').length,
      taglineOpacity: parseFloat(getComputedStyle(tagline).opacity),
      welcomeOpacity: parseFloat(getComputedStyle(welcome).opacity),
    };
  });
  expect(cheer.sameNode).toBe(true);
  expect(cheer.rigCount).toBe(1);
  expect(cheer.loco).toBe('stand');
  expect(cheer.eyes).toBe('halo');
  expect(cheer.open).toBe('true');
  expect(cheer.arcs).not.toBe('none');
  expect(cheer.eyeL).toBe('none');
  expect(cheer.eyeR).toBe('none');
  expect(cheer.halos).toBe('none');
  expect(cheer.thumb).not.toBe('none');
  expect(cheer.particles).toBe(12);
  expect(cheer.taglineOpacity).toBe(1);
  expect(cheer.welcomeOpacity).toBe(1);

  // Second gesture: exit the arrival from CHEER; one rig for the whole run.
  await page.keyboard.press('Escape');
  await expect(root).toHaveCount(0, { timeout: 4_500 });
  const probe = await readProbe(page);
  // The first Escape may land during MYSTERY or the following SPOTLIGHT; both
  // jump straight to WELCOME.
  expect(probe.scenes.filter((scene) => scene !== 'spotlight')).toEqual(['dark', 'mystery', 'welcome', 'cheer', 'exit']);
  expect(probe.maxRigs).toBe(1);
});

test.describe('mobile 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the cutout and the whole lockup fit the narrow viewport with legible text and no horizontal overflow', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const root = splash(page);
    await expect(root).toHaveAttribute('data-scene', 'mystery', { timeout: 6_000 });
    await page.keyboard.press('Escape');
    await expect(root).toHaveAttribute('data-scene', 'welcome', { timeout: 1_500 });

    const layout = await root.evaluate((el) => {
      const rectOf = (selector: string) => {
        const node = el.querySelector(selector) as HTMLElement | null;
        if (!node) return null;
        const rect = node.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
      };
      const sizes = Array.from(el.querySelectorAll<HTMLElement>('[data-splash-welcome] span, [data-splash-wordmark] span, [data-splash-tagline] span, [data-splash-prompt]'))
        .map((node) => parseFloat(getComputedStyle(node).fontSize));
      const splashRect = el.getBoundingClientRect();
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        splash: { width: splashRect.width, height: splashRect.height },
        stage: rectOf('[data-splash-stage]'),
        rig: rectOf('[data-kx-mascot] svg'),
        welcome: rectOf('[data-splash-welcome]'),
        wordmark: rectOf('[data-splash-wordmark]'),
        tagline: rectOf('[data-splash-tagline]'),
        prompt: rectOf('[data-splash-prompt]'),
        minFont: Math.min(...sizes),
        copyCount: sizes.length,
        overflowY: getComputedStyle(document.documentElement).overflowY,
      };
    });

    expect(layout.splash).toEqual({ width: 390, height: 844 });
    expect(layout.overflowY).toBe('hidden');
    expect(layout.copyCount).toBeGreaterThanOrEqual(14);
    expect(layout.minFont).toBeGreaterThanOrEqual(12);
    expect(layout.rig).not.toBeNull();
    expect(layout.rig!.width).toBeGreaterThan(140);
    expect(layout.rig!.width / layout.rig!.height).toBeGreaterThan(0.75);
    expect(layout.rig!.width / layout.rig!.height).toBeLessThan(0.83);
    for (const part of [layout.stage, layout.welcome, layout.wordmark, layout.tagline, layout.prompt]) {
      expect(part).not.toBeNull();
      expect(part!.left).toBeGreaterThanOrEqual(-1);
      expect(part!.right).toBeLessThanOrEqual(391);
      expect(part!.top).toBeGreaterThanOrEqual(-1);
      expect(part!.bottom).toBeLessThanOrEqual(845);
    }

    await expect(root).toHaveAttribute('data-app-ready', 'true', { timeout: 6_000 });
    await page.keyboard.press('Escape');
    await expect(root).toHaveCount(0, { timeout: 4_500 });
  });
});
