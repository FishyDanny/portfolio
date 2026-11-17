import { expect, test, type Page } from '@playwright/test';

async function sceneOn(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
}

async function scrollStoryTo(page: Page, share: number): Promise<void> {
  await page.evaluate((s) => {
    const story = document.getElementById('story')!;
    const top = story.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + s * story.offsetHeight - window.innerHeight / 2, behavior: 'instant' });
  }, share);
  await page.waitForTimeout(400);
}

const visibleNodeLabels = (page: Page): Promise<number> =>
  page.evaluate(
    () => [...document.querySelectorAll<HTMLElement>('#scene-canvas .node-label')].filter((el) => Number(getComputedStyle(el).opacity) > 0.05 && getComputedStyle(el.parentElement!).opacity !== '0').length,
  );

test('story captions stand alone, with no eyebrow label above them', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#story .cluster-name')).toHaveCount(0);
});

test('orange is kept for live signal: skill group headings are not orange', async ({ page }) => {
  await page.goto('/');
  const colour = await page.locator('#skills h3').first().evaluate((el) => getComputedStyle(el).color);
  expect(colour).not.toBe('rgb(255, 148, 71)');
});

test('focus rings on the violet sections use the light focus colour', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('[data-skill-id] button').first();
  await button.focus();
  const outline = await button.evaluate((el) => getComputedStyle(el).outlineColor);
  expect(outline).toBe('rgb(255, 178, 122)');
  const link = page.locator('#contact a').first();
  await link.focus();
  expect(await link.evaluate((el) => getComputedStyle(el).outlineColor)).toBe('rgb(255, 178, 122)');
});

test('the map hides its labels behind the skills list', async ({ page }) => {
  await sceneOn(page);
  await page.locator('#skills h3').first().scrollIntoViewIfNeeded();
  await expect(page.locator('html')).toHaveAttribute('data-scene-dim', '');
  await expect.poll(() => visibleNodeLabels(page)).toBe(0);
});

test.describe('on a phone', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'phone only');
  });

  test('the story shows cluster names but not every skill label under the captions', async ({ page }) => {
    await sceneOn(page);
    await scrollStoryTo(page, 0.5);
    expect(await visibleNodeLabels(page)).toBe(0);
  });

  test('the hero pipeline sits behind the type, clear of the photo row and the button', async ({ page }) => {
    await sceneOn(page);
    await page.waitForTimeout(800);
    const result = await page.evaluate(() => {
      const ids = ['youtube', 'meta', 'tiktok', 'n8n', 'store', 'crm', 'portal', 'dashboard'];
      const points = ids.map((id) => window.__scene!.screenOf!(id)!);
      const thesis = [...document.querySelectorAll('p')].find((p) => p.textContent === 'i make systems talk.')!.getBoundingClientRect();
      const who = document.querySelector('img[data-photo="headshot"]')!.getBoundingClientRect();
      return { lowest: Math.max(...points.map((p) => p.y)), highest: Math.min(...points.map((p) => p.y)), thesisTop: thesis.top, whoTop: who.top };
    });
    expect(result.highest).toBeGreaterThan(result.thesisTop - 40);
    expect(result.lowest).toBeLessThan(result.whoTop);
    expect(await visibleNodeLabels(page)).toBe(0);
  });
});

test('the hero white fades with the page as it sinks into the tank', async ({ page }, info) => {
  test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  await sceneOn(page);
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.9, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.__scene!.ground!())).toBeGreaterThan(0.95);
  const veil = await page.evaluate(() => Number(getComputedStyle(document.querySelector('.hero')!, '::before').opacity));
  expect(veil).toBeLessThan(0.1);
});
