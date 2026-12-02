// Visual evidence capture for docs/visual-review/.
// Usage: node scripts/capture.mjs [baseUrl] [--only=name1,name2]
// Uses the locally installed Google Chrome through Playwright (channel "chrome").
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const base = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://localhost:4173';
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null;
const out = join(process.cwd(), 'docs', 'visual-review');
mkdirSync(out, { recursive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (page, name) => page.screenshot({ path: join(out, `${name}.png`) });

const browser = await chromium.launch({ channel: 'chrome' });
const consoleErrors = [];

async function open(viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${viewport.width}: ${m.text()}`); });
  page.on('pageerror', (e) => consoleErrors.push(`${viewport.width}: ${e.message}`));
  await page.goto(base, { waitUntil: 'load' });
  return { ctx, page };
}

async function scrollToChapter(page, id, offset = 0) {
  await page.evaluate(([sel, off]) => {
    const el = document.getElementById(sel);
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + off, behavior: 'instant' });
  }, [id, offset]);
  await wait(1300);
}

const jobs = {
  // Preloader + hero intro choreography.
  async heroIntro() {
    const { ctx, page } = await open({ width: 1440, height: 900 });
    await page.goto(base, { waitUntil: 'commit' });
    const t0 = Date.now();
    for (const [t, name] of [[500, 'p1-preloader'], [1900, 'p2-morph'], [3000, 'p3-split'], [3700, 't1-start'], [4500, 't1-mid'], [7600, 't1-end']]) {
      await wait(Math.max(0, t - (Date.now() - t0)));
      await shot(page, `motion-hero-intro-${name}`);
    }
    await ctx.close();
  },

  // Crafted Details: horizontal walk + Flip viewer (desktop).
  async crafted() {
    const { ctx, page } = await open({ width: 1440, height: 900 });
    await wait(6500);
    const top = await page.evaluate(() => document.getElementById('crafted-details').getBoundingClientRect().top + window.scrollY);
    for (const [dy, name] of [[0, 'start'], [900, 'mid'], [1900, 'late'], [2900, 'end']]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + dy);
      await wait(1400);
      await shot(page, `motion-crafted-${name}`);
    }
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + 900);
    await wait(1400);
    await page.getByRole('button', { name: /View .* in detail/ }).first().click();
    await wait(450); await shot(page, 'motion-flip-open-mid');
    await wait(1300); await shot(page, 'motion-flip-open-end');
    await page.keyboard.press('Escape');
    await wait(400); await shot(page, 'motion-flip-close-mid');
    await wait(1200);
    await ctx.close();
  },

  // Chapters at each viewport.
  async chapters() {
    const viewports = [
      { width: 1920, height: 1080, tag: '1920' },
      { width: 1440, height: 900, tag: '1440' },
      { width: 1024, height: 768, tag: '1024' },
      { width: 768, height: 1024, tag: '768' },
      { width: 390, height: 844, tag: '390' },
    ];
    for (const vp of viewports) {
      const { ctx, page } = await open({ width: vp.width, height: vp.height }, vp.width < 768 ? { isMobile: true, hasTouch: true } : {});
      await wait(6500);
      await shot(page, `hero-${vp.tag}`);
      const stops = [
        ['form-and-space', 0, 'ch02-intro'],
        ['form-and-space', vp.height * 0.9, 'ch02-facade'],
        ['form-and-space', vp.height * 1.9, 'ch02-elevation'],
        ['form-and-space', vp.height * 2.8, 'ch02-location'],
        ['beyond-the-walls', 0, 'ch03-intro'],
        ['beyond-the-walls', vp.height * 1.0, 'ch03-stage'],
        ['art-of-light', 0, 'ch04-light'],
        ['crafted-details', 0, 'ch05-intro'],
        ['crafted-details', vp.height * 0.8, 'ch05-materials'],
        ['explore', 0, 'ch06-intro'],
        ['explore', vp.height * 0.55, 'ch06-plan'],
        ['private-viewing', 0, 'ch07-strip'],
        ['private-viewing', vp.height * 0.8, 'ch07-form'],
      ];
      for (const [id, off, name] of stops) {
        await scrollToChapter(page, id, off);
        await shot(page, `${name}-${vp.tag}`);
      }
      await ctx.close();
    }
  },

  // Hero exit (pinned scrub) and interior mullion wipes, desktop.
  async scrubFrames() {
    const { ctx, page } = await open({ width: 1440, height: 900 });
    await wait(6500);
    for (const [frac, name] of [[0.05, 'start'], [0.35, 'mid'], [0.62, 'end']]) {
      await page.evaluate((f) => window.scrollTo({ top: window.innerHeight * f, behavior: 'instant' }), frac);
      await wait(900);
      await shot(page, `motion-hero-exit-${name}`);
    }
    // Interiors: find the pinned trigger range.
    const range = await page.evaluate(() => {
      const stage = document.querySelector('#beyond-the-walls [class*="stage"]');
      const top = stage.getBoundingClientRect().top + window.scrollY;
      return { top, len: window.innerHeight * 2.6 };
    });
    for (const [frac, name] of [[0.3, 'wipe1-start'], [0.36, 'wipe1-mid'], [0.5, 'wipe1-end'], [0.78, 'wipe2-mid'], [1.0, 'wipe2-end']]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), range.top + range.len * frac);
      await wait(900);
      await shot(page, `motion-interiors-${name}`);
    }
    await ctx.close();
  },

  // Light selector: wipe frames + each state.
  async light() {
    for (const vp of [{ width: 1440, height: 900, tag: '1440' }, { width: 390, height: 844, tag: '390' }]) {
      const { ctx, page } = await open({ width: vp.width, height: vp.height });
      await wait(5000);
      await scrollToChapter(page, 'art-of-light', vp.width < 768 ? -40 : 0);
      await wait(1500);
      if (vp.tag === '1440') {
        await page.getByRole('radio', { name: 'Morning' }).click();
        await wait(650); await shot(page, 'motion-light-wipe-start');
        await wait(550); await shot(page, 'motion-light-wipe-mid');
        await wait(1500); await shot(page, 'motion-light-wipe-end');
      }
      for (const label of ['Morning', 'Golden hour', 'Blue hour', 'Night']) {
        await page.getByRole('radio', { name: label }).click();
        await wait(1500);
        await shot(page, `ch04-state-${label.toLowerCase().replace(' ', '-')}-${vp.tag}`);
      }
      await ctx.close();
    }
  },

  // Explorer interactions and form states.
  async interactions() {
    for (const vp of [{ width: 1440, height: 900, tag: '1440' }, { width: 390, height: 844, tag: '390' }]) {
      const { ctx, page } = await open({ width: vp.width, height: vp.height });
      await wait(5000);
      await scrollToChapter(page, 'explore', vp.height * 0.55);
      await page.getByRole('group', { name: 'View' }).getByRole('button', { name: 'Plan' }).click();
      await wait(700);
      await page.getByRole('button', { name: /^Suite\s*,\s*80 square metres/ }).click();
      await wait(1400);
      await shot(page, `ch06-selected-suite-${vp.tag}`);
      if (vp.tag === '390') {
        await scrollToChapter(page, 'explore', vp.height * 1.3);
        await shot(page, `ch06-detail-suite-${vp.tag}`);
      }
      // Form: submit empty → errors.
      await scrollToChapter(page, 'private-viewing', vp.height * 0.9);
      await page.getByRole('button', { name: /Request a private viewing/ }).last().click();
      await wait(500);
      await shot(page, `ch07-errors-${vp.tag}`);
      await page.getByLabel('Full name').fill('Alex Rivera');
      await page.getByLabel('Email').fill('alex@example.com');
      await page.getByLabel('Preferred window').selectOption('weekend');
      await page.getByLabel('Guided virtual walkthrough').check();
      await page.getByLabel(/I understand this is a demonstration/).check();
      await page.getByRole('button', { name: /Request a private viewing/ }).last().click();
      await wait(600);
      await page.evaluate(() => document.activeElement?.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await wait(300);
      await shot(page, `ch07-success-${vp.tag}`);
      // Chapters dialog.
      await page.getByRole('button', { name: 'Chapters' }).click();
      await wait(700);
      await shot(page, `nav-dialog-${vp.tag}`);
      await ctx.close();
    }
  },

  // Reduced motion and no-JS fallbacks.
  async fallbacks() {
    for (const vp of [{ width: 1440, height: 900, tag: '1440' }, { width: 390, height: 844, tag: '390' }]) {
      const { ctx, page } = await open({ width: vp.width, height: vp.height }, { reducedMotion: 'reduce' });
      await wait(800);
      await shot(page, `reduced-hero-${vp.tag}`);
      await scrollToChapter(page, 'beyond-the-walls', vp.height);
      await shot(page, `reduced-ch03-${vp.tag}`);
      await scrollToChapter(page, 'form-and-space', vp.height * 1.9);
      await shot(page, `reduced-ch02-elevation-${vp.tag}`);
      await ctx.close();
    }
    for (const vp of [{ width: 1440, height: 900, tag: '1440' }, { width: 390, height: 844, tag: '390' }]) {
      const ctx = await browser.newContext({ viewport: vp, javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(base, { waitUntil: 'load' });
      await wait(600);
      await shot(page, `nojs-hero-${vp.tag}`);
      await page.evaluate(() => { document.getElementById('art-of-light').scrollIntoView(); });
      await wait(900);
      await shot(page, `nojs-ch04-${vp.tag}`);
      await page.evaluate(() => { document.getElementById('explore').scrollIntoView(); window.scrollBy(0, 400); });
      await wait(900);
      await shot(page, `nojs-ch06-${vp.tag}`);
      await ctx.close();
    }
  },
};

for (const [name, job] of Object.entries(jobs)) {
  if (only && !only.has(name)) continue;
  const t = Date.now();
  await job();
  console.log(`${name}: ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close();
console.log(consoleErrors.length ? `Console errors:\n${consoleErrors.join('\n')}` : 'Console errors: none');
