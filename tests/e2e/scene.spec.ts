import { expect, test, type Page } from '@playwright/test';

async function sceneReady(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
  await expect(page.locator('#scene-canvas canvas')).toHaveCount(1);
}

test('mounts the 3D scene after the first paint, without shifting the layout', async ({ page }) => {
  await sceneReady(page);
  const timings = await page.evaluate(async () => {
    const lcp = await new Promise<number>((resolve) => {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        resolve(entries[entries.length - 1]!.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    const cls = await new Promise<number>((resolve) => {
      let total = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as PerformanceEntry[] & { value: number; hadRecentInput: boolean }[]) {
          if (!entry.hadRecentInput) total += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
      setTimeout(() => resolve(total), 300);
    });
    const chunk = performance
      .getEntriesByType('resource')
      .find((r) => /SceneRoot[^/]*\.js/.test(r.name)) as PerformanceResourceTiming | undefined;
    return { lcp, cls, chunkEnd: chunk?.responseEnd ?? null };
  });
  expect(timings.chunkEnd, 'the scene chunk should load as its own file').not.toBeNull();
  expect(timings.lcp).toBeLessThan(timings.chunkEnd!);
  expect(timings.cls).toBeLessThan(0.05);
});

test('highlights a skill in the scene when its button gets focus, without scrolling', async ({ page }) => {
  await sceneReady(page);
  await page.locator('#skills').scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  const id = await page.locator('[data-skill-id]').nth(4).getAttribute('data-skill-id');
  await page.locator('[data-skill-id]').nth(4).locator('button').evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
  await expect.poll(() => page.evaluate(() => window.__scene?.get().focusedSkillId)).toBe(id);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test('does not fire a burst of signals after the tab comes back', async ({ page }) => {
  await sceneReady(page);
  const setHidden = (hidden: boolean): Promise<number> =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      document.dispatchEvent(new Event('visibilitychange'));
      return performance.now();
    }, hidden);

  await setHidden(true);
  const before = await page.evaluate(() => window.__scene!.time!());
  await page.waitForTimeout(3000);
  const shownAt = await setHidden(false);
  await page.waitForTimeout(100);
  const { after, readAt } = await page.evaluate(() => ({ after: window.__scene!.time!(), readAt: performance.now() }));

  // Scene time may move on by at most the real time since the tab came back, never by
  // the three seconds it spent hidden (each frame's step is capped, so it can only lag).
  const visibleSeconds = (readAt - shownAt) / 1000;
  expect(after - before).toBeLessThanOrEqual(visibleSeconds + 0.05);
});

test('keeps the skills list on the violet tank, not the white page', async ({ page }) => {
  await sceneReady(page);
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const background = await page.locator('#skills').evaluate((el) => getComputedStyle(el).backgroundColor);
  const [r, g, b, a = 1] = (background.match(/[\d.]+/g) ?? []).map(Number);
  expect({ r, g, b }).toEqual({ r: 23, g: 11, b: 64 });
  expect(a).toBeGreaterThanOrEqual(0.85);
  await expect
    .poll(() => page.locator('#scene-canvas').evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeGreaterThan(0.99);
});
