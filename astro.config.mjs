// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://danny.campsitestudios.net',
  output: 'static',
  // /seeker is built as seeker.html, so Cloudflare serves it at /seeker with no redirect to /seeker/.
  build: { format: 'file' },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
