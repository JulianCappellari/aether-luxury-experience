// Local lab measurements with the installed Chrome (no Lighthouse download).
// Usage: node scripts/measure.mjs [baseUrl]  → docs/perf/web-vitals-local.json
// Profiles: desktop (no throttling) and mobile-sim (4× CPU slowdown, ~1.6 Mbps / 150 ms RTT).
import { chromium, devices } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4173';
const RUNS = 3;
const browser = await chromium.launch({ channel: 'chrome' });

const observe = () => {
  window.__vitals = { lcp: 0, cls: 0, longTasks: 0, tbt: 0, lcpEl: '' };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__vitals.lcp = e.startTime; window.__vitals.lcpEl = e.element ? e.element.tagName + (e.element.currentSrc ? ' ' + e.element.currentSrc.split('/').pop() : '') : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__vitals.longTasks++; window.__vitals.tbt += Math.max(0, e.duration - 50); } }).observe({ type: 'longtask', buffered: true });
};

async function run(profile) {
  const ctx = await browser.newContext(profile === 'desktop' ? { viewport: { width: 1440, height: 900 } } : { ...devices['Pixel 7'] });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  if (profile === 'mobile-sim') {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  }
  let bytes = 0;
  const byType = {};
  cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
  cdp.on('Network.responseReceived', (e) => { byType[e.type] = (byType[e.type] ?? 0) + 1; });
  await page.addInitScript(observe);
  const t0 = Date.now();
  await page.goto(base, { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(7000);
  // Scroll through the page to measure scroll-time long tasks and CLS.
  const before = await page.evaluate(() => ({ ...window.__vitals }));
  for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(120); }
  await page.waitForTimeout(1500);
  const after = await page.evaluate(() => ({ ...window.__vitals, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }));
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { ttfb: Math.round(n.responseStart), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
  const fcp = await page.evaluate(() => Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0));
  await ctx.close();
  return {
    fcp, lcp: Math.round(before.lcp), lcpElement: before.lcpEl, clsLoad: +before.cls.toFixed(4), clsAfterScroll: +after.cls.toFixed(4),
    tbtLoad: Math.round(before.tbt), longTasksLoad: before.longTasks, longTasksScroll: after.longTasks - before.longTasks,
    tbtScroll: Math.round(after.tbt - before.tbt), transferKB: Math.round(bytes / 1024), wallLoadMs: loadMs, heapMB: after.heap, ...nav,
  };
}

const results = { tool: 'Playwright + installed Google Chrome, PerformanceObserver; lab, localhost, not field data', date: new Date().toISOString(), base, runs: {} };
for (const profile of ['desktop', 'mobile-sim']) {
  results.runs[profile] = [];
  for (let i = 0; i < RUNS; i++) results.runs[profile].push(await run(profile));
  const med = (k) => { const v = results.runs[profile].map((r) => r[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
  results[`${profile}-median`] = Object.fromEntries(['fcp', 'lcp', 'clsAfterScroll', 'tbtLoad', 'tbtScroll', 'transferKB', 'heapMB'].map((k) => [k, med(k)]));
  console.log(profile, JSON.stringify(results[`${profile}-median`]), results.runs[profile][0].lcpElement);
}
await browser.close();
mkdirSync('docs/perf', { recursive: true });
writeFileSync('docs/perf/web-vitals-local.json', JSON.stringify(results, null, 2));
