import type { APIRoute } from 'astro';
import { buildSitemapXml } from '../lib/seo';

export const GET: APIRoute = ({ site }) => {
  const siteUrl = site?.origin ?? 'https://danny.campsitestudios.net';
  return new Response(buildSitemapXml(siteUrl), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
