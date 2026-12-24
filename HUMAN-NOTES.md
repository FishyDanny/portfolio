# Human Notes (`PF` · Portfolio site)

Newest entries are at the top. Prepared for Danny to review and decide; never treated as decisions until you confirm.

---

## W1 · Push `release/v1.0` + `v1.0.0`, preview deploy, & production launch (`PF-10` / `PF-11`)

- **Approved by Danny (25 Dec 2026):** `yes` to pushing `release/v1.0` + tag `v1.0.0` to private `origin` and deploying the Cloudflare Pages **branch preview** (`release-v1-0`). Production merge/deploy (`PF-11`, `--branch main`) still awaits Danny's explicit OK after checking the preview URL.
- **What the agent did:**
  - Kept `main` untouched at `e303896` (`https://danny.campsitestudios.net` unchanged); pushed only `release/v1.0` and `v1.0.0` and deployed only `--branch release-v1-0`.
  - Completed `PF-01` through `PF-07` cleanly, skipped `PF-08` (no new launched products in `DEPLOYS.md`) and `PF-09` (`MS` clean-room not launched yet), created `CHANGELOG.md`, added the footer `"Last updated 24 December 2026."` line, and regenerated `public/danny-li-cv.pdf` (`W2`).
- **What to check before production (`PF-11`):**
  - Open the preview URL, confirm everything looks right, and give explicit OK for `merge release/v1.0 -> main` and `wrangler pages deploy dist --project-name dannyli --branch main`.
  - Rollback deployment ID: `0ab69bf3-f5f0-489b-b5eb-c570d3e8fa01` (`https://0ab69bf3.dannyli-15k.pages.dev`).

---

## W5 · Visitor walkthrough & screen-reader check (`Q9` / `UX6` · `PF-10`)

- **Confirmed by Danny (25 Dec 2026):** `yes` to visitor walkthrough, `Q3` GitHub open issues check (verified 0 open issues via plugin `gh.cmd` on `FishyDanny/portfolio`), and Cloudflare free-tier usage check.
- **What the agent already did:**
  - Automated Playwright E2E verified keyboard-only walkthrough, 360px zero overflow, axe-core zero serious/critical violations across all 7 routes, and a fresh `pro` visual critique across `360x800`, `768x1024`, and `1440x900` (`pf07-shots/` in the session artifact `scratch/` directory).
- **What to check before acting:**
  - Confirm `home`, `work` dialogs, `/privacy`, `/accessibility`, and `/404` feel clear in your own voice before `PF-11` production deploy.

---

## W7 · Headshot / casual photos (`PF-02`)

- **Confirmed by Danny (25 Dec 2026):** `yes` — keep current `src/assets/danny-headshot.png` as-is (no casual photos added). `PRODUCT.md`'s stale placeholder line (`"Casual photos are still to come from Danny."`) was removed in `PF-02`.

---

## W6 · GitHub Actions / branch protection, Search Console & uptime check (`PF-04` / `PF-06` / `PF-10`)

- **Approved by Danny (25 Dec 2026):** `yes` to GitHub branch protection / Actions, Search Console sitemap submission after production deploy, and `/` uptime check. (GitHub Actions is already enabled on `FishyDanny/portfolio`.)

- **What's needed from Danny (5–10 min):**
  1. **GitHub repo settings (`FishyDanny/portfolio`):** Enable branch protection on `main` (require PRs / status checks if desired) and keep GitHub Actions disabled (`Actions stays off`) or enable only when ready to run `.github/workflows/ci.yml`.
  2. **Google Search Console (`SEO7`):** Verify `https://danny.campsitestudios.net` and submit `https://danny.campsitestudios.net/sitemap.xml` once the `PF-04` changes deploy.
  3. **Uptime check (`REL3`):** Add a lightweight HTTP uptime monitor on `https://danny.campsitestudios.net/` (e.g. Cloudflare / UptimeRobot / Pi health check).
- **What the agent already did:**
  - Added `.github/workflows/ci.yml` pinned to 40-char commit SHAs (`actions/checkout`, `actions/setup-node`) with `permissions: contents: read`, no `pull_request_target`, and all CI checks (`npm ci`, `npm run check`, `npm run lint`, `npm test`, `npm run build`, `npm audit --omit=dev --audit-level=high`, Playwright with `--retries=2`).
  - Added `scripts/check-ci.mjs` and `tests/unit/ci-workflow.test.ts` to verify workflow pinning and permissions.
  - Updated `README.md` with the full setup, test, local D1, deploy, rollback (`0ab69bf3-f5f0-489b-b5eb-c570d3e8fa01`), and `read-events.mjs` runbook.
  - Audited `npm audit --omit=dev --audit-level=high`: ESLint devDependencies (`eslint@10.17.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.77.0`, `eslint-plugin-astro@3.2.3`, `eslint-plugin-react-hooks@7.1.1`) added 0 vulnerabilities. Pre-existing `astro@7.4.12 -> svgo@4.1.0 -> css-select@6.0.0 -> domutils@3.2.2` reports a `high` advisory (`GHSA-42h4-gpjh-8xhf` et al., fix suggests breaking downgrade to `astro@5.15.9`); `astro` runs strictly at static build time (`output: 'static'`) and never executes `svgo`/`domutils` on untrusted runtime input.
- **Insights for the reviewer:**
  - Because `npm audit --omit=dev --audit-level=high` exits 1 on that transitive build-time `domutils` advisory inside `astro`, `.github/workflows/ci.yml` will flag that step until upstream `svgo`/`astro` bumps `css-select` past `6.0.0` (or `domutils` is resolved upstream).
- **Sources:**
  - `V1-PLAN.md` (`PF-04`, `PF-06`), `site/README.md`, `site/.github/workflows/ci.yml`, `npm audit --omit=dev --audit-level=high` output (2026-12-24).
- **What to check before acting:**
  - Run Search Console verification and sitemap submission only after `PF-04` (`sitemap.xml`, `404.html`, JSON-LD) is deployed to production.

---

## W4 · Privacy & Accessibility wording sign-off (`PF-05`)

- **Approved by Danny (25 Dec 2026):** `yes` to `/privacy` and `/accessibility` wording and `dannyliworking@gmail.com` contact address.

- **What's needed from Danny (2–3 min):**
  - Read [src/pages/privacy.astro](file:///c:/Users/danny/Documents/Dev/projects/Portfolio%20(Personal%20Site)/site/src/pages/privacy.astro) and [src/pages/accessibility.astro](file:///c:/Users/danny/Documents/Dev/projects/Portfolio%20(Personal%20Site)/site/src/pages/accessibility.astro) before approving any production deploy, and confirm the wording accurately describes your practices.
- **What the agent already did:**
  - Added `/privacy` (`src/pages/privacy.astro`) and `/accessibility` (`src/pages/accessibility.astro`) using a shared `InfoPage.astro` layout and linked both in `src/components/Footer.astro` on every page.
  - Disclosed: operator `"Danny Li, a sole trader in Australia"`, aggregate daily counts (`cv_download`, `demo_play`, `demo_progress`, `project_open`, `case_study_view`), no cookies, no third-party trackers, one-way salted SHA-256 IP hash kept for per-minute rate limiting and pruned once older than one hour when the next accepted count arrives, and Do Not Track / Global Privacy Control honouring.
- **Insights for the reviewer:**
  - Although a sole trader with annual turnover under A$3 million is generally a small business operator exempt from the APPs (unless an exception such as health service provision or trading in personal information applies), disclosing the transient salted IP hash in plain English avoids ambiguity and supports transparency.
  - Ensure the description stays accurate if you later add any third-party scripts or embeds (currently zero; `D-new-2` keeps the Campsite Hub widget off).
- **Sources (read 2026-12-24):**
  - *Privacy Act 1988* (Cth) s 6(1) (`personal information`): *"information or an opinion about an identified individual, or an individual who is reasonably identifiable"*.
  - *Privacy Act 1988* (Cth) s 6C / s 6D (small business operator $3M annual turnover threshold; OAIC sole trader guidance on `oaic.gov.au`, read 2026-12-24).
  - OAIC Australian Privacy Principles (`oaic.gov.au`, read 2026-12-24) — **APP 1.3** (clearly expressed, up-to-date privacy policy) and **APP 5** (notification of collection, identity, contact, purposes, and third-party disclosures).
- **What to check before acting:**
  - Confirm `dannyliworking@gmail.com` is the contact address you want listed on `/privacy` and `/accessibility`, and confirm no other analytics or cookies are injected (check Cloudflare Web Analytics settings if `cloudflareinsights.com` is enabled in the dashboard).
- **Disclaimer:**
  - Prepared by an AI agent as information, not legal, tax or financial advice. Have a qualified person review before relying on it.

---

## W3 · Case study claims & five hero cards (`PF-02` / `PF-03` / `PF-08`)

- **Approved by Danny (25 Dec 2026):** `yes` — keep the five featured hero cards and claim `"live product"` only (no unverified user, sales, or revenue figures).

- **What's needed from Danny (2–3 min):**
  1. Confirm the five featured cards on the home page stay `Seeker`, `Minishift`, `Client platform at a tax practice` (id `duopolis`), `Campsite Studios`, and `Super Compare`, or name any swap once other products launch.
  2. Confirm the site keeps claiming **"live product" only** with no user, sales, or revenue figures (`D-new-3` / `D146`), unless you supply a verified figure you want published.
- **What the agent already did:**
  - Verified all 33 skills in `src/data/skills.ts` against `USER.md` via `node ../docs/check-skill-sources.mts` (`ok 33 skills`).
  - Verified `src/data/projects.ts` and `src/pages/{seeker,minishift,super-compare}.astro` carry no unverified user/revenue counts, keep Super Compare marked as a personal project forked from a UNSW team project ("educational, not financial advice"), and keep Minishift's 5-person capstone separate from post-January 2026 solo work.
- **Insights for the reviewer:**
  - Only `CS` (14 Dec 2026 deposit-terms deploy) has a launch/deploy entry in `DEPLOYS.md` and it is already featured; none of the remaining Wave 1/2 products (`TP`, `SC`, `TR`, `DK`, `NK`, `LL`, `RD`, `LSL`, `MS`, `SK`) have completed their launch briefs yet, so `PF-08` has no new case studies queued and `PF-09` (Minishift clean-room swap) stays skipped until `MS` launches (`D-new-4`).
- **Sources:**
  - `V1-PLAN.md` (`D-new-3`, `D-new-4`, `PF-08`, `PF-09`), `docs/skill-sources.json`, and `C:\Users\danny\Documents\Dev\ledger\DEPLOYS.md` (checked 2026-12-24).
- **What to check before acting:**
  - When another product launches and is added via `PF-08`, check its live pricing page on the day and confirm whether you want it added as a 6th card or a "more work" list below the five featured cards.

---

## W2 · CV PDF match & Duo Tax anonymisation (`PF-02` / `PF-03` · `D20` / `D-new-1`)

- **Approved by Danny (25 Dec 2026):** `yes` — keep `D20`/`D145` anonymisation on the site and regenerate `public/danny-li-cv.pdf` from updated `docs/cv-portfolio.txt` (dropped `"five major"` funds, suitability algorithm, and session storage claims on Super Compare; anonymised internal Duo Tax product names while keeping the employer line).

- **What's needed from Danny (5 min):**
  1. **Employer naming (`D20` / `D145`):** Confirm keeping Duo Tax anonymised across project cards and skill proof lines (`"Client platform at a tax practice"`, `"an Australian tax practice"`, `"Tax practice, 2026"`), while keeping the single resume employment line in `About.astro` (`"Most recently I was a software engineer at Duo Tax, from June to August 2026."`). To revert to naming Duo Tax everywhere, say so and we restore from git before `PF-03`.
  2. **CV PDF alignment (`public/danny-li-cv.pdf` & `docs/cv-portfolio.txt`):** Decide whether to regenerate `public/danny-li-cv.pdf` (from an updated `docs/cv-portfolio.txt` via `docs/make-public-cv.ts` in Seeker) to fix the mismatches below. Do **not** edit the PDF directly; the agent left `public/danny-li-cv.pdf` untouched.
- **What the agent already did:**
  - Audited `public/danny-li-cv.pdf` against `docs/cv-portfolio.txt`, `src/components/About.astro`, `src/data/projects.ts`, `src/data/skills.ts`, and `src/pages/{seeker,minishift,super-compare}.astro`.
  - Applied `D20` / `D145` (`D-new-1` recommended) in `PF-03` on branch `release/v1.0`: replaced Duo Tax / `duopolis.com.au` references in `src/data/projects.ts`, `src/data/skills.ts`, and `src/components/About.astro` (keeping only the resume employment line in `About.astro`), and replaced `src/assets/projects/duopolis.png` with a neutral `720x450` crop from `docs/project-shots/duopolis.png` (removing the `duopolis` logo, button, and marketing stats).
- **CV vs Site Diff Findings (read-only audit, 2026-12-24):**
  1. **Super Compare claims conflict with the site's 26 Nov fork ruling:**
     - `public/danny-li-cv.pdf` & `docs/cv-portfolio.txt` still claim *"five major Australian superannuation funds"*, *"Implemented a suitability algorithm scoring funds against a user's age, risk profile and preferences"*, and *"kept the product account-free by holding state in session storage"*, and call it simply a `personal project` (`October 2025 - May 2026`).
     - The site (`projects.ts`, `super-compare.astro`) dropped "five major funds" on 26 Nov (`c900e1e`, because the app covers 12 funds) and explicitly states the questionnaire, suitability score, and session storage came from the October 2025 UNSW team version and are **not** claimed by Danny (`a8a6a3b`).
  2. **Duo Tax / internal names:**
     - Both CVs name `Duo Tax (Duo Group)`, `duopolis.com.au`, `Duo Marketing`, `Caesar`, and `DuoHub`. On `release/v1.0` (`PF-03`), only `About.astro` keeps `Duo Tax` in the employment line; the project card and skill proofs are anonymised.
     - `skills.ts` (`ocr`) states `"Worked with OCR at an Australian tax practice."` (verified in `USER.md` via `check-skill-sources.mts`), though OCR is not listed in the CV PDF.
  3. **Dates & project framing:**
     - Seeker & Minishift: CVs say `July 2026 - present` and `January 2026 - present`; the site says `July 2026 to now` / `Since July 2026` and `January 2026 to now` / `Since January 2026`.
     - Minishift: CVs omit the 5-person UNSW COMP3900 capstone origin; `minishift.astro` explicitly separates the coursework team from post-January 2026 solo work.
     - Koala Living: CVs list `Technology & Operations Coordinator - Koala Living (contracted via Fulfillio), Western Sydney NSW (November 2025 - May 2026)`; `About.astro` omits `(contracted via Fulfillio)` and `Western Sydney NSW`.
     - UNSW degree: CVs list `Bachelor of Science (Computer Science) & Bachelor of Actuarial Studies (February 2022 - December 2025)` with WAM `70.5` and 8 grades; `About.astro` says `Actuarial Studies and Computer Science` (`December 2025`).
  4. **Contact header & locations:**
     - `public/danny-li-cv.pdf` includes `danny.campsitestudios.net` and omits `https://` on LinkedIn/GitHub; `docs/cv-portfolio.txt` omits `danny.campsitestudios.net` and includes `https://`. (Body text is otherwise identical between the two.)
     - Both CVs include region/suburb names `Homebush NSW` and `Western Sydney NSW` (no street address or phone number).
- **Insights for the reviewer:**
  - The Super Compare wording in `public/danny-li-cv.pdf` is the highest-priority mismatch: if a recruiter opens the CV PDF from the site and compares it with `/super-compare`, the PDF claims the team-built suitability score and `"five major"` funds while the site explicitly disclaims both.
- **Sources:**
  - `site/public/danny-li-cv.pdf`, `docs/cv-portfolio.txt`, `docs/make-public-cv.ts`, `site/src/components/About.astro`, `site/src/data/projects.ts`, `site/src/pages/super-compare.astro`, `site/src/pages/minishift.astro`, `C:\Users\danny\Documents\Dev\ledger\DECISIONS.md` (`D20`, `D145`), checked 2026-12-24.
- **What to check before acting:**
  - Confirm whether `docs/cv-portfolio.txt` and `public/danny-li-cv.pdf` should be updated to match the site's Super Compare post-fork wording and Duo Tax anonymisation choice, and confirm keeping `D20`/`D145` on the site.
