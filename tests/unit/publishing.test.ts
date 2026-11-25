import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const publicFile = (name: string): string => fileURLToPath(new URL(`../../public/${name}`, import.meta.url));

describe('publishing', () => {
  it('lets search engines index the site', () => {
    expect(readFileSync(publicFile('_headers'), 'utf8')).not.toMatch(/noindex/i);
    const robots = readFileSync(publicFile('robots.txt'), 'utf8');
    expect(robots).toMatch(/Allow: \//);
    expect(robots).toContain('Sitemap: https://danny.campsitestudios.net/sitemap.xml');
  });

  it('lists the Seeker case study in the sitemap', () => {
    expect(readFileSync(publicFile('sitemap.xml'), 'utf8')).toContain('<loc>https://danny.campsitestudios.net/seeker</loc>');
  });

  it('lists the home page in the sitemap', () => {
    expect(existsSync(publicFile('sitemap.xml'))).toBe(true);
    expect(readFileSync(publicFile('sitemap.xml'), 'utf8')).toContain('<loc>https://danny.campsitestudios.net/</loc>');
  });
});
