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
  await page.waitForTimeout(300);
}

const sceneTime = (page: Page): Promise<number> => page.evaluate(() => window.__scene!.time!());

test.describe('scene robustness', () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  });

  test('paused, the scene still follows the story without anything moving on its own', async ({ page }) => {
    await sceneOn(page);
    await page.getByRole('button', { name: 'Pause motion' }).click();
    const held = await sceneTime(page);
    await scrollStoryTo(page, 0.25);
    await scrollStoryTo(page, 0.5);
    await page.waitForTimeout(500);
    expect(await sceneTime(page)).toBe(held);
    const state = await page.evaluate(() => ({ stage: window.__scene!.get().stage, gap: window.__scene!.cameraGap!(), ground: window.__scene!.ground!() }));
    expect(state.stage).toBe('clusters');
    expect(state.gap).toBeLessThan(0.01);
    expect(state.ground).toBe(1);
  });

  test('paused, play mode still lets the visitor steer and touch skills', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard steering');
    await sceneOn(page);
    await page.getByRole('button', { name: 'Pause motion' }).click();
    const button = page.getByRole('button', { name: 'Play mode' });
    await button.scrollIntoViewIfNeeded();
    await button.click();
    const before = await page.evaluate(() => window.__scene!.fish!()!);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1200);
    await page.keyboard.up('ArrowRight');
    const after = await page.evaluate(() => window.__scene!.fish!()!);
    expect(after.x).toBeGreaterThan(before.x + 0.5);
  });

  test('arrow keys let go when the window loses focus', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard steering');
    await sceneOn(page);
    const button = page.getByRole('button', { name: 'Play mode' });
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(300);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    const atBlur = await page.evaluate(() => window.__scene!.fish!()!);
    await page.waitForTimeout(1000);
    const later = await page.evaluate(() => window.__scene!.fish!()!);
    expect(Math.hypot(later.x - atBlur.x, later.y - atBlur.y)).toBeLessThan(0.6);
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
  test.beforeEach(({}, info) => {
    test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  });

  test('scene time does not advance as the visitor scrolls', async ({ page }) => {
    await sceneOn(page);
    const start = await sceneTime(page);
    for (const share of [0.1, 0.3, 0.5, 0.7, 0.9]) await scrollStoryTo(page, share);
    expect(await sceneTime(page)).toBe(start);
  });
});

test.describe('play mode on a phone', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'phone only');
  });

  test('the pause control stays reachable once a proof card is showing', async ({ page }) => {
    await sceneOn(page);
    const button = page.getByRole('button', { name: 'Play mode' });
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await page.evaluate(() => {
      const p = window.__scene!.positionOf!('n8n')!;
      window.__scene!.moveFish!(p.x, p.y);
    });
    await expect(page.locator('[data-proof-card]')).not.toBeEmpty();
    // The play overlay ignores pointer events, so compare the boxes rather than hit-testing.
    const overlap = await page.evaluate(() => {
      const a = document.querySelector('.motion-toggle')!.getBoundingClientRect();
      const b = document.querySelector('[data-proof-card]')!.getBoundingClientRect();
      return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    });
    expect(overlap).toBe(false);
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
    await expect(page.locator('.proof:visible')).toHaveCount(33);
    await page.locator('#skills').scrollIntoViewIfNeeded();
    await expect(page.locator('.map-svg')).toBeVisible();
    await expect(page.locator('.play-slot')).toBeHidden();
  });
});

test('play mode paints the whole page tank, gutter included', async ({ page }, info) => {
  test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
  const button = page.getByRole('button', { name: 'Play mode' });
  await button.scrollIntoViewIfNeeded();
  await button.click();
  const background = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  expect(background).toBe('rgb(23, 11, 64)');
});
