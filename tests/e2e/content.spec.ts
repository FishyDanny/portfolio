import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('page content', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('introduces Danny with the headline', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Danny Li');
    await expect(page.getByText('i make systems talk.')).toBeVisible();
  });

  test('shows the headshot with alt text and fixed dimensions', async ({ page }) => {
    const photo = page.locator('img[data-photo="headshot"]').first();
    await expect(photo).toHaveAttribute('alt', /.+/);
    await expect(photo).toHaveAttribute('width', /\d+/);
    await expect(photo).toHaveAttribute('height', /\d+/);
  });

  test('lists all 33 skills under 7 cluster headings', async ({ page }) => {
    await expect(page.locator('[data-skill-id]')).toHaveCount(33);
    await expect(page.locator('#skills h3')).toHaveCount(7);
  });

  test('reveals a skill proof line when its button is pressed', async ({ page }) => {
    const item = page.locator('[data-skill-id="n8n"]');
    const proof = item.getByText("Moved Duo Tax's Zapier workflows to self-hosted n8n.");
    await expect(proof).toBeHidden();
    await item.getByRole('button').click();
    await expect(proof).toBeVisible();
    await expect(item.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  test('gives public contact details only', async ({ page }) => {
    await expect(page.locator('a[href="mailto:dannyliworking@gmail.com"]').first()).toBeVisible();
    await expect(page.locator('a[href*="linkedin.com/in/dannyxyli"]').first()).toBeAttached();
    await expect(page.locator('a[href*="github.com/FishyDanny"]').first()).toBeAttached();
    await expect(page.locator('a[href*="campsitestudios.net"]').first()).toBeAttached();
    const text = await page.locator('body').innerText();
    // No phone number or street address, ever: only email and profile links are public.
    expect(text).not.toMatch(/\b04\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/);
    expect(text).not.toMatch(/\b\d+\s+[A-Z][a-z]+\s+(Ave|Avenue|St|Street|Rd|Road)\b/);
  });

  test('hides only the canvas from assistive technology', async ({ page }) => {
    await expect(page.locator('#scene-canvas')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#scene-ui')).not.toHaveAttribute('aria-hidden', 'true');
  });

  test('has no serious or critical accessibility violations', async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});

test('does not scroll sideways at 320 px wide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe('work section', () => {
  test('features four projects, each with a screenshot and alt text', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#work .feature h3')).toHaveText(['Seeker', 'Minishift', 'Duopolis', 'Campsite Studios']);
    const shots = page.locator('#work .feature img');
    await expect(shots).toHaveCount(4);
    for (const alt of await shots.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt') ?? ''))) expect(alt.length).toBeGreaterThan(10);
    await expect(page.locator('#work .feature').filter({ hasText: 'Duopolis' })).toContainText('Built at Duo Tax');
    await expect(page.locator('#work .feature').filter({ hasText: 'Seeker' })).toContainText('demo data');
  });

  test('lists eight more products with links and thumbnails', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#work .more li')).toHaveCount(8);
    await expect(page.locator('#work .more li a[href^="https://"]')).toHaveCount(8);
    await expect(page.locator('#work .more img')).toHaveCount(8);
  });
});

test('offers the CV as a PDF from the hero and the contact section', async ({ page, request }) => {
  await page.goto('/');
  const hero = page.locator('#top a[href="/danny-li-cv.pdf"]');
  await expect(hero).toBeVisible();
  await expect(hero).toContainText('Download CV');
  await expect(page.locator('#contact a[href="/danny-li-cv.pdf"]')).toHaveCount(1);
  const response = await request.get('/danny-li-cv.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('pdf');
});

test('declares its canonical address and a share card', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://danny.campsitestudios.net/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Danny Li/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/danny\.campsitestudios\.net\//);
});
