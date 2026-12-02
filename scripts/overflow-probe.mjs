// Lists elements wider than the viewport (non-mobile emulation so the layout viewport is not auto-expanded).
// Usage: node scripts/overflow-probe.mjs <width> <height>
import { chromium } from '@playwright/test';

const [w = '844', h = '390'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, hasTouch: true });
const page = await ctx.newPage();
await page.goto('http://localhost:4173/');
await page.waitForTimeout(3500);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const seen = new Map();
for (let y = 0; y < total; y += 300) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(150);
  const found = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')].filter((el) => {
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed') return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > vw + 2;
    }).slice(0, 6).map((el) => `${el.tagName}.${String(el.className).slice(0, 36)} R${Math.round(el.getBoundingClientRect().right)} (y~${Math.round(scrollY)})`);
  });
  found.forEach((f) => { const k = f.replace(/ \(y~\d+\)/, ''); if (!seen.has(k)) seen.set(k, f); });
}
const culprit = await page.evaluate(() => {
  const W = document.documentElement.scrollWidth;
  return [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return Math.abs(r.right + scrollX - W) < 3 && getComputedStyle(el).position !== 'fixed';
  }).slice(0, 8).map((el) => `${el.tagName}.${String(el.className).slice(0, 40)} id=${el.id} R${Math.round(el.getBoundingClientRect().right)}`);
});
console.log('culprits', culprit);
console.log('scrollW', await page.evaluate(() => document.documentElement.scrollWidth), 'clientW', await page.evaluate(() => document.documentElement.clientWidth));
console.log([...seen.values()].slice(0, 25).join('\n'));
await browser.close();
