# Danny Li Portfolio (`site/`)

Personal portfolio for recruiters and hiring managers in Sydney, live at `https://danny.campsitestudios.net` (Cloudflare Pages project `dannyli`, direct upload via Wrangler; git remote `FishyDanny/portfolio` is private).

## Standing rules

- **Truth rules:** Every skill proof line in `src/data/skills.ts` must trace to `USER.md` (`node ../docs/check-skill-sources.mts`). Never edit `USER.md`.
- **No invented claims:** Only claim what the record proves. Keep Super Compare marked as forked from a UNSW team project and "educational, not financial advice". Keep Minishift capstone numbers separate from solo work.
- **Privacy & safety:** No phone number, no street address, no AI portraits (real headshot only), no secrets in client code or git.
- **Git & deploys:** Never push to `main` or deploy without Danny's explicit OK. Work on `release/v1.0` or `feat/pf-*`. Keep commits free of AI/Claude trailers.
- **TypeScript & style:** Strict mode, no explicit `any`, no emojis in code comments, `-ise` spelling for new identifiers.

## Commands

```bash
npm ci                                  # clean install from package-lock.json
npm run check                           # astro check (TypeScript + Astro)
npm test                                # vitest unit tests
npm run build                           # static build to dist/
npm run e2e                             # Playwright (max 3 workers; more starves WebGL)
node ../docs/check-skill-sources.mts    # verify all skills against USER.md
```

## Architecture map

- `src/data/` — `hero.ts`, `projects.ts`, `skills.ts`, `types.ts` (all copy and proof lines)
- `src/components/` — `Hero.astro`, `Work.astro`, `SkillsList.astro`, `SkillsMapSvg.astro`, `About.astro`, `Footer.astro`
- `src/layouts/` — `CaseStudy.astro`
- `src/pages/` — `index.astro`, `seeker.astro`, `minishift.astro`, `super-compare.astro`, `404.astro`, `privacy.astro`, `accessibility.astro`
- `src/scene/` — React Three Fiber hero backdrop (`SceneShell.tsx`, `clock.ts`, `layout.ts`, `firing.ts`, `store.ts`)
- `src/lib/events.ts` & `src/scripts/track.ts` — shared event allow-list and privacy-respecting client beacon
- `functions/api/event.ts` — Cloudflare Pages Function writing anonymous daily counts to D1 (`portfolio-events`)
- `public/` — `_headers`, `robots.txt`, `danny-li-cv.pdf`, `media/` demos & campfire loop

## Do not touch

- `main` branch (do not push or merge into it without explicit OK).
- `migrations/0001_events.sql` (never edit).
- `.dev.vars`, `.env*` (never open or commit).
- `C:\Users\danny\Documents\Dev\projects\Seeker (Job Search Automation)\profiles\danny\USER.md` (read-only via `check-skill-sources.mts`).
- Remote D1 / Pages destructive commands (`wrangler d1 execute --remote`, `d1 migrations apply` without `--local`, `pages deployment delete`, `wrangler secret put`).

## Secrets & Ledger

- Cloudflare Pages secret (name only): `IP_SALT` (used in `functions/api/event.ts`; local dev uses `.dev.vars`).
- Plan & rules: `V1-PLAN.md` and `C:\Users\danny\Documents\Dev\ledger\RULES-CORE.md`.
