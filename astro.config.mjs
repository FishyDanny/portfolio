// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { syncBuildHeaders } from './src/lib/csp';

const cspHeadersIntegration = {
  name: 'csp-headers',
  hooks: {
    /** @param {{ dir: URL }} params */
    'astro:build:done': ({ dir }) => {
      syncBuildHeaders(fileURLToPath(dir), fileURLToPath(new URL('./public/_headers', import.meta.url)));
    },
  },
};

export default defineConfig({
  site: 'https://danny.campsitestudios.net',
  output: 'static',
  // /seeker is built as seeker.html, so Cloudflare serves it at /seeker with no redirect to /seeker/.
  build: { format: 'file' },
  integrations: [react(), cspHeadersIntegration],
  vite: {
    plugins: [tailwindcss()],
  },
});
