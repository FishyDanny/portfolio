import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { getIndexablePaths, buildJsonLd, buildSitemapXml } from '../../src/lib/seo';

const repoPath = (relativePath: string): string =>
  fileURLToPath(new URL(`../../${relativePath}`, import.meta.url));

const readRepoFile = (relativePath: string): string => readFileSync(repoPath(relativePath), 'utf8');

const PHONE_PATTERN = /(?:\+61|0\d)[\s-]?\d/;
const STREET_ADDRESS_PATTERN = /\b\d+\s+\w+\s+(?:Ave|Avenue|St|Street|Rd|Road)\b/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function collectJsonLdNodes(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectJsonLdNodes(item));
  }
  if (!isRecord(value)) return [];
  const graph = value['@graph'];
  if (Array.isArray(graph)) {
    return [value, ...graph.flatMap((item) => collectJsonLdNodes(item))];
  }
  return [value];
}

function hasSchemaType(node: Record<string, unknown>, expectedType: string): boolean {
  const nodeType = node['@type'];
  if (typeof nodeType === 'string') return nodeType === expectedType;
  if (Array.isArray(nodeType)) return nodeType.includes(expectedType);
  return false;
}

function expectedPathsFromPagesDir(): string[] {
  const pagesDir = repoPath('src/pages');
  return readdirSync(pagesDir)
    .filter((file) => file.endsWith('.astro') && file !== '404.astro')
    .map((file) => (file === 'index.astro' ? '/' : `/${file.replace(/\.astro$/, '')}`))
    .sort();
}

describe('PF-04 SEO, structured data, and 404 page', () => {
  it('provides a 404 page that links back home', () => {
    expect(existsSync(repoPath('src/pages/404.astro'))).toBe(true);
    const page404 = readRepoFile('src/pages/404.astro');
    expect(page404).toMatch(/href=["']\/["']/);
  });

  it('derives indexable routes from src/pages without 404', () => {
    const actual = [...getIndexablePaths()].sort();
    const expected = expectedPathsFromPagesDir();
    expect(actual).toEqual(expected);
    expect(actual).not.toContain('/404');
  });

  it('builds a valid sitemap XML containing every indexable path and no 404', () => {
    const paths = getIndexablePaths();
    const xml = buildSitemapXml('https://danny.campsitestudios.net', paths);
    expect(xml).toContain('<urlset');
    expect(xml).toContain('</urlset>');
    for (const path of paths) {
      expect(xml).toContain(`<loc>https://danny.campsitestudios.net${path}</loc>`);
    }
    expect(xml).not.toContain('404');
  });

  it('builds valid Person and WebSite JSON-LD without phone numbers or street addresses', () => {
    const raw = buildJsonLd('https://danny.campsitestudios.net');
    const serialised = JSON.stringify(raw);
    const parsed: unknown = JSON.parse(serialised);
    const nodes = collectJsonLdNodes(parsed);

    const personNode = nodes.find((node) => hasSchemaType(node, 'Person'));
    const websiteNode = nodes.find((node) => hasSchemaType(node, 'WebSite'));

    expect(personNode).toBeDefined();
    expect(websiteNode).toBeDefined();
    expect(personNode?.name).toBe('Danny Li');
    expect(typeof personNode?.jobTitle).toBe('string');
    expect(String(personNode?.jobTitle).length).toBeGreaterThan(0);
    expect(personNode?.telephone).toBeUndefined();
    expect(personNode?.address).toBeUndefined();

    const sameAs = personNode?.sameAs;
    const sameAsList = Array.isArray(sameAs)
      ? sameAs.filter((item): item is string => typeof item === 'string')
      : typeof sameAs === 'string'
        ? [sameAs]
        : [];
    expect(sameAsList.some((url) => url.includes('linkedin.com/in/dannyxyli'))).toBe(true);
    expect(sameAsList.some((url) => url.includes('github.com/FishyDanny'))).toBe(true);

    expect(serialised).not.toMatch(PHONE_PATTERN);
    expect(serialised).not.toMatch(STREET_ADDRESS_PATTERN);
  });

  it('embeds JSON-LD structured data in src/pages/index.astro', () => {
    const indexPage = readRepoFile('src/pages/index.astro');
    expect(indexPage).toContain('application/ld+json');
  });
});
