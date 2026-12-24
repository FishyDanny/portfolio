import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import playwrightConfig from '../../playwright.config';

const ROUTES = [
  '/',
  '/seeker',
  '/minishift',
  '/super-compare',
  '/privacy',
  '/accessibility',
  '/zzz-nope',
] as const;

async function tabTo(page: Page, target: Locator, maxTabs = 60): Promise<void> {
  for (let step = 0; step < maxTabs; step += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => document.activeElement === element)) {
      return;
    }
  }
  throw new Error(`Tab navigation did not reach target within ${maxTabs} presses`);
}

test('all routes have zero horizontal overflow and zero serious or critical axe violations', async ({ page }) => {
  for (const route of ROUTES) {
    const response = await page.goto(route);
    const expectedStatus = route === '/zzz-nope' ? 404 : 200;
    expect(response?.status(), `expected HTTP ${expectedStatus} on ${route}`).toBe(expectedStatus);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow detected on ${route}`).toBeLessThanOrEqual(0);

    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    expect(
      serious.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`),
      `serious or critical axe violations on ${route}`,
    ).toEqual([]);
  }
});

test('keyboard-only walkthrough downloads CV, opens and closes work dialog, navigates switchboard, and reaches contact', async ({
  page,
}) => {
  await page.goto('/');

  // 1. Tab to the hero CV download link and trigger download via Enter.
  const cvLink = page.locator('#top a[href="/danny-li-cv.pdf"]');
  await tabTo(page, cvLink, 30);
  await expect(cvLink).toBeFocused();
  await expect(cvLink).toBeVisible();
  await expect(cvLink).toHaveAttribute('download', '');

  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
  expect(download.suggestedFilename()).toBe('danny-li-cv.pdf');

  // 2. Tab to the Seeker demo button, open with Enter, verify Close focus, and restore focus on Escape.
  const seekerButton = page.getByRole('button', { name: /^Watch the Seeker demo/ });
  await tabTo(page, seekerButton, 30);
  await expect(seekerButton).toBeFocused();
  await page.keyboard.press('Enter');

  const seekerDialog = page.locator('#project-seeker');
  await expect(seekerDialog).toBeVisible();
  await expect(seekerDialog.getByRole('button', { name: 'Close' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(seekerDialog).toBeHidden();
  await expect(seekerButton).toBeFocused();

  // 3. On wide viewports (>= 64rem), Tab into the skills switchboard, use ArrowRight, and Tab out.
  const width = page.viewportSize()?.width ?? 0;
  if (width >= 1024) {
    await expect(page.locator('#skills')).toHaveAttribute('data-layout', 'board');
    const boardButtons = page.locator('#skills .board button');
    const firstSkill = boardButtons.first();
    const secondSkill = boardButtons.nth(1);

    await tabTo(page, firstSkill, 40);
    await expect(firstSkill).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(secondSkill).toBeFocused();
    await expect(secondSkill).toHaveAttribute('aria-pressed', 'true');
    await expect(firstSkill).toHaveAttribute('aria-pressed', 'false');

    await page.keyboard.press('Tab');
    const exitedBoard = await page.evaluate(
      () => document.activeElement?.closest('#skills .board') === null,
    );
    expect(exitedBoard, 'expected Tab to exit #skills .board').toBe(true);
  }

  // 4. Tab to the contact email link and verify focus and visibility.
  const contactEmail = page.locator('#contact a[href="mailto:dannyliworking@gmail.com"]');
  await tabTo(page, contactEmail, 40);
  await expect(contactEmail).toBeFocused();
  await expect(contactEmail).toBeVisible();
});

test('works with WebGL disabled by showing the still SVG map and keeping skills readable', async ({ page }) => {
  await page.addInitScript(() => {
    const descriptor = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext');
    const originalGetContext = descriptor?.value as
      | ((this: HTMLCanvasElement, contextId: string, ...args: unknown[]) => RenderingContext | null)
      | undefined;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value(this: HTMLCanvasElement, contextId: string, ...args: unknown[]) {
        if (contextId === 'webgl' || contextId === 'webgl2' || contextId === 'experimental-webgl') {
          return null;
        }
        return originalGetContext ? Reflect.apply(originalGetContext, this, [contextId, ...args]) : null;
      },
    });
  });

  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'off', { timeout: 8000 });
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await expect(page.locator('.map-svg')).toBeVisible();
  await expect(page.locator('#skills')).toContainText('Moved Zapier workflows at an Australian tax practice to self-hosted n8n.');
});

test('playwright config defines a 360 px mobile project', () => {
  const projects = playwrightConfig.projects ?? [];
  const has360Project = projects.some((project) => project.use?.viewport?.width === 360);
  expect(has360Project, 'expected a Playwright project with a 360 px viewport width').toBe(true);
});
