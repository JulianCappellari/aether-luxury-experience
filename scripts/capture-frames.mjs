// Fine-grained frames of the WebGL light front and the velocity marquee (docs/visual-review/frames-*.png).
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:4173';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base);
await wait(6500);
await page.evaluate(() => document.getElementById('art-of-light').scrollIntoView({ behavior: 'instant' }));
await wait(2500);
const clip = await page.evaluate(() => { const r = document.querySelector('#art-of-light canvas').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
await page.getByRole('radio', { name: /Night/ }).click();
for (let i = 0; i < 12; i++) { await page.screenshot({ path: `docs/visual-review/frames-light-${String(i).padStart(2, '0')}.png`, clip }); await wait(150); }
const top = await page.evaluate(() => document.getElementById('form-and-space').nextElementSibling.getBoundingClientRect().top + scrollY);
await page.evaluate((y) => window.scrollTo({ top: y - 520, behavior: 'instant' }), top);
await wait(800);
await page.mouse.move(700, 450); await page.mouse.wheel(0, 320);
await wait(250);
await page.screenshot({ path: 'docs/visual-review/frames-marquee-velocity.png' });
await browser.close();
