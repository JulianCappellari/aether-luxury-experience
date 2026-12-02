// Lists layout shifts (value + sources) while scrolling the whole page. Usage: node scripts/cls-probe.mjs [width] [height]
import { chromium } from '@playwright/test';

const [w = '1440', h = '900'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ viewport: { width: +w, height: +h } })).newPage();
await page.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__shifts.push({ v: +e.value.toFixed(4), y: Math.round(scrollY), src: (e.sources || []).slice(0, 3).map((s) => `${s.node?.nodeName}.${String(s.node?.className || '').slice(0, 30)}`) });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto('http://localhost:4173/');
await page.waitForTimeout(4000);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += 400) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(120); }
const shifts = await page.evaluate(() => window.__shifts);
console.log('total', shifts.reduce((a, s) => a + s.v, 0).toFixed(4));
shifts.filter((s) => s.v > 0.005).forEach((s) => console.log(JSON.stringify(s)));
await browser.close();
