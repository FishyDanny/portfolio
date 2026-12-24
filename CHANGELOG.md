# Changelog

All notable changes to Danny Li's portfolio (`FishyDanny/portfolio`) are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2026-12-24 (local release candidate on `release/v1.0`)

### Added
- **Engineering docs & plan (`PF-01`):** Added `AGENTS.md`, `CLAUDE.md`, and `V1-PLAN.md`, and verified private repo & Wrangler rollback baseline (`0ab69bf3-f5f0-489b-b5eb-c570d3e8fa01`).
- **Real 404, sitemap, & structured data (`PF-04`):** Added `src/pages/404.astro` using shared `InfoPage.astro`, dynamic `src/pages/sitemap.xml.ts` via `src/lib/seo.ts`, `Person` and `WebSite` JSON-LD on `src/pages/index.astro`, and `scripts/check-links.mjs`.
- **Privacy, accessibility, & hardened HTTP headers (`PF-05`):** Added `/privacy` and `/accessibility` pages linked from `src/components/Footer.astro`; added `src/lib/csp.ts` and `astro.config.mjs` build hook generating `public/_headers` and `dist/_headers` with HSTS (`max-age=63072000; includeSubDomains`) and SHA-256 CSP hashes for inline scripts.
- **CI, ESLint, & runbook (`PF-06`):** Added strict type-checked ESLint (`eslint.config.mjs`), pinned SHA `.github/workflows/ci.yml`, `scripts/check-ci.mjs`, and expanded `README.md` setup, test, deploy, rollback, and event-query docs.
- **Mobile 360px, keyboard, & Lighthouse gates (`PF-07`):** Added Playwright `mobile-360` project, `tests/e2e/mobile-and-keyboard.spec.ts`, and `scripts/check-lighthouse.mjs` enforcing mobile budgets (performance >= 90, accessibility >= 95, LCP <= 2500ms, CLS <= 0.1).
- **Release hygiene (`PF-10`):** Added this `CHANGELOG.md`, `"Last updated 24 December 2026."` footer line, updated `V1-PLAN.md` v1.0 readiness statuses, and prepared `W1`–`W7` notes in `HUMAN-NOTES.md`.

### Changed
- **Truth audit & tax practice anonymisation (`PF-02`, `PF-03`):** Removed placeholder copy in `PRODUCT.md` and unverified claims; anonymised the client platform card (`id: duopolis`), proof lines, and neutral preview image as an Australian tax practice while retaining the factual employment line in `About.astro`; split `src/data/skillGraph.ts` so source labels stay out of client WebGL bundles.
- **Public CV alignment (`W2`):** Regenerated `public/danny-li-cv.pdf` from updated `docs/cv-portfolio.txt` to match `/super-compare` post-fork claims (dropping `"five major"` funds, suitability algorithm, and session storage) and anonymise internal Duo Tax product names while keeping the employment line.
- **Mobile & dialog performance (`PF-07`):** Deferred hidden `<dialog>` video poster fetches via `data-poster`, paused dialog videos synchronously on `cancel`, staged/optimized `CodeLayer.tsx`, skipped MSAA on narrow viewports in `SceneRoot.tsx`, and moved WebGL startup/chunk load after initial idle settle in `SceneShell.tsx`.

### Skipped
- **`PF-08` (more launched products):** No new Wave 1/2 launches recorded in `ledger/DEPLOYS.md`.
- **`PF-09` (Minishift clean-room swap):** Skipped until the clean-room `MS` build launches.
