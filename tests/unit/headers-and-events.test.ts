import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequest, onRequestPost } from '../../functions/api/event';

const repoPath = (relativePath: string): string =>
  fileURLToPath(new URL(`../../${relativePath}`, import.meta.url));
const headersFilePath = repoPath('public/_headers');

interface MockD1Result {
  meta: { changes: number };
}

interface MockD1PreparedStatement {
  bind(...values: (string | number)[]): MockD1PreparedStatement;
  first<T>(): Promise<T | null>;
  run(): Promise<MockD1Result>;
}

interface MockD1Database {
  prepare(query: string): MockD1PreparedStatement;
  batch(statements: MockD1PreparedStatement[]): Promise<MockD1Result[]>;
  eventWriteCount(): number;
}

function createMockDb(): MockD1Database {
  const hits = new Map<string, number>();
  const events = new Map<string, number>();
  let totalEventWrites = 0;

  return {
    prepare(query: string): MockD1PreparedStatement {
      let bound: (string | number)[] = [];

      const statement: MockD1PreparedStatement = {
        bind(...values: (string | number)[]): MockD1PreparedStatement {
          bound = values;
          return statement;
        },
        async first<T>(): Promise<T | null> {
          if (query.includes('INSERT INTO hits')) {
            const key = String(bound[0] ?? '');
            const minute = Number(bound[1] ?? 0);
            const composite = `${key}:${minute}`;
            const nextCount = (hits.get(composite) ?? 0) + 1;
            hits.set(composite, nextCount);
            return { n: nextCount } as T;
          }
          return null;
        },
        async run(): Promise<MockD1Result> {
          if (query.includes('INSERT INTO events')) {
            const day = String(bound[0] ?? '');
            const name = String(bound[1] ?? '');
            const target = String(bound[2] ?? '');
            const composite = `${day}:${name}:${target}`;
            events.set(composite, (events.get(composite) ?? 0) + 1);
            totalEventWrites += 1;
            return { meta: { changes: 1 } };
          }
          if (query.includes('DELETE FROM hits')) {
            const cutoff = Number(bound[0] ?? 0);
            let removed = 0;
            for (const entryKey of hits.keys()) {
              const minutePart = Number(entryKey.split(':').at(-1));
              if (minutePart < cutoff) {
                hits.delete(entryKey);
                removed += 1;
              }
            }
            return { meta: { changes: removed } };
          }
          return { meta: { changes: 0 } };
        },
      };

      return statement;
    },
    async batch(statements: MockD1PreparedStatement[]): Promise<MockD1Result[]> {
      const results: MockD1Result[] = [];
      for (const statement of statements) {
        results.push(await statement.run());
      }
      return results;
    },
    eventWriteCount(): number {
      return totalEventWrites;
    },
  };
}

function extractGlobalHeadersBlock(headersText: string): string {
  const lines = headersText.split(/\r?\n/);
  const blockLines: string[] = [];
  let inGlobalBlock = false;
  for (const line of lines) {
    if (!inGlobalBlock) {
      if (line.trim() === '/*') inGlobalBlock = true;
      continue;
    }
    if (line.trim().startsWith('/') && !line.startsWith(' ') && !line.startsWith('\t')) break;
    blockLines.push(line);
  }
  return blockLines.join('\n');
}

function parseCspDirectives(cspValue: string): Map<string, string[]> {
  const directives = new Map<string, string[]>();
  for (const part of cspValue.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/).map((t) => t.toLowerCase());
    const name = tokens[0];
    if (name) {
      directives.set(name, tokens.slice(1));
    }
  }
  return directives;
}

function makeEventRequest(
  rawBody: string,
  options: { ip?: string; origin?: string | null; contentLength?: string } = {},
): Request {
  const headers = new Headers({
    'Content-Type': 'application/json',
    'CF-Connecting-IP': options.ip ?? '203.0.113.10',
  });
  if (options.origin !== null) {
    headers.set('Origin', options.origin ?? 'https://danny.campsitestudios.net');
  }
  if (options.contentLength) {
    headers.set('Content-Length', options.contentLength);
  }
  return new Request('https://danny.campsitestudios.net/api/event', {
    method: 'POST',
    headers,
    body: rawBody,
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe('PF-05 security headers and legal pages', () => {
  it('sets HSTS max-age=63072000, nosniff, and a strict Content-Security-Policy under /* in public/_headers', () => {
    const globalBlock = extractGlobalHeadersBlock(readFileSync(headersFilePath, 'utf8'));
    expect(globalBlock).toContain('Strict-Transport-Security: max-age=63072000; includeSubDomains');
    expect(globalBlock).toContain('X-Content-Type-Options: nosniff');

    const cspMatch = globalBlock.match(/^\s*Content-Security-Policy:\s*(.+)$/im);
    expect(cspMatch?.[1], 'Content-Security-Policy header must exist under /* in public/_headers').toBeDefined();

    const directives = parseCspDirectives(cspMatch![1]!);
    expect(directives.get('frame-ancestors')).toContain("'none'");
    expect(directives.get('default-src')).toContain("'self'");

    const scriptSrc = directives.get('script-src');
    expect(scriptSrc).toBeDefined();
    expect(scriptSrc).not.toContain("'unsafe-inline'");
    for (const directive of ['script-src-elem', 'script-src-attr']) {
      const values = directives.get(directive);
      if (values) expect(values).not.toContain("'unsafe-inline'");
    }

    const imgSrc = directives.get('img-src');
    expect(imgSrc).toContain("'self'");
    expect(imgSrc).toContain('data:');

    expect(directives.get('media-src')).toContain("'self'");
    expect(directives.get('connect-src')).toContain("'self'");
  });

  it('provides privacy and accessibility pages linked from the footer', () => {
    expect(existsSync(repoPath('src/pages/privacy.astro'))).toBe(true);
    expect(existsSync(repoPath('src/pages/accessibility.astro'))).toBe(true);
    const footer = readFileSync(repoPath('src/components/Footer.astro'), 'utf8');
    expect(footer).toMatch(/href=["']\/privacy["']/);
    expect(footer).toMatch(/href=["']\/accessibility["']/);
  });
});

describe('PF-05 /api/event endpoint', () => {
  it('rejects unknown events and malformed or oversized payloads, and checks Origin and IP_SALT', async () => {
    const db = createMockDb();

    const badOrigin = await onRequestPost({
      request: makeEventRequest(JSON.stringify({ name: 'cv_download', target: 'hero' }), {
        origin: 'https://evil.example',
      }),
      env: { DB: db, IP_SALT: 'test-salt' },
    });
    expect(badOrigin.status).toBe(403);

    const missingSalt = await onRequestPost({
      request: makeEventRequest(JSON.stringify({ name: 'cv_download', target: 'hero' })),
      env: { DB: db },
    });
    expect(missingSalt.status).toBe(503);

    const tooBig = await onRequestPost({
      request: makeEventRequest(JSON.stringify({ name: 'cv_download', target: 'x'.repeat(300) })),
      env: { DB: db, IP_SALT: 'test-salt' },
    });
    expect(tooBig.status).toBe(413);

    const badJson = await onRequestPost({
      request: makeEventRequest('{not-json'),
      env: { DB: db, IP_SALT: 'test-salt' },
    });
    expect(badJson.status).toBe(400);

    const unknownEvent = await onRequestPost({
      request: makeEventRequest(JSON.stringify({ name: 'unknown_evt', target: 'hero' })),
      env: { DB: db, IP_SALT: 'test-salt' },
    });
    expect(unknownEvent.status).toBe(400);
    expect(db.eventWriteCount()).toBe(0);
  });

  it('enforces the 30-hit per-minute limit per IP with 429 and Retry-After', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T04:00:15.000Z'));

    const db = createMockDb();
    const env = { DB: db, IP_SALT: 'test-salt' };

    for (let attempt = 1; attempt <= 30; attempt += 1) {
      const response = await onRequestPost({
        request: makeEventRequest(JSON.stringify({ name: 'cv_download', target: 'hero' }), { ip: '203.0.113.10' }),
        env,
      });
      expect(response.status, `hit ${attempt}`).toBe(204);
    }

    const throttled = await onRequestPost({
      request: makeEventRequest(JSON.stringify({ name: 'cv_download', target: 'hero' }), { ip: '203.0.113.10' }),
      env,
    });
    expect(throttled.status).toBe(429);
    expect(throttled.headers.get('Cache-Control')).toBe('no-store');

    const retryAfter = throttled.headers.get('Retry-After');
    expect(retryAfter).not.toBeNull();
    expect(retryAfter).toMatch(/^\d+$/);
    expect(Number(retryAfter)).toBe(45);

    const otherIp = await onRequestPost({
      request: makeEventRequest(JSON.stringify({ name: 'cv_download', target: 'hero' }), { ip: '203.0.113.99' }),
      env,
    });
    expect(otherIp.status).toBe(204);
    expect(db.eventWriteCount()).toBe(31);
  });

  it('returns HTTP 405 with Allow: POST for non-POST requests', () => {
    const response = onRequest();
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('POST');
  });
});
