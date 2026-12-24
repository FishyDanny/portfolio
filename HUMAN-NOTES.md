# Human Notes (`PF` · Portfolio site)

Newest entries are at the top. Prepared for Danny to review and decide; never treated as decisions until you confirm.

---

## W3 · Case study claims & five hero cards (`PF-02` / `PF-03` / `PF-08`)

- **What's needed from Danny (2–3 min):**
  1. Confirm the five featured cards on the home page stay `Seeker`, `Minishift`, `Client platform at a tax practice` (id `duopolis`), `Campsite Studios`, and `Super Compare`, or name any swap once other products launch.
  2. Confirm the site keeps claiming **"live product" only** with no user, sales, or revenue figures (`D-new-3` / `D146`), unless you supply a verified figure you want published.
- **What the agent already did:**
  - Verified all 33 skills in `src/data/skills.ts` against `USER.md` via `node ../docs/check-skill-sources.mts` (`ok 33 skills`).
  - Verified `src/data/projects.ts` and `src/pages/{seeker,minishift,super-compare}.astro` carry no unverified user/revenue counts, keep Super Compare marked as a personal project forked from a UNSW team project ("educational, not financial advice"), and keep Minishift's 5-person capstone separate from post-January 2026 solo work.
- **Insights for the reviewer:**
  - None of the Wave 1/2 products (`TP`, `SC`, `TR`, `DK`, `NK`, `LL`, `RD`, `LSL`, `MS`, `SK`) have completed their launch briefs in `DEPLOYS.md` yet, so `PF-08` has no new case studies queued yet and `PF-09` (Minishift clean-room swap) stays skipped until `MS` launches (`D-new-4`).
- **Sources:**
  - `V1-PLAN.md` (`D-new-3`, `D-new-4`, `PF-08`, `PF-09`), `docs/skill-sources.json`, and `C:\Users\danny\Documents\Dev\ledger\DEPLOYS.md` (checked 2026-12-24).
- **What to check before acting:**
  - When another product launches and is added via `PF-08`, check its live pricing page on the day and confirm whether you want it added as a 6th card or a "more work" list below the five featured cards.

---

## W2 · CV PDF match & Duo Tax anonymisation (`PF-02` / `PF-03` · `D20` / `D-new-1`)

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
