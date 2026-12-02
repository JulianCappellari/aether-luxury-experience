// Load small, then enlarge the window (and change zoom) after the GL canvases exist.
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'resize';
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1300, height: 760 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto('http://localhost:4173/');
await page.waitForSelector('[data-preloader]', { state: 'detached', timeout: 20000 }).catch(() => {});
await page.waitForTimeout(6000); // HeroGL is up
await page.setViewportSize({ width: 2000, height: 1049 });
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}-hero.png` });
console.log('hero canvas', JSON.stringify(await page.evaluate(() => { const c = document.querySelector('canvas'); return { css: [c.clientWidth, c.clientHeight], buf: [c.width, c.height] }; })));
await page.evaluate(() => document.getElementById('art-of-light').scrollIntoView({ behavior: 'instant' }));
await page.waitForTimeout(2500);
await page.getByRole('radio', { name: /Blue hour/ }).click();
await page.waitForTimeout(700); // mid-transition
await page.screenshot({ path: `${out}-light-mid.png` });
await page.waitForTimeout(3000);
await page.screenshot({ path: `${out}-light-end.png` });
await browser.close();
