import { expect, test } from '@playwright/test';

const PRACTICE_VISIBLE_PATTERN = /\bduo(?:\s*tax)?\b|duopolis/i;
const ABOUT_EMPLOYMENT_LINE = 'Most recently I was a software engineer at Duo Tax, from June to August 2026.';

test.describe('anonymised tax practice', () => {
  test('hides Duo Tax and Duopolis from top, work, skills, and contact sections on /', async ({ page, isMobile }) => {
    await page.goto('/');

    for (const selector of ['#top', '#work', '#skills', '#contact']) {
      const visibleText = await page.locator(selector).innerText();
      expect(visibleText, `${selector} visible text`).not.toMatch(PRACTICE_VISIBLE_PATTERN);
    }

    if (!isMobile) {
      await page.locator('#skills button.source', { hasText: 'Tax practice' }).click();
      const readoutText = await page.locator('#skills .readout').innerText();
      expect(readoutText).not.toMatch(PRACTICE_VISIBLE_PATTERN);
    }
  });

  test('hides Duo Tax and Duopolis from all case study pages', async ({ page }) => {
    for (const path of ['/seeker', '/minishift', '/super-compare']) {
      await page.goto(path);
      const bodyText = await page.locator('body').innerText();
      expect(bodyText, `${path} visible text`).not.toMatch(PRACTICE_VISIBLE_PATTERN);
    }
  });

  test('opens the anonymised project card and dialog without Duo Tax, duopolis, or outbound tax-practice links', async ({ page }) => {
    await page.goto('/');

    const card = page
      .locator('#work .feature')
      .filter({ has: page.locator('h3', { hasText: /^Client platform at a tax practice$/ }) });
    await expect(card).toHaveCount(1);
    await expect(card.locator('a[href^="http"]')).toHaveCount(0);
    await expect(card.locator('a[href*="duopolis"], a[href*="duotax"]')).toHaveCount(0);

    await page.getByRole('button', { name: 'More about Client platform at a tax practice' }).click();
    const dialog = page.locator('#project-duopolis');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('a[href^="http"]')).toHaveCount(0);
    await expect(dialog.locator('a[href*="duopolis"], a[href*="duotax"]')).toHaveCount(0);

    const dialogText = await dialog.innerText();
    expect(dialogText).not.toMatch(PRACTICE_VISIBLE_PATTERN);
  });

  test('keeps only the single employment line in #about without duopolis or other Duo references', async ({ page }) => {
    await page.goto('/');

    const about = page.locator('#about');
    await expect(about).toContainText(ABOUT_EMPLOYMENT_LINE);
    const aboutWithoutEmploymentLine = (await about.innerText()).replace(ABOUT_EMPLOYMENT_LINE, '');
    expect(aboutWithoutEmploymentLine).not.toMatch(PRACTICE_VISIBLE_PATTERN);
  });
});
