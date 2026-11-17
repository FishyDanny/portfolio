# Danny Li, portfolio

My personal site. The first screen is a live pipeline of platforms and tools I have worked with (YouTube, Meta, TikTok, n8n, a database, a CRM, a client portal and a dashboard). The nodes fire in sequence, and a small orange fish carries each signal. Scrolling pulls the camera back to show that pipeline is one corner of a map of everything I work with. Every skill on the map carries one line of proof from real work. There's also a play mode, where you steer a fish through the map yourself.

## Stack

- **Astro** renders the page as static HTML: the hero, the story captions, every skill and its proof, the selected work (screenshots of live projects; Seeker shown with demo data), about and contact.
- **React Three Fiber** (Three.js) draws the scene in a single React island. The island is a small shell that loads the 3D chunk only after the page has painted and the browser is idle.
- **GSAP ScrollTrigger** maps scroll position to the story stage.
- **Tailwind CSS 4** with my own design tokens, and Bricolage Grotesque and Martian Mono, self-hosted.
- **Vitest** for the pure logic and **Playwright** (with axe) for the page.
- Deployed on **Cloudflare Pages**.

## How the scene works

- **One set of points.** `src/scene/layout.ts` places every skill. The hero pipeline reuses those exact positions, so the scroll "pull back" is a camera move, never a morph.
- **One store.** `src/scene/store.ts` holds the scene state (stage, cluster, focus, play mode, paused, reduced motion). Scroll, focus and play mode write to it, and the scene reads it.
- **Pure functions, tested.** Firing order (`firing.ts`), the story bands (`story.ts`), camera framing (`camera.ts`, `cameraFor.ts`), and steering and touch (`steer.ts`) are plain TypeScript with unit tests.
- **Per-frame values stay out of React.** Scene time, the page ground and how much of the map is revealed live in `clock.ts`, read inside `useFrame`.

## Accessibility and fallbacks

- **The canvas is decoration.** It is `aria-hidden`. Every skill, cluster and proof line is real HTML, so it reads with a screen reader and works from the keyboard. Focusing a skill highlights it in the scene.
- **Motion you can stop.** A pause control is always on screen.
- **Reduced motion.** With `prefers-reduced-motion`, nothing moves on its own: the scene redraws only when the story changes. Play mode becomes Previous and Next buttons.
- **No WebGL, or a failed download.** Without WebGL, or if the 3D chunk fails to load, a still SVG of the map takes its place.
- **Play mode is opt-in.** It makes the page inert and locks scroll while it's on. Escape or the Exit button leaves it, and focus goes back to where you were.

## Commands

```bash
npm install
npm run dev      # http://localhost:4321
npm run build
npm run check    # astro check (TypeScript)
npm test         # unit tests
npm run e2e      # Playwright, against a production build on port 4329
```

`?debug` on the URL exposes a small `window.__scene` handle that the end-to-end tests use.
