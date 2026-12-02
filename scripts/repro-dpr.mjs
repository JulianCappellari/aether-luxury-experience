// Reproduce canvas sizing at different device pixel ratios / viewports.
// Usage: node scripts/repro-dpr.mjs <dpr> <width> <height> [outPrefix]
import { chromium } from '@playwright/test';

const [dpr = '1.25', width = '1600', height = '900', out = 'dpr'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: +width, height: +height }, deviceScaleFactor: +dpr });
const page = await ctx.newPage();
await page.goto('http://localhost:4173/');
await page.waitForSelector('[data-preloader]', { state: 'detached', timeout: 20000 }).catch(() => {});
await page.waitForTimeout(6000);
await page.screenshot({ path: `${out}-hero.png` });
const info = await page.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => ({
  cls: c.className.slice(0, 24), css: [c.clientWidth, c.clientHeight], buf: [c.width, c.height], dpr: devicePixelRatio,
})));
console.log(JSON.stringify(info));
await page.evaluate(() => document.getElementById('art-of-light').scrollIntoView({ behavior: 'instant' }));
await page.waitForTimeout(2500);
await page.mouse.wheel(0, 1300);
await page.waitForTimeout(5000);
await page.screenshot({ path: `${out}-light.png` });
const info2 = await page.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => ({
  cls: c.className.slice(0, 24), css: [c.clientWidth, c.clientHeight], buf: [c.width, c.height], op: getComputedStyle(c).opacity,
})));
console.log(JSON.stringify(info2));
await browser.close();
