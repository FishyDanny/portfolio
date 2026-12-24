import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { skills } from '../../src/data/skills';

/** Skills that share one proof line (YouTube, Meta, TikTok) show it once. */
const uniqueProofs = new Set(skills.map((s) => s.proof)).size;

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

  test('on a wide screen, wires all 33 skills in 7 clusters to the work that proves them', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the switchboard is for wide screens');
    await expect(page.locator('#skills')).toHaveAttribute('data-layout', 'board');
    await expect(page.locator('#skills .ledger')).toBeHidden();
    await expect(page.locator('[data-skill-id] button')).toHaveCount(33);
    await expect(page.locator('#skills .cluster h3')).toHaveCount(7);
    await expect(page.locator('#skills svg.wires path')).toHaveCount(33);
  });

  test('pressing a skill shows its proof, and a project shows everything it proves', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the switchboard is for wide screens');
    const readout = page.locator('#skills .readout');
    const n8n = page.locator('[data-skill-id="n8n"] button');
    await n8n.click();
    await expect(n8n).toHaveAttribute('aria-pressed', 'true');
    await expect(readout).toContainText('Moved Zapier workflows at an Australian tax practice to self-hosted n8n.');
    await expect(readout).toContainText('Tax practice, 2026');
    await expect(page.locator('#skills svg.wires path.on')).toHaveCount(1);
    await page.locator('#skills button.source', { hasText: 'Tax practice, 2026' }).click();
    await expect(readout).toContainText('13 skills');
    await expect(page.locator('#skills svg.wires path.on')).toHaveCount(13);
  });

  test('the switchboard is one tab stop, and the arrow keys move along it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the switchboard is for wide screens');
    const items = page.locator('#skills .board button');
    await expect(items.locator('xpath=self::*[@tabindex="0"]')).toHaveCount(1);
    await page.locator('#skills .board').scrollIntoViewIfNeeded();
    await page.locator('#skills .intro p').click();
    await page.keyboard.press('Tab');
    const first = items.first();
    await expect(first).toBeFocused();
    await page.keyboard.press('ArrowRight');
    const second = items.nth(1);
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(first).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('End');
    await expect(items.last()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(first).toBeFocused();
    // One Tab leaves the board for the next thing on the page.
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.closest('#skills .board') === null)).toBe(true);
    // Coming back with Shift+Tab lands on the item last chosen.
    await page.keyboard.press('Shift+Tab');
    await expect(first).toBeFocused();
    // Pointing at another item previews it without moving the tab stop.
    await items.nth(5).hover();
    await expect(items.nth(5)).toHaveAttribute('tabindex', '-1');
  });

  test('on a phone, shows every proof in plain view, grouped by where the work happened', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone only');
    await expect(page.locator('#skills')).toHaveAttribute('data-layout', 'ledger');
    await expect(page.locator('#skills .board')).toBeHidden();
    await expect(page.locator('#skills .ledger .tags li')).toHaveCount(skills.length);
    await expect(page.locator('#skills .ledger .proof:visible')).toHaveCount(uniqueProofs);
    await expect(page.locator('#skills .ledger .row h3').first()).toHaveText('Tax practice, 2026');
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
    await expect(page.locator('#work .feature h3')).toHaveText(['Seeker', 'Minishift', 'Client platform at a tax practice', 'Campsite Studios', 'Super Compare']);
    const shots = page.locator('#work .feature img');
    await expect(shots).toHaveCount(5);
    for (const alt of await shots.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt') ?? ''))) expect(alt.length).toBeGreaterThan(10);
    await expect(page.locator('#work .feature').filter({ hasText: 'Client platform at a tax practice' })).toContainText('Built at a tax practice');
    await expect(page.locator('#work .feature').filter({ hasText: 'Seeker' })).toContainText('demo data');
  });

  test('clicking a screenshot opens the project with its demo playing muted, captions on', async ({ page }) => {
    await page.goto('/');
    const seeker = page.locator('#work .feature').filter({ has: page.locator('h3', { hasText: /^Seeker$/ }) });
    await seeker.locator('.shot').click();
    const dialog = page.getByRole('dialog', { name: 'Seeker' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    const video = dialog.locator('video');
    await expect(video.locator('source')).toHaveAttribute('src', '/media/seeker-demo.mp4');
    await expect(video.locator('track')).toHaveAttribute('src', '/media/seeker-demo.vtt');
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => ({ playing: !v.paused, muted: v.muted, captions: v.textTracks[0]?.mode }))).toEqual({ playing: true, muted: true, captions: 'showing' });
    await expect(dialog.getByRole('heading', { name: "What it's for" })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Worth asking me about' })).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
    const serious = (await new AxeBuilder({ page }).include('#project-seeker').analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => v.id)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    // Closed, the dialog leaves the accessibility tree, so its video is found by id.
    expect(await page.locator('#project-seeker video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await expect(seeker.getByRole('button', { name: 'Watch the Seeker demo (2 min)' })).toBeFocused();
  });

  test('every project opens from its button; the tax-practice card shows its neutral portal overview and says why there is no demo', async ({ page }) => {
    await page.goto('/');
    for (const name of ['Seeker', 'Minishift', 'Campsite Studios', 'Super Compare']) {
      await page.getByRole('button', { name: new RegExp(`^Watch the ${name} demo`) }).click();
      const dialog = page.getByRole('dialog', { name });
      await expect(dialog.locator('video')).toHaveCount(1);
      await dialog.getByRole('button', { name: 'Close' }).click();
      await expect(dialog).toBeHidden();
    }
    await page.getByRole('button', { name: 'More about Client platform at a tax practice' }).click();
    const duopolis = page.getByRole('dialog', { name: 'Client platform at a tax practice' });
    await expect(duopolis.locator('video')).toHaveCount(0);
    await expect(duopolis).toContainText('client data');
    // A click on the dimmed page outside the sheet closes it.
    await page.mouse.click(5, 5);
    await expect(duopolis).toBeHidden();
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('a demo waits for the visitor instead of playing on its own', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: /^Watch the Minishift demo/ }).click();
      const video = page.getByRole('dialog', { name: 'Minishift' }).locator('video');
      await expect(video).toBeVisible();
      await page.waitForTimeout(800);
      expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    });
  });

  test('has no list of smaller products, and links Minishift to Campsite Studios', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#work .more')).toHaveCount(0);
    await expect(page.locator('#work').getByText("more i've shipped")).toHaveCount(0);
    const minishift = page.locator('#work .feature').filter({ has: page.locator('h3', { hasText: /^Minishift$/ }) });
    await expect(minishift.getByRole('link', { name: /^Visit minishift/ })).toHaveAttribute('href', 'https://minishift.campsitestudios.net');
    await expect(page.locator('#work a[href*="s72-minishift"]')).toHaveCount(0);
  });
});

test('the first screen says who he is, where, that he is available, and which roles he wants', async ({ page }) => {
  await page.goto('/');
  const who = page.locator('#top .who');
  await expect(who).toContainText('Software engineer in Sydney, available now');
  await expect(who).toContainText('UNSW Computer Science and Actuarial Studies');
  await expect(who).toContainText('graduate software, data or actuarial roles');
  const box = await who.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
});

test('work comes before skills, on the page and in the navigation', async ({ page }) => {
  await page.goto('/');
  const order = await page.evaluate(() => [...document.querySelectorAll('main > section')].map((s) => s.id));
  expect(order).toEqual(['top', 'work', 'skills', 'about']);
  await expect(page.locator('.site-nav nav a')).toHaveText(['work', 'skills', 'about', 'contact']);
});

const caseStudies = [
  { id: 'seeker', name: 'Seeker', video: 'seeker-demo', sections: ['The problem', 'How it works'] },
  { id: 'minishift', name: 'Minishift', video: 'minishift-demo', sections: ['Where it started'] },
  { id: 'super-compare', name: 'Super Compare', video: 'super-compare-demo', sections: ['Where it started', 'How it works'] },
];

for (const study of caseStudies) {
  test(`the ${study.name} case study has its own page, linked from the card and the modal`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    // Automated browsers send nothing, so this one passes as a person to check the count is sent.
    await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const events: string[] = [];
    await page.route('**/api/event', async (route) => {
      events.push(route.request().postData() ?? '');
      await route.fulfill({ status: 204 });
    });
    await page.goto('/');
    const card = page.locator('#work .feature').filter({ has: page.locator('h3', { hasText: new RegExp(`^${study.name}$`) }) });
    await expect(card.getByRole('link', { name: 'Read the case study' })).toHaveAttribute('href', `/${study.id}`);
    await expect(page.locator(`#project-${study.id} a[href="/${study.id}"]`)).toHaveCount(1);
    await page.goto(`/${study.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(study.name);
    for (const name of [...study.sections, 'Decisions worth asking me about', 'What it is not', 'Built with']) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    }
    await expect(page.locator(`video[data-demo="${study.id}"] track`)).toHaveAttribute('src', `/media/${study.video}.vtt`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://danny.campsitestudios.net/${study.id}`);
    await expect(page.getByRole('link', { name: 'See my other projects' })).toHaveAttribute('href', '/#work');
    await expect.poll(() => events.some((e) => e.includes('case_study_view') && e.includes(`"${study.id}"`))).toBe(true);
    const serious = (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => v.id)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('an automated browser is never counted, so test runs against the live site stay out of the numbers', async ({ page }) => {
  const events: string[] = [];
  await page.route('**/api/event', async (route) => {
    events.push(route.request().postData() ?? '');
    await route.fulfill({ status: 204 });
  });
  await page.goto('/seeker');
  await page.goto('/');
  await page.locator('#work .shot[data-open]').first().click();
  await expect(page.locator('dialog.project[open]')).toHaveCount(1);
  await page.waitForTimeout(500);
  expect(events).toEqual([]);
});

test('the Minishift case study claims none of the capstone team figures', async ({ page }) => {
  await page.goto('/minishift');
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/100%|50\+/);
  expect(text).toContain('team of five');
});

test('the Super Compare case study says it is not financial advice, and that it was forked from a team project', async ({ page }) => {
  await page.goto('/super-compare');
  const main = page.locator('main');
  await expect(main).toContainText('not financial advice');
  await expect(main).toContainText('forked from a UNSW team project');
  await expect(main).toContainText('came from the team version');
  const text = await main.innerText();
  expect(text).not.toMatch(/Super Consumers|Lovable/i);
});

test('says plainly what the site counts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact')).toContainText('counts CV downloads, demo plays and which projects are opened');
  await expect(page.locator('a[data-cv]')).toHaveCount(2);
});

test('about me is his pitch: UNSW, Duo Tax, Koala Living, Sydney, available now, all in the past tense', async ({ page }) => {
  await page.goto('/');
  const about = page.locator('#about');
  await expect(about).toContainText('graduated from UNSW in December 2025');
  await expect(about).toContainText('software engineer at Duo Tax, from June to August 2026');
  await expect(about).toContainText('Technology and Operations Coordinator at Koala Living, from November 2025 to May 2026');
  await expect(about).toContainText('available to start now');
  // Both roles have ended; nothing may read as a current job, and Koala Living keeps the title he chose.
  await expect(about).not.toContainText(/\b(currently|I am a|I work at|Warehouse Receiver)\b/i);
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

test.describe('campfire backdrop behind the work', () => {
  test('is decorative, waits until the section is in view, plays there and has its own pause', async ({ page }) => {
    await page.goto('/');
    const backdrop = page.locator('#work .campfire');
    await expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    const video = page.locator('#work .campfire-video');
    // Nothing is fetched while the hero is on screen.
    expect(await video.evaluate((v: HTMLVideoElement) => v.currentSrc)).toBe('');
    await page.locator('#work-heading').scrollIntoViewIfNeeded();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.muted && v.loop)).toBe(true);
    const pause = page.getByRole('button', { name: 'Pause the campfire animation' });
    await pause.click();
    await expect(pause).toHaveAttribute('aria-pressed', 'true');
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await pause.click();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
    // Scrolled well past, it stops.
    await page.locator('#about').scrollIntoViewIfNeeded();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test.describe('under reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('holds its still frame and offers no pause', async ({ page }) => {
      await page.goto('/');
      await page.locator('#work-heading').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      const video = page.locator('#work .campfire-video');
      expect(await video.evaluate((v: HTMLVideoElement) => ({ src: v.currentSrc, paused: v.paused }))).toEqual({ src: '', paused: true });
      await expect(video).toHaveAttribute('poster', '/media/campfire-loop-poster.jpg');
      await expect(page.locator('#work .campfire-toggle')).toBeHidden();
    });
  });
});
