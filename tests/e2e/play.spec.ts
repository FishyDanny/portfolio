import { expect, test, type Page } from '@playwright/test';

async function open(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
}

async function enterPlay(page: Page): Promise<void> {
  const button = page.getByRole('button', { name: 'Play mode' });
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.__scene?.get().mode)).toBe('play');
}

const fishPosition = (page: Page): Promise<{ x: number; y: number } | null> =>
  page.evaluate(() => window.__scene?.fish?.() ?? null);

test.describe('desktop play mode', () => {
  test.skip(({ isMobile }) => isMobile, 'covered by the touch tests');

  test('enters, steers with the keyboard, shows proof and exits with Escape', async ({ page }) => {
    await open(page);
    await enterPlay(page);
    const exit = page.getByRole('button', { name: 'Exit play mode' });
    await expect(exit).toBeVisible();
    await expect(exit).toBeFocused();

    const before = await fishPosition(page);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1500);
    await page.keyboard.up('ArrowRight');
    const after = await fishPosition(page);
    expect(after!.x).toBeGreaterThan(before!.x + 0.5);

    await page.evaluate(() => {
      const p = window.__scene!.positionOf!('n8n')!;
      window.__scene!.moveFish!(p.x, p.y);
    });
    await expect(page.locator('[data-proof-card]')).toContainText("Moved Duo Tax's Zapier workflows to self-hosted n8n.");

    await page.keyboard.press('Escape');
    await expect.poll(() => page.evaluate(() => window.__scene?.get().mode)).toBe('story');
    await expect(page.getByRole('button', { name: 'Play mode' })).toBeFocused();
  });
});

test.describe('touch and page takeover', () => {
  test('only takes over the page while play mode is on', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await open(page);
    const style = (): Promise<{ pointer: string; touch: string; overflow: string; inert: boolean }> =>
      page.evaluate(() => {
        const canvas = getComputedStyle(document.getElementById('scene-canvas')!);
        return {
          pointer: canvas.pointerEvents,
          touch: canvas.touchAction,
          overflow: getComputedStyle(document.documentElement).overflow,
          inert: document.querySelector('main')!.inert,
        };
      });
    expect(await style()).toMatchObject({ pointer: 'none', inert: false });

    await enterPlay(page);
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(await style()).toMatchObject({ pointer: 'auto', touch: 'none', overflow: 'hidden', inert: true });

    const before = await fishPosition(page);
    await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('#scene-canvas canvas')!;
      const r = canvas.getBoundingClientRect();
      const fire = (type: string, x: number, y: number): void => {
        canvas.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerType: 'touch', bubbles: true, isPrimary: true }));
      };
      fire('pointerdown', r.left + r.width * 0.9, r.top + r.height * 0.2);
      fire('pointermove', r.left + r.width * 0.9, r.top + r.height * 0.2);
    });
    await page.waitForTimeout(1200);
    const after = await fishPosition(page);
    expect(Math.hypot(after!.x - before!.x, after!.y - before!.y)).toBeGreaterThan(0.5);

    await page.getByRole('button', { name: 'Exit play mode' }).click();
    await expect.poll(() => page.evaluate(() => window.__scene?.get().mode)).toBe('story');
    expect(await style()).toMatchObject({ pointer: 'none', inert: false });
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  });
});

test.describe('play mode with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('steps through skills with buttons instead of free swimming', async ({ page }) => {
    await open(page);
    await enterPlay(page);
    const next = page.getByRole('button', { name: 'Next skill' });
    await expect(next).toBeVisible();
    await next.click();
    const card = page.locator('[data-proof-card]');
    await expect(card).not.toBeEmpty();
    const first = (await card.textContent()) ?? '';
    await next.click();
    await expect(card).not.toHaveText(first);
    await page.getByRole('button', { name: 'Previous skill' }).click();
    await expect(card).toHaveText(first);
  });
});
