import { expect, test, type Page } from '@playwright/test';
import { skills } from '../../src/data/skills';

async function sceneOn(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
}

/** Scrolls within the hero, where the backdrop is still on screen and drawing. */
async function scrollHeroTo(page: Page, share: number): Promise<void> {
  await page.evaluate((s) => {
    const hero = document.getElementById('top')!;
    window.scrollTo({ top: s * (hero.offsetHeight - 80), behavior: 'instant' });
  }, share);
  await page.waitForTimeout(300);
}

const sceneTime = (page: Page): Promise<number> => page.evaluate(() => window.__scene!.time!());

test.describe('scene robustness', () => {
  test.beforeEach(({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  });

  test('paused, the backdrop holds still as the visitor scrolls', async ({ page }) => {
    await sceneOn(page);
    await page.getByRole('button', { name: 'Pause motion' }).click();
    const held = await sceneTime(page);
    await scrollHeroTo(page, 0.3);
    await scrollHeroTo(page, 0.6);
    await page.waitForTimeout(500);
    expect(await sceneTime(page)).toBe(held);
  });

  test('falls back to the still map if the WebGL context is lost', async ({ page }) => {
    await sceneOn(page);
    await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('#scene-canvas canvas')!;
      const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext;
      gl.getExtension('WEBGL_lose_context')!.loseContext();
    });
    await expect(page.locator('html')).toHaveAttribute('data-scene', 'off', { timeout: 6000 });
    await page.locator('#skills').scrollIntoViewIfNeeded();
    await expect(page.locator('.map-svg')).toBeVisible();
  });
});

test.describe('reduced motion while scrolling', () => {
  test.use({ reducedMotion: 'reduce' });
  test.beforeEach(({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  });

  test('scene time does not advance as the visitor scrolls', async ({ page }) => {
    await sceneOn(page);
    const start = await sceneTime(page);
    for (const share of [0.1, 0.3, 0.5, 0.7, 0.9]) await scrollHeroTo(page, share);
    expect(await sceneTime(page)).toBe(start);
  });
});

test('no rendered sentence states which way the social platform integrations ran', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('body').innerText();
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => /\b(YouTube|Meta|TikTok)\b/.test(s));
  for (const sentence of sentences) {
    expect(sentence, sentence).not.toMatch(/\b(pull|pulls|pulled|feed|feeds|feeding|posted to|published to)\b/i);
    expect(sentence, sentence).not.toMatch(/\b(YouTube|Meta|TikTok)(\s+\w+)?\s+API\b/);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every proof line and the still map are readable', async ({ page }) => {
    await page.goto('/');
    // Without JavaScript the ledger shows every proof line, each shared line once.
    await expect(page.locator('#skills .ledger .proof:visible')).toHaveCount(new Set(skills.map((s) => s.proof)).size);
    await expect(page.locator('#skills .board')).toBeHidden();
    await page.locator('#skills').scrollIntoViewIfNeeded();
    await expect(page.locator('.map-svg')).toBeVisible();
  });
});
