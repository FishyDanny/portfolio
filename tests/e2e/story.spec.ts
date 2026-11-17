import { expect, test, type Page } from '@playwright/test';

interface StepAtCentre {
  step: string | null;
  cluster: number | null;
  stage: string | undefined;
  clusterIndex: number | undefined;
}

async function open(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });
}

/** Scrolls so the viewport centre sits `share` of the way through the story section. */
async function scrollStoryTo(page: Page, share: number): Promise<void> {
  await page.evaluate((s) => {
    const story = document.getElementById('story')!;
    const top = story.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + s * story.offsetHeight - window.innerHeight / 2, behavior: 'instant' });
  }, share);
  await page.waitForTimeout(250);
}

async function stepAtCentre(page: Page): Promise<StepAtCentre> {
  return page.evaluate(() => {
    const middle = window.innerHeight / 2;
    const step = [...document.querySelectorAll<HTMLElement>('[data-story-step]')].find((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= middle && r.bottom >= middle;
    });
    const state = window.__scene?.get();
    return {
      step: step?.dataset.storyStep ?? null,
      cluster: step?.dataset.clusterIndex ? Number(step.dataset.clusterIndex) : null,
      stage: state?.stage,
      clusterIndex: state?.clusterIndex,
    };
  });
}

function expectInStep(at: StepAtCentre): void {
  expect(at.step).not.toBeNull();
  if (at.step === 'clusters') {
    expect(at.stage).toBe('clusters');
  } else {
    expect(at.stage).toBe(at.step);
  }
}

test('the caption on screen matches the stage the scene shows', async ({ page }) => {
  await open(page);
  await scrollStoryTo(page, 0.1);
  const early = await stepAtCentre(page);
  expect(early.step).toBe('pullback');
  expectInStep(early);

  await scrollStoryTo(page, 0.5);
  const middle = await stepAtCentre(page);
  expect(middle.step).toBe('clusters');
  expectInStep(middle);

  await scrollStoryTo(page, 0.95);
  const late = await stepAtCentre(page);
  expect(late.step).toBe('map');
  expectInStep(late);
});

test('stays in step after a resize in the middle of the story', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await scrollStoryTo(page, 0.5);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await page.waitForTimeout(200);
  expectInStep(await stepAtCentre(page));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the same captions and moves the camera without a tween', async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => window.__scene?.get().reducedMotion)).toBe(true);
    await scrollStoryTo(page, 0.5);
    expectInStep(await stepAtCentre(page));
    await page.waitForTimeout(50);
    const gap = await page.evaluate(() => window.__scene?.cameraGap?.() ?? Number.NaN);
    expect(gap).toBeLessThan(0.01);
  });
});

test('keeps the story short, with steps sized to the scene bands', async ({ page }) => {
  await page.goto('/');
  const layout = await page.evaluate(() => {
    const story = document.getElementById('story')!;
    const steps = [...story.querySelectorAll<HTMLElement>('[data-story-step]')];
    const top = story.getBoundingClientRect().top;
    return {
      screens: story.offsetHeight / window.innerHeight,
      ends: steps.map((s) => (s.getBoundingClientRect().bottom - top) / story.offsetHeight),
    };
  });
  expect(layout.screens).toBeLessThan(4);
  expect(layout.ends.length).toBe(3);
  expect(layout.ends[0]).toBeCloseTo(1 / 3, 2);
  expect(layout.ends[1]).toBeCloseTo(0.75, 2);
});
