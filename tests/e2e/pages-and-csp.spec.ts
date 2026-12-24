import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SITE_ORIGIN = 'https://danny.campsitestudios.net';
const PHONE_PATTERN = /(?:\+61|0\d)[\s-]?\d/;
const STREET_ADDRESS_PATTERN = /\b\d+\s+\w+\s+(?:Ave|Avenue|St|Street|Rd|Road)\b/i;

const headersFilePath = fileURLToPath(new URL('../../public/_headers', import.meta.url));
const pagesDir = fileURLToPath(new URL('../../src/pages', import.meta.url));

const INDEXABLE_PATHS = readdirSync(pagesDir)
  .filter((file) => file.endsWith('.astro') && file !== '404.astro')
  .map((file) => (file === 'index.astro' ? '/' : `/${file.replace(/\.astro$/, '')}`))
  .sort();

interface CspWindow extends Window {
  __cspViolations?: string[];
}

function readCspFromHeaders(): string {
  const headersText = readFileSync(headersFilePath, 'utf8');
  const match = headersText.match(/^\s*Content-Security-Policy:\s*(.+)$/im);
  if (!match?.[1]) {
    throw new Error('Content-Security-Policy header is missing from public/_headers');
  }
  return match[1].trim();
}

async function attachCspAndErrorTracking(
  page: Page,
  csp: string,
): Promise<{ pageErrors: string[]; consoleErrors: string[] }> {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.addInitScript(() => {
    const cspWindow = window as CspWindow;
    cspWindow.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      cspWindow.__cspViolations?.push(`${event.violatedDirective}: ${event.blockedURI || event.sourceFile}`);
    });
  });

  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') {
      await route.continue();
      return;
    }
    const response = await route.fetch();
    const headers = { ...response.headers() };
    delete headers['content-encoding'];
    delete headers['content-length'];
    headers['content-security-policy'] = csp;
    await route.fulfill({
      status: response.status(),
      headers,
      body: await response.body(),
    });
  });

  return { pageErrors, consoleErrors };
}

test('returns HTTP 404 for unknown paths with an h1 and a visible link home', async ({ page }) => {
  const response = await page.goto('/zzz-nope');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
});

test('serves /sitemap.xml listing every built page, excluding 404, and every loc returns 200', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  const xml = await response.text();

  for (const path of INDEXABLE_PATHS) {
    expect(xml).toContain(`<loc>${SITE_ORIGIN}${path}</loc>`);
  }
  expect(xml).not.toContain('404');

  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? '');
  expect(locs.length).toBe(INDEXABLE_PATHS.length);

  for (const loc of locs) {
    const pathname = new URL(loc).pathname;
    const pageResponse = await request.get(pathname);
    expect(pageResponse.status(), `expected ${pathname} to return 200`).toBe(200);
  }
});

test('every indexable page has unique title, one h1, canonical, description, og:image, and zero serious axe issues', async ({
  page,
  request,
}) => {
  const seenTitles = new Set<string>();

  for (const path of INDEXABLE_PATHS) {
    const response = await page.goto(path);
    expect(response?.status(), `${path} HTTP status`).toBe(200);

    const title = (await page.title()).trim();
    expect(title.length, `${path} title`).toBeGreaterThan(0);
    expect(seenTitles.has(title), `duplicate title "${title}" on ${path}`).toBe(false);
    seenTitles.add(title);

    await expect(page.locator('h1')).toHaveCount(1);

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect((description ?? '').trim().length, `${path} meta description`).toBeGreaterThan(0);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_ORIGIN}${path}`);

    const ogImage = (await page.locator('meta[property="og:image"]').getAttribute('content')) ?? '';
    expect(ogImage.startsWith(`${SITE_ORIGIN}/`), `${path} og:image`).toBe(true);
    const ogResponse = await request.get(new URL(ogImage).pathname);
    expect(ogResponse.status(), `${path} og:image status`).toBe(200);

    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(
      serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
      `${path} axe`,
    ).toEqual([]);
  }
});

test('home page embeds valid Person and WebSite JSON-LD without phone or street address', async ({ page }) => {
  await page.goto('/');
  const ldScripts = page.locator('script[type="application/ld+json"]');
  const count = await ldScripts.count();
  expect(count).toBeGreaterThanOrEqual(1);

  const rawContents: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const text = (await ldScripts.nth(i).textContent()) ?? '';
    rawContents.push(text);
    expect(() => JSON.parse(text) as unknown).not.toThrow();
  }

  const combined = rawContents.join('\n');
  expect(combined).toContain('Person');
  expect(combined).toContain('WebSite');
  expect(combined).toContain('Danny Li');
  expect(combined).not.toMatch(PHONE_PATTERN);
  expect(combined).not.toMatch(STREET_ADDRESS_PATTERN);
});

test('footer links to /privacy and /accessibility and both pages contain required disclosures', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer a[href="/privacy"]')).toBeVisible();
  await expect(page.locator('footer a[href="/accessibility"]')).toBeVisible();

  const privacyResponse = await page.goto('/privacy');
  expect(privacyResponse?.status()).toBe(200);
  const privacyText = await page.locator('main').innerText();
  expect(privacyText).toMatch(/no cookies/i);
  expect(privacyText).toContain('Do Not Track');
  expect(privacyText).toContain('Danny Li, a sole trader in Australia');
  expect(privacyText).toMatch(/salted/i);
  expect(privacyText).toMatch(/hash/i);
  expect(privacyText).toMatch(/hour/i);

  const accessibilityResponse = await page.goto('/accessibility');
  expect(accessibilityResponse?.status()).toBe(200);
  const accessibilityText = await page.locator('main').innerText();
  expect(accessibilityText).toContain('dannyliworking@gmail.com');
});

test('enforces public/_headers CSP across all pages (including 404) with zero violations or console errors', async ({
  page,
}) => {
  const csp = readCspFromHeaders();
  const { pageErrors, consoleErrors } = await attachCspAndErrorTracking(page, csp);

  for (const path of INDEXABLE_PATHS) {
    const response = await page.goto(path);
    expect(response?.status(), `CSP check for ${path}`).toBe(200);
    const violations = await page.evaluate(() => (window as CspWindow).__cspViolations ?? []);
    expect(violations, `CSP violations on ${path}`).toEqual([]);
  }

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);

  const notFoundResponse = await page.goto('/zzz-nope');
  expect(notFoundResponse?.status()).toBe(404);
  const notFoundViolations = await page.evaluate(() => (window as CspWindow).__cspViolations ?? []);
  expect(notFoundViolations, 'CSP violations on /zzz-nope').toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors.filter((msg) => !msg.includes('status of 404'))).toEqual([]);
});

test('mounts the 3D WebGL scene under public/_headers CSP with zero violations or console errors', async ({ page }) => {
  const csp = readCspFromHeaders();
  const { pageErrors, consoleErrors } = await attachCspAndErrorTracking(page, csp);

  await page.goto('/?debug');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 });

  const violations = await page.evaluate(() => (window as CspWindow).__cspViolations ?? []);
  expect(violations).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
