import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('page content', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('introduces Danny with the headline', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("hi, i'm danny");
    await expect(page.getByText('I make systems talk', { exact: true })).toBeVisible();
  });

  test('shows the headshot with alt text and fixed dimensions', async ({ page }) => {
    const photo = page.locator('img[data-photo="about"]').first();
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
  test('features five projects, each with a screenshot and alt text', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#work .feature h3')).toHaveText(['Seeker', 'Minishift', 'Duopolis', 'Campsite Studios', 'RetireMate']);
    const shots = page.locator('#work .feature img');
    await expect(shots).toHaveCount(5);
    for (const alt of await shots.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt') ?? ''))) expect(alt.length).toBeGreaterThan(10);
    await expect(page.locator('#work .feature').filter({ hasText: 'Duopolis' })).toContainText('Built at Duo Tax');
    await expect(page.locator('#work .feature').filter({ hasText: 'Seeker' })).toContainText('demo data');
  });

  test('links Seeker to its public demo on Campsite Studios', async ({ page }) => {
    await page.goto('/');
    const seeker = page.locator('#work .feature').filter({ has: page.locator('h3', { hasText: /^Seeker$/ }) });
    await expect(seeker.getByRole('link', { name: /Watch the two-minute demo/ })).toHaveAttribute('href', 'https://campsitestudios.net/projects#seeker');
  });

  test('has no list of smaller products, and links Minishift to Campsite Studios', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#work .more')).toHaveCount(0);
    await expect(page.locator('#work').getByText("more i've shipped")).toHaveCount(0);
    const minishift = page.locator('#work .feature').filter({ has: page.locator('h3', { hasText: /^Minishift$/ }) });
    await expect(minishift.locator('a.visit')).toHaveAttribute('href', 'https://minishift.campsitestudios.net');
    await expect(page.locator('#work a[href*="s72-minishift"]')).toHaveCount(0);
  });
});

test('about me is his pitch: UNSW, Duo Tax, Koala Living, Sydney, available now, all in the past tense', async ({ page }) => {
  await page.goto('/');
  const about = page.locator('#about');
  await expect(about).toContainText('graduated from UNSW in December 2025');
  await expect(about).toContainText('software engineer at Duo Tax, from June to August 2026');
  await expect(about).toContainText('Technology and Operations Coordinator at Koala Living, from November 2025 to May 2026');
  await expect(about).toContainText('available to start now');
  // Both roles have ended; nothing may read as a current job, and Koala Living keeps the title he chose.
  await expect(about).not.toContainText(/(currently|I am a|I work at|Warehouse Receiver)/i);
});

test('offers the CV as a PDF from the hero and the contact section', async ({ page, request }) => {
  await page.goto('/');
  const hero = page.locator('#top a[href="/danny-li-cv.pdf"]');
  await expect(hero).toBeVisible();
  await expect(hero).toContainText('Download my CV');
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
