import { expect, test, type Page } from '@playwright/test';

async function sceneOn(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
}

test('orange is kept for live signal: skill group headings are not orange', async ({ page }) => {
  await page.goto('/');
  const colour = await page.locator('#skills h3').first().evaluate((el) => getComputedStyle(el).color);
  expect(colour).not.toBe('rgb(255, 148, 71)');
});

test('focus rings on the violet sections use the light focus colour', async ({ page, isMobile }) => {
  await page.goto('/');
  if (!isMobile) {
    const button = page.locator('[data-skill-id] button').first();
    await button.focus();
    const outline = await button.evaluate((el) => getComputedStyle(el).outlineColor);
    expect(outline).toBe('rgb(255, 178, 122)');
  }
  const link = page.locator('#contact a').first();
  await link.focus();
  expect(await link.evaluate((el) => getComputedStyle(el).outlineColor)).toBe('rgb(255, 178, 122)');
});

test('the backdrop is wordless and is never a game: no labels and no play mode', async ({ page }, info) => {
  test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  await sceneOn(page);
  await page.waitForTimeout(800);
  await expect(page.locator('#scene-canvas .node-label, #scene-canvas .cluster-label')).toHaveCount(0);
  await expect(page.locator('[data-play-enter]')).toHaveCount(0);
  await expect(page.getByText(/play mode|swim through/i)).toHaveCount(0);
});

test('the scene sits behind the hero only and stops drawing once the hero scrolls away', async ({ page }, info) => {
  test.skip(info.project.name === 'no-webgl', 'needs WebGL');
  await sceneOn(page);
  const box = await page.evaluate(() => {
    const canvas = document.getElementById('scene-canvas')!.getBoundingClientRect();
    const hero = document.getElementById('top')!.getBoundingClientRect();
    const skills = document.getElementById('skills')!.getBoundingClientRect();
    return { canvasBottom: canvas.bottom, heroBottom: hero.bottom, skillsTop: skills.top };
  });
  expect(Math.abs(box.canvasBottom - box.heroBottom)).toBeLessThan(2);
  expect(box.canvasBottom).toBeLessThanOrEqual(box.skillsTop + 1);
  expect(await page.evaluate(() => window.__scene!.get().offscreen)).toBe(false);
  await page.locator('#work').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.__scene!.get().offscreen)).toBe(true);
  const t0 = await page.evaluate(() => window.__scene!.time!());
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__scene!.time!())).toBe(t0);
});

test('the hero is centred: title, subtitle and the three buttons share one centre line', async ({ page }) => {
  await page.goto('/');
  const centres = await page.evaluate(() => {
    const mid = (el: Element): number => {
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    };
    return {
      // The hero, not the window: the page reserves a scrollbar gutter on the right.
      page: mid(document.getElementById('top')!),
      title: mid(document.querySelector('#top h1')!),
      subtitle: mid(document.querySelector('#top .thesis')!),
      actions: mid(document.querySelector('#top .actions')!),
    };
  });
  for (const value of [centres.title, centres.subtitle, centres.actions]) expect(Math.abs(value - centres.page)).toBeLessThan(3);
  await expect(page.locator('#top .actions a')).toHaveText([/See my projects/, /See my skills/, /Download my CV/]);
});

test.describe('the hero title', () => {
  test('is set in Cormorant Garamond italic, as are the subtitle and every section title', async ({ page }) => {
    await page.goto('/');
    const fonts = await page.evaluate(() =>
      [...document.querySelectorAll('#top h1, #top .thesis, main h2, footer h2')].map((el) => {
        const style = getComputedStyle(el);
        return { family: style.fontFamily, style: style.fontStyle };
      }),
    );
    expect(fonts.length).toBeGreaterThanOrEqual(6);
    for (const font of fonts) {
      expect(font.family).toContain('Cormorant Garamond');
      expect(font.style).toBe('italic');
    }
  });

  test('reads as one plain phrase to a screen reader, without the shimmer copy or the dust', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: "hi, i'm danny", exact: true })).toBeVisible();
  });

  test('plays the shimmer once, then hands the colours to the drift without a jump', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#top')).toHaveClass(/go/);
    const handover = await page.evaluate(() => {
      const title = document.querySelector('#top h1')!;
      const animations = title.getAnimations();
      const find = (name: string): CSSAnimation => animations.find((a) => (a as CSSAnimation).animationName === name) as CSSAnimation;
      const opening = find('pearl-in');
      const drift = find('pearl-drift');
      const timing = (a: Animation): ComputedEffectTiming => a.effect!.getComputedTiming();
      const keyframes = (a: Animation): string[] => (a.effect as KeyframeEffect).getKeyframes().map((k) => String(k.backgroundPosition));
      return {
        openingIterations: timing(opening).iterations,
        driftStartsAt: Number(timing(drift).delay),
        openingEndsAt: Number(timing(opening).delay) + Number(timing(opening).duration),
        openingLast: keyframes(opening).at(-1),
        driftFirst: keyframes(drift)[0],
      };
    });
    expect(handover.openingIterations).toBe(1);
    expect(handover.driftStartsAt).toBeCloseTo(handover.openingEndsAt, 0);
    expect(handover.driftFirst).toBe(handover.openingLast);
  });

  test('the shimmer, the wire and the dot share one timing, so they stay level', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#top')).toHaveClass(/go/);
    const timings = await page.evaluate(() => {
      const pick = (el: Element, pseudo?: string): { delay: number; duration: number } => {
        const animation = el.getAnimations({ subtree: true }).find((a) => (pseudo ? (a.effect as KeyframeEffect).pseudoElement === pseudo : (a.effect as KeyframeEffect).target === el))!;
        const t = animation.effect!.getComputedTiming();
        return { delay: Number(t.delay), duration: Number(t.duration) };
      };
      const title = document.querySelector('#top h1')!;
      return [pick(title, '::after'), pick(document.querySelector('#top .wire-fill')!), pick(document.querySelector('#top .wire-dot')!)];
    });
    expect(timings[1]).toEqual(timings[0]);
    expect(timings[2]).toEqual(timings[0]);
  });

  test('holds still when the visitor pauses motion', async ({ page }, info) => {
    test.skip(info.project.name === 'no-webgl', 'the pause control comes with the scene');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
    await page.getByRole('button', { name: 'Pause motion' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-motion-paused', '');
    const states = await page.evaluate(() => document.querySelector('#top h1')!.getAnimations({ subtree: true }).map((a) => a.playState));
    expect(states.length).toBeGreaterThan(0);
    for (const state of states) expect(state).toBe('paused');
  });

  test('rests its drift and dust once the hero is scrolled away, and picks them up again on return', async ({ page }, info) => {
    test.skip(info.project.name === 'no-webgl', 'checked once with the scene on');
    await page.goto('/');
    await expect(page.locator('#top')).toHaveClass(/go/);
    const playStates = (): Promise<string[]> =>
      page.evaluate(() =>
        document
          .querySelector('#top h1')!
          .getAnimations({ subtree: true })
          .filter((a) => a.effect?.getTiming().iterations === Infinity)
          .map((a) => a.playState),
      );
    await page.locator('#work').scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playStates()).every((s) => s === 'paused')).toBe(true);
    expect((await playStates()).length).toBeGreaterThan(0);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(async () => (await playStates()).every((s) => s === 'running')).toBe(true);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('shows the settled colours and dust without any movement', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(600);
      const result = await page.evaluate(() => ({
        running: document.querySelector('#top h1')!.getAnimations({ subtree: true }).length,
        spark: Number(getComputedStyle(document.querySelector('#top .spark')!).opacity),
      }));
      expect(result.running).toBe(0);
      expect(result.spark).toBeGreaterThan(0.5);
    });
  });
});
