import { chromium } from '@playwright/test';
/* Probe the exact global Window type TS resolves for `__knouxIntro`. */
const code = `type A = { a: 1 }; type B = { b: 2 };
declare const w: Window & { x?: A | null };
const v: B = { b: 2 };
w.x = v as unknown as A;
console.log('ok');
`;
const b = await chromium.launch({ headless: true });
const p = await b.newPage();
await p.setContent('<pre>' + code.replace(/</g, '&lt;') + '</pre>');
await b.close();
console.log('placeholder — actual type resolution happens in tsc, not the browser');
