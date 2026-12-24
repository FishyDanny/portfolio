import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function listHtmlFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) results.push(...listHtmlFiles(full));
    else if (entry.name.endsWith('.html')) results.push(full);
  }
  return results;
}

/** Collects SHA-256 hashes for every executable inline script emitted across built HTML files. */
export function collectInlineScriptHashes(distDir: string): string[] {
  const hashes = new Set<string>();
  const scriptPattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

  for (const htmlFile of listHtmlFiles(distDir)) {
    const html = readFileSync(htmlFile, 'utf8');
    for (const match of html.matchAll(scriptPattern)) {
      const attrs = match[1] ?? '';
      const body = match[2] ?? '';
      if (/\bsrc\s*=/i.test(attrs)) continue;
      if (/\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
      if (!body) continue;
      const digest = createHash('sha256').update(body, 'utf8').digest('base64');
      hashes.add(`'sha256-${digest}'`);
    }
  }

  return [...hashes].sort();
}

export function buildContentSecurityPolicy(scriptHashes: readonly string[]): string {
  const scriptSources = ["'self'", ...scriptHashes].join(' ');
  return [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "media-src 'self'",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export function renderHeadersFile(csp: string): string {
  return [
    '/*',
    '  Strict-Transport-Security: max-age=63072000; includeSubDomains',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()',
    '  Cross-Origin-Opener-Policy: same-origin',
    `  Content-Security-Policy: ${csp}`,
    '',
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');
}

export function syncBuildHeaders(distDir: string, publicHeadersPath: string): void {
  const hashes = collectInlineScriptHashes(distDir);
  const content = renderHeadersFile(buildContentSecurityPolicy(hashes));
  writeFileSync(join(distDir, '_headers'), content, 'utf8');
  if (readFileSync(publicHeadersPath, 'utf8') !== content) {
    writeFileSync(publicHeadersPath, content, 'utf8');
  }
}
