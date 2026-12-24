// Crawls built HTML files in dist/ to verify internal targets exist and external links respond cleanly.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = fileURLToPath(new URL('../dist', import.meta.url));
const htmlFiles = readdirSync(distDir)
  .filter((name) => name.endsWith('.html'))
  .map((name) => join(distDir, name));

const internalTargets = new Set();
const externalTargets = new Set();

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const href = match[1] ?? '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:')) continue;
    if (href.startsWith('http://') || href.startsWith('https://')) {
      externalTargets.add(href);
      continue;
    }
    if (href.startsWith('/')) {
      internalTargets.add(href.split('#')[0] || '/');
    }
  }
}

const problems = [];
for (const path of [...internalTargets].sort()) {
  const candidate =
    path === '/'
      ? join(distDir, 'index.html')
      : existsSync(join(distDir, path.slice(1)))
        ? join(distDir, path.slice(1))
        : join(distDir, `${path.slice(1)}.html`);
  if (!existsSync(candidate)) {
    problems.push(`missing internal target: ${path}`);
  }
}

const isLinkedIn = (rawUrl) => {
  const host = new URL(rawUrl).hostname.toLowerCase();
  return host === 'linkedin.com' || host.endsWith('.linkedin.com');
};

for (const url of [...externalTargets].sort()) {
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10_000) });
    // LinkedIn routinely answers 999 to automated requests; treat 2xx/3xx or LinkedIn 999 as reachable.
    const isLinkedInBotGate = isLinkedIn(url) && res.status === 999;
    if (!res.ok && !isLinkedInBotGate) {
      const getRes = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10_000) });
      if (!getRes.ok && !(isLinkedIn(url) && getRes.status === 999)) {
        problems.push(`external ${url} returned HTTP ${getRes.status}`);
      } else {
        console.log(`ok ${url} (${getRes.status})`);
      }
    } else {
      console.log(`ok ${url} (${res.status})`);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    problems.push(`external ${url} failed: ${msg}`);
  }
}

console.log(`checked ${internalTargets.size} internal and ${externalTargets.size} external links`);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
