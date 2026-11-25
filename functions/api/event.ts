/**
 * POST /api/event: counts one anonymous event (a CV download, a demo played or watched to a
 * quarter, a project opened, the case study read). Nothing about the visitor is stored: rows hold
 * the day, the event and its target, and a count. Rate limiting keeps a salted one-way hash of the
 * address for an hour, never the address itself.
 */
import { MAX_BODY_BYTES, parseEvent } from '../../src/lib/events';

interface D1Result {
  meta: { changes: number };
}
interface D1PreparedStatement {
  bind(...values: (string | number)[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  run(): Promise<D1Result>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}
interface Env {
  DB: D1Database;
  /** A random secret, set with `wrangler pages secret put IP_SALT`. */
  IP_SALT?: string;
}
interface EventContext {
  request: Request;
  env: Env;
}

/** Events allowed per address per minute. A real visit sends a handful. */
const PER_MINUTE = 30;
const HOSTS = new Set(['danny.campsitestudios.net', 'dannyli-15k.pages.dev', 'localhost', '127.0.0.1']);

const reply = (status: number, headers: Record<string, string> = {}): Response =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

async function addressKey(address: string, salt: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${address}`));
  return [...new Uint8Array(bytes).slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost({ request, env }: EventContext): Promise<Response> {
  // Only the site's own pages send events; a request from anywhere else is refused.
  const origin = request.headers.get('Origin');
  if (origin && !HOSTS.has(new URL(origin).hostname)) return reply(403);
  if (!env.IP_SALT) return reply(503);

  const length = Number(request.headers.get('Content-Length') ?? '0');
  if (length > MAX_BODY_BYTES) return reply(413);
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return reply(413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply(400);
  }
  const event = parseEvent(body);
  if (!event) return reply(400);

  // Cloudflare sets this header itself at its edge; a value sent by the client is replaced.
  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const key = await addressKey(address, env.IP_SALT);
  const minute = Math.floor(Date.now() / 60000);
  // The check and the count are one statement, so two requests can't both slip under the limit.
  const hit = await env.DB.prepare(
    'INSERT INTO hits (key, minute, n) VALUES (?1, ?2, 1) ON CONFLICT (key, minute) DO UPDATE SET n = n + 1 RETURNING n',
  )
    .bind(key, minute)
    .first<{ n: number }>();
  if ((hit?.n ?? 0) > PER_MINUTE) return reply(429, { 'Retry-After': String(60 - Math.floor((Date.now() / 1000) % 60)) });

  // Counted by Sydney's calendar day, which is where the reader is.
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });
  await env.DB.batch([
    env.DB.prepare('INSERT INTO events (day, name, target, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, name, target) DO UPDATE SET n = n + 1').bind(
      day,
      event.name,
      event.target,
    ),
    env.DB.prepare('DELETE FROM hits WHERE minute < ?1').bind(minute - 60),
  ]);
  return reply(204);
}

export function onRequest(): Response {
  return reply(405, { Allow: 'POST' });
}
