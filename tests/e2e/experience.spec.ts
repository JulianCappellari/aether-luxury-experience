import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const watchConsole = (page: Page) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
};

const gotoChapter = async (page: Page, id: string) => {
  // The opening card (desktop) covers the page until it has split open; a user
  // cannot interact before that either, so wait for it to leave the DOM.
  await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 10000 });
  await page.evaluate((sel) => document.getElementById(sel)!.scrollIntoView({ behavior: 'instant' }), id);
  await page.waitForTimeout(400);
};

test.describe('AETHER experience', () => {
  test('loads all seven chapters without console errors or horizontal overflow', async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /AETHER/ })).toBeVisible();
    for (const id of ['arrival', 'form-and-space', 'beyond-the-walls', 'art-of-light', 'crafted-details', 'explore', 'private-viewing']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    // Walk the page so lazy images and scroll-triggered code run.
    for (const id of ['form-and-space', 'beyond-the-walls', 'art-of-light', 'crafted-details', 'explore', 'private-viewing']) await gotoChapter(page, id);
    expect(errors).toEqual([]);
  });

  test('loads only one hero branch (landscape or portrait)', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (r) => { if (/\/(hero|mobile)\/arrival/.test(r.url())) requested.push(r.url()); });
    await page.goto('/');
    await page.waitForLoadState('load');
    const portrait = requested.some((u) => u.includes('/mobile/'));
    const landscape = requested.some((u) => u.includes('/hero/arrival'));
    expect(portrait !== landscape).toBe(true);
  });

  test('chapters dialog opens, navigates and closes with Escape', async ({ page }) => {
    await page.goto('/');
    const trigger = page.getByRole('button', { name: 'Chapters' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Chapters' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await dialog.getByRole('link', { name: /Explore Aether/ }).click();
    await expect(dialog).toBeHidden();
    await expect.poll(() => page.evaluate(() => document.getElementById('explore')!.getBoundingClientRect().top)).toBeLessThan(200);
  });

  test('light selector: radios, arrow keys and real state images', async ({ page }) => {
    await page.goto('/');
    await gotoChapter(page, 'art-of-light');
    const group = page.getByRole('radiogroup', { name: 'Light study' });
    await expect(group.getByRole('radio', { name: /Golden hour/ })).toHaveAttribute('aria-checked', 'true');
    await group.getByRole('radio', { name: /Morning/ }).click();
    await expect(group.getByRole('radio', { name: /Morning/ })).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('#art-of-light [data-role="base"][data-state="morning"]')).toHaveCount(1, { timeout: 5000 });
    await page.keyboard.press('ArrowRight');
    await expect(group.getByRole('radio', { name: /Golden hour/ })).toBeFocused();
    await page.keyboard.press('End');
    await expect(group.getByRole('radio', { name: /Night/ })).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('#art-of-light [data-role="base"][data-state="night"]')).toHaveCount(1, { timeout: 5000 });
    await expect(page.locator('#art-of-light [aria-live="polite"]')).toContainText('2700 K');
    const src = await page.locator('#art-of-light [data-state="night"] img').evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(src).toMatch(/\/lighting\/night/);
  });

  test('light selector keeps the previous shot when a state fails to load', async ({ page }) => {
    await page.route('**/lighting/blue-hour*', (route) => route.abort());
    await page.goto('/');
    await gotoChapter(page, 'art-of-light');
    await page.getByRole('radio', { name: /Blue hour/ }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'could not be loaded' })).toBeVisible();
    await expect(page.locator('#art-of-light [data-role="base"][data-state="golden"]')).toHaveCount(1);
    await expect(page.getByRole('radio', { name: /Golden hour/ })).toHaveAttribute('aria-checked', 'true');
  });

  test('explorer: markers and list select the same space; arrow keys move', async ({ page }) => {
    await page.goto('/');
    await gotoChapter(page, 'explore');
    const detail = page.locator('#explore-detail');
    await expect(detail.getByRole('heading', { name: 'Living' })).toBeVisible();
    await page.getByRole('button', { name: /^Suite\s*,\s*80 square metres/ }).click();
    await expect(detail.getByRole('heading', { name: 'Suite' })).toBeVisible();
    await expect(detail).toContainText('80 m²');
    const list = page.getByRole('list', { name: 'Spaces' });
    await list.getByRole('button', { name: /Terrace/ }).click();
    await expect(detail.getByRole('heading', { name: 'Terrace' })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(detail.getByRole('heading', { name: 'Infinity pool' })).toBeVisible();
    await expect(list.getByRole('button', { name: /Infinity pool/ })).toBeFocused();
    await expect(list.getByRole('button', { name: /Infinity pool/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('private viewing form: errors, recovery and honest success', async ({ page }) => {
    const posts: string[] = [];
    page.on('request', (r) => { if (r.method() !== 'GET') posts.push(r.url()); });
    await page.goto('/');
    await gotoChapter(page, 'private-viewing');
    const next = page.getByRole('button', { name: /^Continue/ });
    await next.click(); // step 1 empty: name + email
    const summary = page.getByRole('alert').filter({ hasText: 'Please review' });
    await expect(summary).toBeFocused();
    await expect(summary).toContainText('2 fields');
    await expect(page.getByLabel(/Full name/)).toHaveAttribute('aria-invalid', 'true');

    await page.getByLabel(/Full name/).fill('Alex Rivera');
    await page.getByLabel(/^Email/).fill('not-an-email');
    await page.getByLabel(/^Email/).blur();
    await expect(page.locator('p[id$="-email-error"]')).toContainText('Enter an email address like');
    await page.getByLabel(/^Email/).fill('alex@example.com');
    await next.click(); // -> step 2
    await expect(page.getByText('Step 2 of 3')).toBeVisible();
    await expect(page.getByLabel(/Preferred window/)).toBeFocused();
    await page.getByLabel(/Preferred window/).selectOption('weekday-morning');
    await page.getByLabel('In person at the residence').check();
    await next.click(); // -> step 3
    await expect(page.getByText('Step 3 of 3')).toBeVisible();
    const submit = page.getByRole('button', { name: /Request a private viewing/ });
    await submit.click(); // consent missing
    await expect(summary).toContainText('one field');
    await page.getByLabel(/I understand this is a demonstration/).check();
    await submit.click();

    const success = page.getByRole('status').filter({ hasText: 'Demonstration only' });
    await expect(success).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Thank you, Alex.' })).toBeFocused();
    expect(posts).toEqual([]); // nothing transmitted
    expect(page.url()).not.toContain('alex'); // nothing placed in the URL
    const stored = await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length);
    expect(stored).toBe(0);
    await page.getByRole('button', { name: 'Start over' }).click();
    await expect(page.getByLabel(/Full name/)).toHaveValue('');
  });

  test('crafted details: macro opens a detail viewer and Escape returns focus', async ({ page }) => {
    await page.goto('/');
    await gotoChapter(page, 'crafted-details');
    const opener = page.getByRole('button', { name: 'View Smoked walnut in detail' });
    await opener.scrollIntoViewIfNeeded();
    await opener.click();
    const viewer = page.getByRole('dialog', { name: 'Smoked walnut' });
    await expect(viewer).toBeVisible();
    await expect(viewer.getByRole('button', { name: 'Close detail' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('preloader leaves the page usable and hands over to the hero', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('is-loading')), { timeout: 8000 }).toBe(false);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __aetherPreloaded?: boolean }).__aetherPreloaded)).toBe(true);
    await expect(page.getByRole('link', { name: /Explore the residence/ })).toBeVisible();
  });

  test('light: dragging the sun to the west and swiping the photo change the study', async ({ page, isMobile }) => {
    await page.goto('/');
    await gotoChapter(page, 'art-of-light');
    await page.waitForTimeout(1500);
    if (!isMobile) {
      const box = await page.locator('#art-of-light svg[role="img"]').boundingBox();
      const sun = await page.locator('#art-of-light svg[role="img"] g').last().boundingBox();
      await page.mouse.move(sun!.x + sun!.width / 2, sun!.y + sun!.height / 2);
      await page.mouse.down();
      await page.mouse.move(box!.x + box!.width * 0.75, box!.y + box!.height * 0.1, { steps: 8 });
      await page.mouse.move(box!.x + box!.width * 0.95, box!.y + box!.height * 0.82, { steps: 8 });
      await page.mouse.up();
      await expect(page.getByRole('radio', { name: /Morning/ })).toHaveAttribute('aria-checked', 'true', { timeout: 4000 });
    }
    await page.waitForTimeout(1800);
    const swipe = page.locator('#art-of-light [data-cursor="Swipe"]');
    await swipe.scrollIntoViewIfNeeded();
    const frame = await swipe.boundingBox();
    const startRadio = await page.getByRole('radio', { checked: true }).innerText();
    const y = frame!.y + frame!.height / 2;
    const [x0, x1] = [frame!.x + frame!.width * 0.8, frame!.x + frame!.width * 0.2];
    if (isMobile) {
      // Real touch sequence through CDP (Playwright has no swipe helper).
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
      for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / 10, y }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.mouse.move(x0, y);
      await page.mouse.down();
      await page.mouse.move(x1, y, { steps: 10 });
      await page.mouse.up();
    }
    await expect.poll(async () => page.getByRole('radio', { checked: true }).innerText()).not.toBe(startRadio);
  });

  test('sound toggle is off by default and toggles its pressed state', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: /Sound/ });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  test('light: scrolling the pinned day changes the study, choosing one moves the scroll', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The pinned day scene is desktop only.');
    await page.goto('/');
    await gotoChapter(page, 'art-of-light');
    const group = page.getByRole('radiogroup', { name: 'Light study' });
    await expect(group.getByRole('radio', { name: /Golden hour/ })).toHaveAttribute('aria-checked', 'true');
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 1300);
    await expect(group.getByRole('radio', { name: /Blue hour/ })).toHaveAttribute('aria-checked', 'true', { timeout: 8000 });
    const before = await page.evaluate(() => scrollY);
    await group.getByRole('radio', { name: /Night/ }).click();
    await expect(group.getByRole('radio', { name: /Night/ })).toHaveAttribute('aria-checked', 'true');
    await expect.poll(() => page.evaluate(() => scrollY), { timeout: 5000 }).toBeGreaterThan(before);
  });

  test('interiors carousel on compact screens', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Desktop with motion uses the pinned stage.');
    await page.goto('/');
    await gotoChapter(page, 'beyond-the-walls');
    const next = page.getByRole('button', { name: 'Next scene' });
    await next.scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Previous scene' })).toBeDisabled();
    await next.click();
    await expect(page.getByRole('button', { name: 'Show Kitchen & dining' })).toHaveAttribute('aria-current', 'true');
    await page.getByRole('button', { name: 'Show West suite' }).click();
    await expect(next).toBeDisabled();
  });

  test('privacy notice is reachable', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.getByRole('heading', { level: 1, name: 'Nothing leaves this page.' })).toBeVisible();
  });

  test('axe: no serious or critical WCAG A/AA violations', async ({ page }) => {
    await page.goto('/');
    for (const id of ['form-and-space', 'beyond-the-walls', 'art-of-light', 'crafted-details', 'explore', 'private-viewing']) await gotoChapter(page, id);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(3500);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    if (serious.length) console.log(JSON.stringify(serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target).slice(0, 5) })), null, 2));
    expect(serious).toEqual([]);
  });
});

test.describe('fallbacks', () => {
  test('reduced motion: hero copy visible immediately and interiors stacked', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Explore the residence/ })).toBeVisible();
    const cls = await page.evaluate(() => document.documentElement.className);
    expect(cls).not.toContain('motion');
    const pinned = await page.locator('.pin-spacer').count();
    expect(pinned).toBe(0);
    const html = await page.evaluate(() => document.documentElement.className);
    expect(html).not.toContain('lenis-on');
    expect(html).not.toContain('has-cursor');
    await ctx.close();
  });

  test('no JavaScript: every chapter and its main image render', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#arrival img')).toBeVisible();
    for (const id of ['form-and-space', 'beyond-the-walls', 'art-of-light', 'crafted-details', 'explore', 'private-viewing']) {
      await expect(page.locator(`#${id} h2`)).toBeVisible();
    }
    await expect(page.locator('#explore-detail')).toContainText('Living');
    await expect(page.getByRole('button', { name: /Request a private viewing/ }).last()).toBeDisabled();
    await ctx.close();
  });
});
