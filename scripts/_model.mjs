import { chromium } from '@playwright/test';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4174/'); await p.waitForTimeout(5000);
await p.evaluate(() => document.getElementById('explore').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(900);
await p.evaluate(() => window.scrollBy(0, 420)); await p.waitForTimeout(5000);
const stage = p.locator('[aria-label^="3D massing model"]');
const shoot = async (n) => { await stage.scrollIntoViewIfNeeded(); await p.waitForTimeout(1600); await stage.screenshot({ path: `docs/visual-review/ch06-model-${n}.png` }); };
await shoot('golden');
for (const [label, name] of [['Morning', 'morning'], ['Blue hour', 'blue'], ['Night', 'night']]) { await p.getByRole('button', { name: new RegExp('^' + label) }).click(); await shoot(name); }
await p.locator('#sun-time').fill('810'); await shoot('noon');
await p.getByRole('button', { name: 'Aerial' }).click(); await p.waitForTimeout(800); await shoot('aerial');
await p.getByRole('button', { name: 'From the east' }).click(); await p.waitForTimeout(800); await shoot('east');
await b.close();
