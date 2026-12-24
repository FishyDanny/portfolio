export interface JsonLdNode {
  '@type': string;
  '@id'?: string;
  [key: string]: unknown;
}

export interface JsonLdGraph {
  '@context': 'https://schema.org';
  '@graph': JsonLdNode[];
}

/**
 * Derives every indexable route from `src/pages/*.astro`, excluding 404.
 * Works identically in Vitest and Astro SSR/build.
 */
export function getIndexablePaths(): string[] {
  const pageModules = import.meta.glob('../pages/*.astro');
  return Object.keys(pageModules)
    .map((key) => key.replace(/^.*\/([^/]+)\.astro$/, '$1'))
    .filter((name) => name !== '404')
    .map((name) => (name === 'index' ? '/' : `/${name}`))
    .sort();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(siteUrl: string, paths: readonly string[] = getIndexablePaths()): string {
  const origin = new URL(siteUrl).origin;
  const entries = paths
    .map((path) => `  <url>\n    <loc>${escapeXml(`${origin}${path}`)}</loc>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

/** Structured data built strictly from verified public profile fields (no phone or street address). */
export function buildJsonLd(siteUrl: string): JsonLdGraph {
  const origin = new URL(siteUrl).origin;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${origin}/#person`,
        name: 'Danny Li',
        jobTitle: 'Software Engineer',
        url: `${origin}/`,
        sameAs: ['https://linkedin.com/in/dannyxyli', 'https://github.com/FishyDanny'],
        homeLocation: {
          '@type': 'Place',
          name: 'Sydney, Australia',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: 'Danny Li',
        url: `${origin}/`,
        publisher: {
          '@id': `${origin}/#person`,
        },
      },
    ],
  };
}
