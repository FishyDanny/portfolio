import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CASE_STUDY_IDS } from '../../src/lib/events';

const publicFile = (name: string): string => fileURLToPath(new URL(`../../public/${name}`, import.meta.url));

describe('publishing', () => {
  it('lets search engines index the site', () => {
    expect(readFileSync(publicFile('_headers'), 'utf8')).not.toMatch(/noindex/i);
    const robots = readFileSync(publicFile('robots.txt'), 'utf8');
    expect(robots).toMatch(/Allow: \//);
    expect(robots).toContain('Sitemap: https://danny.campsitestudios.net/sitemap.xml');
  });

  it('lists every case study in the sitemap', () => {
    const sitemap = readFileSync(publicFile('sitemap.xml'), 'utf8');
    for (const id of CASE_STUDY_IDS) expect(sitemap).toContain(`<loc>https://danny.campsitestudios.net/${id}</loc>`);
  });

  it('lists the home page in the sitemap', () => {
    expect(existsSync(publicFile('sitemap.xml'))).toBe(true);
    expect(readFileSync(publicFile('sitemap.xml'), 'utf8')).toContain('<loc>https://danny.campsitestudios.net/</loc>');
  });
});
