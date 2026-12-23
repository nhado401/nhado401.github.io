import { test, expect } from '@playwright/test';

const FILES = ['NhaDo_Resume', 'TermProject_Final_NhaDo', 'REVISED_OL_REPORT_NDO46', 'SL_REPORT_NDO46', 'UL_REPORT_NDO46', 'Embedded_ML_System', 'Linear_Regression', 'Leetcode'];
const ORDER = ['hero', 'about', 'att', 'gatech', 'ucla', 'notes', 'life'];

// The section that fills the screen, or "between" when the page rests anywhere else.
const section = page => page.evaluate(() => {
  const top = document.querySelector('[data-nav]').offsetHeight;
  const n = [...document.querySelectorAll('[data-panel]')].find(p => Math.abs(p.getBoundingClientRect().top - top) < 3);
  return n ? n.id || 'hero' : 'between';
});
const hidden = page => page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter(n => {
  const r = n.getBoundingClientRect();
  return r.top > innerHeight * 0.12 && r.bottom < innerHeight * 0.88 && getComputedStyle(n).opacity < 0.99;
}).length);
const open = async (page, path = '/') => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return errors;
};

test('each menu link stops at its own section', async ({ page }) => {
  await open(page);
  for (const [label, id] of [['Notes', 'notes'], ['About', 'about'], ['Experience', 'att'], ['Contact', 'life']]) {
    await page.locator('nav').getByText(label).click();
    await page.waitForTimeout(2200);
    expect(await section(page)).toBe(id);
  }
});

for (const wait of [30, 700, 1400]) {
  test(`Experience stays on AT&T when a finger drifts ${wait} ms after the click`, async ({ page }) => {
    await open(page);
    await page.locator('nav').getByText('Experience').click();
    await page.waitForTimeout(wait);
    for (const d of [2, 3, 2, 1]) { await page.mouse.wheel(0, d); await page.waitForTimeout(16); }
    await page.waitForTimeout(2200);
    expect(await section(page)).toBe('att');
  });
}

test('one scroll moves one section, down and back up, with nothing left hidden', async ({ page }) => {
  const errors = await open(page);
  await page.mouse.move(700, 400);
  for (const id of ORDER.slice(1)) { await page.mouse.wheel(0, 120); await page.waitForTimeout(1900); expect(await section(page)).toBe(id); expect(await hidden(page)).toBe(0); }
  for (const id of ORDER.slice(0, -1).reverse()) { await page.mouse.wheel(0, -120); await page.waitForTimeout(1900); expect(await section(page)).toBe(id); expect(await hidden(page)).toBe(0); }
  expect(errors).toEqual([]);
});

test('a trackpad swipe with its long tail moves one section', async ({ page }) => {
  await open(page);
  await page.mouse.move(700, 400);
  for (let i = 0; i < 45; i++) { await page.mouse.wheel(0, Math.max(1, Math.round(90 * 0.92 ** i))); await page.waitForTimeout(14); }
  await page.waitForTimeout(1500);
  expect(await section(page)).toBe('about');
});

test('the hidden pattern goes UCLA, Georgia Tech, AT&T', async ({ page }) => {
  await open(page);
  for (const name of ['UCLA', 'Georgia Tech', 'AT&T', 'hidden in this noise']) { await page.locator('[data-next]').click(); await expect(page.locator('[data-say]')).toContainText(name); }
});

test('documents slide up, and Close, Esc and Back return to the same place', async ({ page }) => {
  await open(page, '/#notes');
  const y = await page.evaluate(() => scrollY);
  for (const leave of [() => page.getByRole('button', { name: 'Close' }).click(), () => page.keyboard.press('Escape'), () => page.goBack()]) {
    await page.getByRole('link', { name: 'Supervised learning', exact: true }).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.waitForTimeout(700);
    await expect(page.locator('dialog [data-name]')).toHaveText('Supervised learning');
    await leave();
    await expect(page.locator('dialog')).toBeHidden();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(y);
    expect(await section(page)).toBe('notes');
  }
});

test('every document exists and every link has a target', async ({ page, request }) => {
  await open(page);
  const links = await page.locator('a').evaluateAll(a => a.map(n => n.getAttribute('href')));
  for (const f of FILES) {
    expect(links).toContain(`/files/${f}.pdf`);
    const r = await request.get(`/files/${f}.pdf`);
    expect(r.status()).toBe(200);
    expect((await r.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
  for (const h of links.filter(h => h.startsWith('#'))) await expect(page.locator(h)).toHaveCount(1);
});

test('shared section links and old addresses open in the right place', async ({ page }) => {
  for (const [path, id] of [['/#notes', 'notes'], ['/#gatech', 'gatech'], ['/Experience/', 'att'], ['/Project/', 'notes'], ['/My%20Notes/', 'notes'], ['/Saved/', 'hero'], ['/archive/', 'hero']]) {
    await page.goto('about:blank');
    await page.goto(path);
    await expect(page.locator('h1')).toHaveText('Nha Do');
    await expect.poll(() => section(page), { message: path }).toBe(id);
  }
});

test('resizing the window keeps the same section', async ({ page }) => {
  await open(page, '/#ucla');
  await page.setViewportSize({ width: 1300, height: 940 });
  await page.waitForTimeout(600);
  expect(await section(page)).toBe('ucla');
});

test('titles and dates are right', async ({ page }) => {
  await open(page);
  const text = await page.locator('body').innerText();
  for (const t of ['Data & AI Engineer', '2023 – Present', '2025 – Present', '2020 – 2022', 'LeetCode (In Progress)']) expect(text).toContain(t);
  expect(text).not.toMatch(/(?<!& AI )Data Engineer|intern\b/i);
  await expect(page).toHaveTitle('Nha Do | Data & AI Engineer');
});

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('scrolls freely with nothing hidden or cut off', async ({ page }) => {
    const errors = await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const ys of [[...Array(20).keys()], [...Array(20).keys()].reverse()]) for (const i of ys) {
      await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), end * i / 19);
      await expect.poll(() => hidden(page), { timeout: 4000 }).toBe(0);
    }
    expect(errors).toEqual([]);
  });
  test('documents open in a new tab', async ({ page, context }) => {
    await open(page);
    const tab = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Resume' }).click();
    await tab;
    await expect(page.locator('dialog')).toBeHidden();
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce', contextOptions: { reducedMotion: 'reduce' } });
  test('shows everything without movement', async ({ page }) => {
    await open(page);
    expect(await page.locator('[data-reveal]').evaluateAll(a => a.filter(n => getComputedStyle(n).opacity !== '1').length)).toBe(0);
  });
});
