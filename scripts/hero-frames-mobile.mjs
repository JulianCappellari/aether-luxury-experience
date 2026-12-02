// Captures the phone hero entrance at several moments. Usage: node scripts/hero-frames-mobile.mjs <outPrefix>
import { chromium, devices } from '@playwright/test';

const out = process.argv[2] ?? 'hero-m';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
const page = await ctx.newPage();
const t0 = Date.now();
await page.goto('http://localhost:4173/', { waitUntil: 'commit' });
for (const t of [300, 700, 1100, 1700, 3200]) {
  const wait = t - (Date.now() - t0);
  if (wait > 0) await page.waitForTimeout(wait);
  await page.screenshot({ path: `${out}-${t}.png` });
}
console.log(JSON.stringify(await page.evaluate(() => ({ cls: document.documentElement.className, h1: getComputedStyle(document.querySelector('h1 [aria-hidden]')).visibility }))));
await browser.close();
