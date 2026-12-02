// Mobile sweep: walks the whole page on a phone profile and saves a screenshot every ~0.9 viewport,
// plus overflow / console / failed-request checks. Usage: node scripts/mobile-sweep.mjs [width] [height] [outDir]
import { chromium, devices } from '@playwright/test';
import fs from 'node:fs';

const [w = '390', h = '844', out = 'mobile-sweep'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({
  ...devices['Pixel 7'], viewport: { width: +w, height: +h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
});
const page = await ctx.newPage();
const problems = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(`console ${m.type()}: ${m.text().slice(0, 160)}`); });
page.on('pageerror', (e) => problems.push(`pageerror: ${e.message.slice(0, 160)}`));
page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`));
await page.goto('http://localhost:4173/');
await page.waitForTimeout(3000);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
let n = 0;
for (let y = 0; y < total; y += Math.round(+h * 0.9)) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-y${y}.png` });
}
const report = await page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const wide = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && (r.right > vw + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed';
  }).slice(0, 15).map((el) => `${el.tagName}.${String(el.className).slice(0, 40)} L${Math.round(el.getBoundingClientRect().left)} R${Math.round(el.getBoundingClientRect().right)}`);
  return { scrollW: document.documentElement.scrollWidth, clientW: vw, wide };
});
console.log(JSON.stringify({ shots: n, total, report, problems: [...new Set(problems)] }, null, 1));
await browser.close();
