import { expect, test, type Page } from '@playwright/test';

async function sceneOn(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
}

const firingIndex = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const f = window.__scene!.firing();
    return f.cycle * 100 + f.edgeIndex;
  });

async function expectFallback(page: Page, errors: string[]): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'off', { timeout: 8_000 });
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await expect(page.locator('.map-svg')).toBeVisible();
  // Every proof is still reachable without the 3D scene: one press on the switchboard,
  // or in plain view on the phone ledger.
  if ((await page.locator('#skills').getAttribute('data-layout')) === 'board') {
    await expect(page.locator('[data-skill-id] button')).toHaveCount(33);
    await page.locator('[data-skill-id="n8n"] button').click();
    await expect(page.locator('#skills .readout')).toContainText('Moved Zapier workflows at an Australian tax practice to self-hosted n8n.');
  } else {
    await expect(page.locator('#skills .ledger').getByText('Moved Zapier workflows at an Australian tax practice to self-hosted n8n.')).toBeVisible();
  }
  const tankBackground = await page.locator('#skills').evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(tankBackground).not.toBe('rgba(0, 0, 0, 0)');
  expect(errors).toEqual([]);
}

test.describe('with WebGL', () => {
  test.beforeEach(({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  });

  test('the pause control stops and restarts all motion', async ({ page }) => {
    await sceneOn(page);
    const pause = page.getByRole('button', { name: 'Pause motion' });
    await expect(pause).toBeVisible();
    await expect(pause).toHaveAttribute('aria-pressed', 'false');
    await pause.click();
    await expect(pause).toHaveAttribute('aria-pressed', 'true');
    const held = await firingIndex(page);
    await page.waitForTimeout(2000);
    expect(await firingIndex(page)).toBe(held);
    await pause.click();
    await page.waitForTimeout(2000);
    expect(await firingIndex(page)).not.toBe(held);
  });

  test('falls back to the still map when the scene fails to download', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/SceneRoot[^/]*\.js/, (route) => route.abort());
    await page.goto('/');
    await expectFallback(page, errors);
  });
});

test('falls back to the still map when the scene script never starts', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/(SceneShell|client)[^/]*\.js/, (route) => route.abort());
  await page.goto('/');
  await expectFallback(page, errors);
});

test.describe('with reduced motion', () => {
  test.beforeEach(({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  });
  test.use({ reducedMotion: 'reduce' });

  test('holds the scene still', async ({ page }) => {
    await sceneOn(page);
    expect(await page.evaluate(() => window.__scene!.get().reducedMotion)).toBe(true);
    const canvas = page.locator('#scene-canvas canvas');
    await page.waitForTimeout(500);
    const first = await canvas.screenshot();
    const firing = await firingIndex(page);
    await page.waitForTimeout(1000);
    const second = await canvas.screenshot();
    expect(await firingIndex(page)).toBe(firing);
    expect(second.equals(first)).toBe(true);
  });
});

test.describe('without WebGL', () => {
  test.beforeEach(({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name !== 'no-webgl', 'runs in the no-webgl project only');
  });

  test('shows the still map and every proof line', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expectFallback(page, errors);
    await expect(page.getByRole('button', { name: 'Pause motion' })).toHaveCount(0);
  });
});
