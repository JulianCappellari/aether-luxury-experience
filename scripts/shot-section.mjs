// Full-height screenshot of one chapter on a phone/tablet profile. Usage: node scripts/shot-section.mjs <w> <h> <id> <out.png>
import { chromium, devices } from '@playwright/test';

const [w, h, id, out] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto('http://localhost:4173/');
await page.waitForTimeout(2500);
await page.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
await page.waitForTimeout(2500);
await page.locator(`#${id}`).screenshot({ path: out });
await browser.close();
