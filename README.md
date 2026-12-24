# Danny Li, portfolio

My personal site, live at [danny.campsitestudios.net](https://danny.campsitestudios.net). The first screen sits over a live map of everything I work with, where a pipeline of platforms and tools fires in sequence and a small orange fish carries each signal. Below it are five projects with recorded demos, every skill wired to the work that proves it, written case studies, and how to reach me.

## Stack

- **Astro** renders every page as static HTML: the hero, the work, the skills and their proof, about, case studies, privacy and accessibility, and 404.
- **React Three Fiber** (Three.js) draws the backdrop in a single React island. A small shell loads the 3D chunk only after the page has painted and the browser is idle.
- **Tailwind CSS 4** under my own design tokens, and Bricolage Grotesque, Cormorant Garamond and Martian Mono, self-hosted.
- **A Cloudflare Pages Function and D1** count CV downloads, demo plays, project opens and case study views anonymously.
- **Vitest** for unit tests, **ESLint** (`typescript-eslint`) for linting, and **Playwright** (with `@axe-core/playwright`) for end-to-end checks.
- Deployed on **Cloudflare Pages** (`dannyli` project, direct upload via Wrangler).

## How it fits together

- **The backdrop is cheap on purpose.** It sits at half opacity behind the words, so it renders at up to 1.25 device pixels, draws every node shape and wire in one instanced call each, recolours only what changed, and stops drawing once the hero scrolls away.
- **Per-frame values stay out of React.** Scene time and the firing pipeline live in `src/scene/clock.ts`, read inside `useFrame`. `src/scene/store.ts` holds the little state there is: paused, reduced motion, off screen.
- **Every claim traces to a record.** Skills (`src/data/skills.ts`) and projects (`src/data/projects.ts`) each carry their proof, and tests keep the copy honest, for example no figures for work that has none.
- **The skills switchboard** (`src/components/SkillsList.astro`) wires each skill to the project that proves it in SVG. On phones, and without JavaScript, it is a plain ledger instead.
- **Project modals** are native `<dialog>`s. A demo plays muted with captions on, and waits under reduced motion.
- **Counting, not tracking.** `functions/api/event.ts` accepts only a fixed list of events (`src/lib/events.ts`), stores a day, an event and a count, and rate-limits by a salted hash of the address that is pruned once older than an hour on the next accepted event. No cookies, no Campsite Hub feedback widget (`D-new-2`), and nothing is sent when the browser asks not to be tracked.

## Accessibility and fallbacks

- **The canvas is decoration.** It is `aria-hidden`, and everything it shows is also real HTML.
- **Motion you can stop.** The hero has a pause control, and with `prefers-reduced-motion` nothing moves on its own.
- **No WebGL, or a failed download.** A still SVG of the map takes the scene's place.
- **Keyboard first.** The switchboard is one tab stop with arrow keys, and closing a project returns focus to where you were.

## Runbook

### Setup & local verification

```bash
npm ci                                  # clean install from package-lock.json
npm run dev                             # http://localhost:4321
npm run check                           # astro check (TypeScript + Astro)
npm run lint                            # ESLint (typescript-eslint + astro + react-hooks)
npm test                                # Vitest unit tests
npm run build                           # static build to dist/ + sync CSP script hashes
npm run e2e                             # Playwright (max 3 workers; against port 4329)
node scripts/check-links.mjs            # crawl internal & external links in dist/
node scripts/check-ci.mjs               # verify .github/workflows/ci.yml SHA pins & permissions
node ../docs/check-skill-sources.mts    # verify all skills against USER.md
```

`?debug` on the URL exposes a small `window.__scene` handle that the end-to-end tests use.

### Local D1 & event counts

1. Put `IP_SALT=<any random string>` in `.dev.vars` (gitignored; never commit).
2. Apply local migrations only (`--local`):
   ```bash
   npx wrangler d1 migrations apply portfolio-events --local
   npx wrangler pages dev dist
   ```
   Never run `wrangler d1 execute --remote` or remote migrations without explicit approval.
3. Production secrets (configured in Cloudflare Pages, name only): `IP_SALT`.
4. Read anonymous event counts from the private wrapper:
   ```bash
   node ../docs/read-events.mjs
   ```

### Deploy & rollback

Cloudflare Pages project `dannyli` uses Wrangler direct upload (not Git-connected; pushing a branch does not deploy).

- **Preview deploy (branch):**
  ```bash
  npm run build
  npx wrangler pages deploy dist --project-name dannyli --branch <branch-name>
  ```
- **Production deploy (only with Danny's explicit approval):**
  ```bash
  npm run build
  npx wrangler pages deploy dist --project-name dannyli --branch main
  ```
- **Rollback:** Redeploy the previous known-good deployment from the Cloudflare Pages dashboard (`dannyli` project) or re-upload the baseline commit (`e303896`, deployment ID `0ab69bf3-f5f0-489b-b5eb-c570d3e8fa01`, `https://0ab69bf3.dannyli-15k.pages.dev`).
- **Backups:** Source and media live in the private GitHub repository `FishyDanny/portfolio`. The D1 `portfolio-events` database holds anonymous daily aggregate counters only (restorable/queryable via Cloudflare D1 Time Travel).
