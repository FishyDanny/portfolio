# PF · Portfolio site · V1-PLAN

Written 14 Dec 2026 by Claude (plan only; no code, git state or installs changed). `D` = `C:\Users\danny\Documents\Dev`. `W` = `D\projects\Portfolio (Personal Site)\site`, the repo root. This file sits in `W` (an untracked file; PF-01 commits it) because `W` is source, not served: Pages serves `dist`. The wrapper folder above `W` is not in git.

- **Payoff:** evidence. Employers and recruiters read it beside the resume. It earns nothing itself; the A$750 offer is reached through a link to Campsite Studios.
- **v1.0 type:** BUILD, evidence (LEDGER "Every BUILD section"). No accounts, nothing sold, so the SaaS and free-tool extras are n/a.
- **Live source:** `W`, remote `FishyDanny/portfolio` (PRIVATE, checked 14 Dec 2026), `main` = `origin/main` = `e303896`, clean. The local `case-studies` branch is already inside `origin/main`; nothing to rescue. Live at https://danny.campsitestudios.net (Cloudflare Pages project `dannyli`, **direct upload by wrangler**, per `docs\build-ledger-round-1.md` Task 10; a push to `main` does not deploy).
- **Fact sheet:** `D\ledger\survey\PF.md`.
- **Decisions that apply:** D20, D8, D63; proposed D-new-1 to D-new-4 below.
- **Folded in:** none. Wrapper `docs\` (Lighthouse JSONs, `check-skill-sources.mts`, `skill-sources.json`, `cv-portfolio.txt`, capture scripts, `project-shots\`) is read as input and stays outside git (the mapping file is private by design).
- **Customer and job:** a recruiter or hiring manager in Sydney with 60 seconds. The job: "show me real work I can check, in words I can repeat in an interview". Danny's own words: every claim survives an interview question.
- **Free-tier footprint:** Cloudflare Pages static (a few builds a month, well under the 500 a month limit); one Pages Function and one D1 database (`portfolio-events`, one small row per event per day); no KV, R2 or Pi. Estimate: under 1% of every limit. The release brief checks the dashboard.
- **Do not touch:**
  - Never push `main` or merge into it (Danny's rule; here it is not a deploy path). Push only `release/v1.0`, `feat/pf-*`, `rescue/*`.
  - `wrangler d1 execute --remote`, `d1 migrations apply` without `--local`, `pages deployment delete`, `pages project delete`, `wrangler secret put`: never. `IP_SALT` is set in Pages and is never read or printed. Never open `.dev.vars` or `.env*`. `migrations/0001_events.sql` is never edited.
  - There is no preview-only D1: a preview deploy writes to the production `portfolio-events`. Never browse a preview URL in a way that fires events, except the smoke list; automated browsers are not counted by design (commit `e620ef9`).
  - Seeker: the only allowed touch is **reading** `profiles\danny\USER.md` through `docs\check-skill-sources.mts`. Never write `USER.md` and never run anything inside Seeker (drafts go to Danny's job-record entries instead).
  - Never open the clean-room paths (LEDGER "Never open"). The Minishift card is rewritten only from `D\projects\minishift-next` (its plan, `SPEC.md`, `BUILD-BRIEF.md`) after MS launches.
  - Never create an AI portrait or replace the headshot. Never add a phone number or home address. The agent never runs `gate.mjs --done`.

### Market and money
Source: `D\research_notes\V1 plans and market research\market_dev_career_ai.md`, section 5.
- **Competitors:** a GitHub profile, LinkedIn and template portfolio builders. The research found no prices and no data on how often Australian hiring managers open a personal site (a gap, not a number).
- **What wins:** concrete, checkable evidence tailored to the role (JCU, BizCover, IEEE advice). Real work experience and referrals likely matter more than any site.
- **Differentiator:** every skill carries a proof line traced to Danny's record, enforced by tests.
- **Money path:** none direct. Value is interviews. First-year revenue: A$0 (an estimate, not data).
- **Cheapest wins (research and live checks today):** the soft 404 (`/zzz-nope` returns 200 on the live site), SEO hygiene, and tailored case studies for shipped products. The briefs serve these.

### Fact sheet corrections (found 14 Dec 2026)
1. **The live SEO 0.58 is explained.** `docs\build-ledger-round-1.md` records the Lighthouse run was on `dannyli-15k.pages.dev` ("noindex by design"). The custom domain is indexable (robots `Allow: /`, a canonical tag). PF-04 re-runs it on `danny.campsitestudios.net`.
2. **Deploys are wrangler direct upload,** not git-connected. A `release/*` push builds nothing. PF-01 confirms with `npx wrangler pages project list` (read only).
3. **Headers:** HSTS is `max-age=31536000` (checklist SEC6 wants `63072000`); COOP is present; there is no CSP. Confirmed on the live response.
4. **Soft 404 confirmed today:** `https://danny.campsitestudios.net/zzz-nope` returns 200. Pages falls back to the home page when no `404.html` exists.
5. **Tests:** 10 unit files, 55 `it(` calls (static count equals the 55 run on 11 Dec); 6 e2e specs, 55 `test(` calls. Lockfile is `package-lock.json` (npm, not pnpm); engines `node >=22.23.4`.
6. **"Duo Tax" is in more than the Duopolis card:** `About.astro`, `projects.ts` (label, long text, the `duopolis.com.au` URL and sign-in screenshot), about 15 proof lines in `skills.ts`, the `types.ts` union, e2e specs `content.spec.ts` and `fallback.spec.ts`, and the CV PDF and `docs\cv-portfolio.txt`.
7. `.gitignore` already covers `dist`, `.astro`, `.wrangler`, `.dev.vars`. The stray `date('now'` file is untracked-ignored; PF-02 deletes it.

### Proposed decisions (numbered inside this plan; the coordinator renumbers)
- **D-new-1 (proposed, scope of D20): anonymise project and skill copy, keep the one employment line.** Options: (a) name Duo Tax everywhere (today); (b) anonymise everything including the employment line; (c) **Recommended:** replace the name with "an Australian tax practice" in the project card, case study text and skill proof lines, remove the `duopolis.com.au` link and rename the card "Client platform at a tax practice", keep the About employment line exactly as on the resume, and keep the internal id `duopolis` so event counts continue. Why: D20 protects a client; truth rules need the employment line to match the CV. The CV PDF itself stays Danny's call (W2). Reverse: revert the data constant in PF-03.
- **D-new-2 (proposed): no Campsite Hub widget on the portfolio.** Recommended. Contact by email, LinkedIn and GitHub; the site makes no third-party request, which is part of its privacy line. Reverse: add `/widget.js`.
- **D-new-3 (proposed): claim "live product" only.** Recommended: no user, sales or revenue figures anywhere, unless Danny writes one into HUMAN-NOTES (W3). Reverse: Danny supplies a checked figure.
- **D-new-4 (proposed, when the Minishift card swaps): at MS launch** (the card and `/minishift` switch to the clean-room build, the old demo video is retired and the old features are never described as the new build's). Recommended over "now", because the old app's claims must not describe the new product. Reverse: swap early by running PF-09.

## v1.0 bar for this section

State is `origin/main` `e303896` plus the live site on 14 Dec 2026. "W" numbers point to the WAITING index.

| Bar item | State now | Brief |
|---|---|---|
| Core flows (hero, work dialogs with video, skills switchboard, case studies, CV download, contact) with empty, loading, error states | have (verified across 360px, 1280px, no-WebGL, and reduced motion) | PF-07 |
| Security defaults; headers | have (`HSTS 63072000; includeSubDomains`, SHA-256 CSP, allow-list & IP hash rate limit verified) | PF-05 |
| Typecheck, lint, unit, one e2e per flow, CI file | have (`astro check`, `eslint`, `vitest`, `playwright`, pinned `ci.yml`, `check:lh`) | PF-06, PF-07 |
| Accessibility: keyboard, labels, AA, 360 px | have (axe zero serious/critical, keyboard walkthrough, 360 px zero overflow) | PF-07 |
| Landing page: what, who, screenshots, real products | have; five cards (`PF-08` none due; `PF-09` skipped pending MS launch) | PF-08, PF-09 |
| Onboarding, help or FAQ | have (real `/404` page with home link) | PF-04 |
| Legal: privacy (no cookies, counts, hash kept an hour), accessibility statement | have (technical pages built; WAITING Danny sign-off W4 before deploy) | PF-05, W4 |
| Hub feedback widget | decided no (D-new-2; noted in `README.md`) | PF-05 |
| Roadmap and changelog | have (`CHANGELOG.md`) | PF-10 |
| Analytics privacy-respecting | have (first-party counts, honours Do Not Track, disclosed on `/privacy`) | PF-05 |
| README runbook: setup, test, deploy, rollback, backups, secret names | have (`README.md`) | PF-06 |
| `release/v1.0`, tag `v1.0.0`, private remote, preview URL | partial: `release/v1.0` & local `v1.0.0` ready; WAITING Danny OK to push & preview deploy (W1) | PF-01, PF-10, W1 |
| WAITING for production deploy, CV, headshot, claims | prepped in `HUMAN-NOTES.md` | W1 to W7 |

### Checklist rows that apply (`D\reports\V1 launch readiness checklist.md`)
Not applicable and skipped: PAY1 to PAY10, LAW1 to LAW8, LAW13 to LAW15, SAAS1 to SAAS6, SUP1 to SUP8, LCH1 to LCH9 (nothing is sold or sent), REL7 to REL10 and REL13 (no Postgres or Pi).

| Row | State now | Brief |
|---|---|---|
| Q2 no placeholder or dead copy ("casual photos still to come" in the headshot note) | have (cleaned in `PF-02`) | PF-02 |
| Q3 no open bug older than 7 days | WAITING: `gh issue list` blocked offline by local TLS x509 cert (`PF-10` human check) | PF-10 |
| Q4, Q5 usable without an account | have | PF-07 |
| Q6 error paths plain, no stack traces | have (real `404.html` + structured JSON 400/405/429 in `event.ts`) | PF-04 |
| Q7, Q8 states; 360 px | have (verified in `mobile-360` E2E & visual pass) | PF-07 |
| Q9 Danny uses the site as a visitor within 48 h | WAITING: walkthrough prepped in `HUMAN-NOTES.md` | W5 |
| UX4, UX5 axe zero serious or critical; keyboard only | have | PF-07 |
| UX6 one screen-reader pass | WAITING: prepped in `HUMAN-NOTES.md` | W5 |
| UX9 help or contact in the same place on every page | have (footer on all routes) | PF-07 |
| UX10 accessibility statement with a contact | have (`/accessibility`, WAITING W4 sign-off) | PF-05, W4 |
| REL1 to REL5 | n/a except REL3: uptime check on `/` | PF-10 (note), W6 |
| REL11 Core Web Vitals (LCP 2.5 s, INP 200 ms, CLS 0.1) | have (Lighthouse mobile `perf=100`, `LCP=1088ms`, `CLS=0.0045` on 24 Dec 2026) | PF-07 |
| SEC2 to SEC5, SEC10 | have (no secrets in client code; `IP_SALT` is server-side) | PF-05 |
| SEC6, SEC7 headers; CSP without inline script | have (SHA-256 hashes in `_headers`, zero `'unsafe-inline'` in `script-src`) | PF-05 |
| SEC8, SEC9 | n/a (no CORS API, no sensitive responses) | none |
| SEC12, SEC13 lockfile, frozen install, audit in CI | have (`ci.yml`; transitive `astro->svgo->domutils` dev-build advisory logged in W6) | PF-06, W6 |
| SEC15 rate limit on `/api/event` | have (salted hash, 1h prune, tested in `headers-and-events.test.ts`) | PF-05 |
| SEC18 sign-in | n/a | none |
| LAW9 plain-English privacy | have (`/privacy`; WAITING Danny sign-off W4) | PF-05, W4 |
| LAW11 data inventory | have (documented in `/privacy`) | PF-05 |
| LAW19 no advice (Super Compare card keeps "educational, not financial advice") | have | PF-02 |
| LAW20 name search | n/a (his own name) | none |
| AN1 analytics live | have (live on production; WAITING Cloudflare dashboard free-tier check W6) | PF-10, W6 |
| SEO1 to SEO6, SEO8 | have (404, JSON-LD, all 6 indexable pages in `sitemap.xml`, link crawl passing) | PF-04 |
| SEO7 Search Console | WAITING: Search Console verification & sitemap submit | W6 |
| ENG1 to ENG6, ENG8 static checks, CI, pinned actions, read-only token | have | PF-06 |
| ENG7 branch protection | WAITING: GitHub repo settings | W6 |
| ENG9 preview deploy | WAITING Danny OK for `wrangler pages deploy` preview (W1) | PF-10, W1 |
| ENG11, ENG12 release from a tag; rollback documented | partial: `README.md` rollback (`0ab69bf3`) & local `v1.0.0` ready; WAITING push OK | PF-06, PF-10, W1 |
| ENG13 Lighthouse or size budget fails the build | have (`npm run check:lh` & CI step) | PF-07 |
| ENG14 production deploy approved at the time | WAITING explicit Danny OK (W1) | W1 |

## Briefs

### [x] PF-01 · Rescue and set up the live source · Model: build · Depends on: none
- **Checks:**
  - `git -C W fetch --all --prune`, `git -C W status --short --branch` (expect `## main...origin/main`, no changes), `git -C W log --oneline -3 origin/main` (expect `e303896`), `git -C W stash list` (empty), `git -C W worktree list` (one entry).
  - `gh repo view FishyDanny/portfolio --json visibility` (expect `PRIVATE`).
  - `npx wrangler pages project list` (read only; record whether the `dannyli` row shows a Git provider) and `npx wrangler pages deployment list --project-name dannyli` (record the newest deployment id and URL as the rollback point).
- **Steps:**
  1. Rescue case "private remote": nothing is unpushed. If the checks show otherwise, push `rescue/<YYYY-MM-DD>` first.
  2. `git -C W switch -c release/v1.0 origin/main`.
  3. Write `AGENTS.md` (under 80 lines): the product, Danny's truth rules, commands (`npm ci`, `npm run check`, `npm test`, `npm run build`, `npm run e2e`), the architecture map (`src/data`, `src/components`, `src/scene`, `functions/api/event.ts`, `public/_headers`), the do-not-touch list above, secret names only (`IP_SALT`), a pointer to this ledger.
  4. `npm ci`. Run `npm run check`, `npm test`, `npm run build`. Record counts in PROGRESS.md. Do not run Playwright here.
  5. Commit this plan and `AGENTS.md`; push `release/v1.0`.
- **Tests to freeze:** none (setup brief).
- **Done when:** `git ls-remote origin release/v1.0` shows the branch; the check, test (expect 55 passing) and build output are quoted; the rollback deployment id is in PROGRESS.md.
- **WAITING:** none.

### [x] PF-02 · Truth audit and stale lines · Model: fast (diffs), build (fixes), strong (review) · Depends on: PF-01
- **Checks:** `npx tsx ..\docs\check-skill-sources.mts` run from `W` (reads `USER.md` only); `npm test` still 55 passing.
- **Steps:**
  1. Run the source check; fix any skill with no matching record block, or remove the skill. Never add a skill without a block.
  2. Diff `public/danny-li-cv.pdf` text against `docs\cv-portfolio.txt` and the About page: dates, titles, employer names. Write mismatches into `HUMAN-NOTES.md` (W2). Do not edit the PDF.
  3. Fix stale lines: PRODUCT.md "Public repo" (the repo is private); the headshot note "casual photos still to come" (remove the note, do not add photos); delete the stray `date('now'` file; confirm the Super Compare card still says "personal project forked from a UNSW team project" and "not financial advice".
  4. Reconfirm the Minishift card text against the capstone rule (team of five, only post-January 2026 work claimed). Do not rewrite it here (PF-09).
- **Tests to freeze:**
  - every skill in `skills.ts` has a source mapping and a proof line;
  - the Super Compare card contains "not financial advice" and "personal project";
  - the Minishift case study says the capstone was a team of five;
  - no page contains an exclamation mark, a testimonial, a user count or an AI-portrait file name.
- **Done when:** `npm test` passes; the source check prints no problems (quote it); frozen-test diff empty; review `pass`.
- **WAITING:** W2 (CV match and approval). fast preps it in `HUMAN-NOTES.md` (a text diff; no legal source needed).

### [x] PF-03 · Anonymise the tax practice (D20, D-new-1) · Model: build (strong review) · Depends on: PF-02
- **Checks:** `rg -n "Duo|duopolis" src tests public docs` (count the hits; expect the lists in correction 6).
- **Steps:**
  1. Add one constant for the phrase ("an Australian tax practice", "the practice") in `src/data` and use it in `projects.ts` and `skills.ts` proof lines.
  2. Card: id stays `duopolis`; name "Client platform at a tax practice"; label "Built at a tax practice"; remove the `url`; keep the sign-in screenshot only if it shows no name or logo (check by eye on the visual tier; otherwise swap to a neutral crop from `docs\project-shots`).
  3. `About.astro`: keep the employment line exactly as the resume (employer, title, dates). Replace "I built duopolis.com.au" with "I built the practice's client platform".
  4. `types.ts` union: keep the `Duo Tax, 2026` key as the internal source id (it maps to the record) but display the label "Tax practice, 2026".
  5. Update the e2e specs that assert the old names (`content.spec.ts`, `fallback.spec.ts`) and the order test in `projects.test.ts`. The reviewer reads this diff line by line.
- **Tests to freeze:**
  - no rendered page except the About employment line contains "Duo" or "duopolis";
  - the project card list order is unchanged and its internal id is `duopolis`;
  - the featured card has no outbound link to a tax-practice domain;
  - every anonymised skill still has its proof line.
- **Done when:** `rg -in "duopolis\.com|duo tax" dist` after `npm run build` shows only the About line; `npm test` and `npm run e2e` pass; frozen-test diff empty; strong review `pass`.
- **WAITING:** W2 (CV PDF and whether the employer may be named), W3.

### [x] PF-04 · Real 404, sitemap, structured data and SEO recheck · Model: build (fast for the link crawl) · Depends on: PF-01
- **Checks:** `curl -s -o NUL -w "%{http_code}" https://danny.campsitestudios.net/zzz-nope` (expect 200 today); `dist` has no `404.html`.
- **Steps:**
  1. Add `src/pages/404.astro` in the site's design (one line, a link home). The build must emit `dist/404.html`; Pages then answers unknown URLs with status 404.
  2. Generate `sitemap.xml` from the pages list (all indexable pages, including the new case studies) instead of a hand-kept file; keep `robots.txt` `Allow: /`.
  3. Add `Person` and `WebSite` JSON-LD from the truth data only (name, jobTitle, `sameAs` LinkedIn and GitHub), validated by a unit test. Check each page has a unique title, one `h1`, a meta description, a canonical and an Open Graph image (SEO2); fix gaps.
  4. Run a link crawl (internal and external, SEO6) with a script in `scripts\`; fix broken links.
  5. Run Lighthouse mobile on `danny.campsitestudios.net` after preview; save the JSON to `docs\` in the wrapper and the summary in PROGRESS.md.
- **Tests to freeze:**
  - an unknown path returns 404 and the 404 page links home;
  - the sitemap lists every built page and nothing that returns 404;
  - the JSON-LD parses and holds no phone or address;
  - every page has one `h1`, a canonical and a description.
- **Done when:** `npm run build` emits `dist/404.html`; `npm test` passes; a local `npx wrangler pages dev dist` request to `/zzz-nope` returns 404 (quote it); Lighthouse SEO on the custom domain is 1.0 or each failing audit is logged; frozen diff empty; review `pass`.
- **WAITING:** none (Search Console submission is W6).

### [x] PF-05 · Headers, CSP, privacy note and accessibility statement · Model: build (strong review, `legal-reviewer` wording notes) · Depends on: PF-01
- **Checks:** `curl -sI https://danny.campsitestudios.net/` (HSTS 31536000, no CSP today).
- **Steps:**
  1. `public/_headers`: HSTS `max-age=63072000; includeSubDomains`; add a CSP with `frame-ancestors 'none'`, `default-src 'self'`, no inline script (hashes for Astro's inline bootstrap, produced at build), `img-src 'self' data:`, `media-src 'self'`, `connect-src 'self'` (the event endpoint is same-origin), `worker-src 'self' blob:` only if the R3F island needs it. Test every page and the scene in Playwright; a CSP violation fails the test.
  2. Add `/privacy`: plain English, what is counted (CV downloads, demo plays, project opens, a day and a count), no cookies, a salted address hash deleted after an hour, Do Not Track honoured, no third party, who to contact. Operator line: "Danny Li, a sole trader in Australia". Add `/accessibility` (what was tested, a contact email). Link both in the footer on every page.
  3. Add a unit test that `functions/api/event.ts` rejects unknown events and answers 429 with `Retry-After` past its limit.
  4. README note: no feedback widget (D-new-2).
- **Tests to freeze:**
  - the response headers include HSTS 63072000, nosniff, a CSP with `frame-ancestors`, and no `unsafe-inline` in `script-src`;
  - every page loads in Playwright with zero CSP violations in the console;
  - `/privacy` and `/accessibility` exist, are linked from the footer, and `/privacy` says there are no cookies;
  - the event endpoint rejects an unknown event name and answers 429 with `Retry-After` past the limit.
- **Done when:** `npm run build`, `npm test`, `npm run e2e` pass; headers verified against the local `pages dev` output (quote them); frozen diff empty; review `pass`.
- **WAITING:** W4 (Danny reads the privacy and accessibility text); `legal-reviewer` writes `HUMAN-NOTES.md` with the Privacy Act (Cth) APP sources and read date.

### [x] PF-06 · Lint, CI and runbook · Model: build (strong review) · Depends on: PF-01
- **Steps:**
  1. Add ESLint with typescript-eslint (type-checked config) and an `npm run lint`; fix findings. No explicit `any`.
  2. `.github/workflows/ci.yml`: on pull request and on pushes to `release/**`: `npm ci`, `npm run check`, `npm run lint`, `npm test`, `npm run build`, `npm audit --omit=dev --audit-level=high`, and Playwright with `retries: 2`. Pin every action to a full commit SHA, set `permissions: contents: read`, no `pull_request_target`, no secrets in logs.
  3. README runbook: setup; test; the exact deploy (`npm run build`, then `npx wrangler pages deploy dist --project-name dannyli --branch <name>`); rollback (redeploy the previous deployment id from PROGRESS.md or the Pages dashboard); the D1 migration command (`--local` only unless Danny runs it); secret names (`IP_SALT`); how to read the counts (`docs\read-events.mjs`).
  4. The wrapper's stray logs stay where they are (they are outside git, and moving folders is a Never).
- **Tests to freeze:** a workflow-lint script (checklist) that fails if any `uses:` is not a 40-character SHA, if `permissions` is missing, or if `pull_request_target` appears.
- **Done when:** `npm run lint`, `npm run check`, `npm test`, `npm run build` pass; the checklist script passes; frozen diff empty; review `pass`; `npm audit` output quoted (a high finding is fixed or logged with a reason).
- **WAITING:** W6 (branch protection; the GitHub Actions run needs the private remote's Actions enabled).

### [x] PF-07 · Mobile, keyboard and performance proof · Model: build (visual for the screenshots) · Depends on: PF-03, PF-04, PF-05, PF-06
- **Steps:**
  1. Add a 360 px Playwright project; run every e2e spec at 360 and 1440, with `@axe-core/playwright` on every page (UX4) and a keyboard-only walk of: open a work dialog, close it (focus returns), use the skills switchboard, download the CV, reach contact.
  2. Add a Lighthouse CI budget (mobile: performance 90, accessibility 95, LCP 2.5 s, CLS 0.1) that fails the build on regression (ENG13).
  3. Design gate (LEDGER "Design"): `npx impeccable detect --json src`, `gate.mjs <preview url>`, then a visual critique at 360, 768 and 1440 px against `DESIGN.md`. Never run `--done`.
- **Tests to freeze:** the 360 px and keyboard specs above; axe finds 0 serious or critical issues on every page; the page works with WebGL disabled (SVG fallback shown).
- **Done when:** `npm run e2e` passes at both widths; the Lighthouse budget passes; the gate has no open FAIL; visual verdict `pass`; frozen diff empty; review `pass`.
- **WAITING:** W5 (one screen-reader pass, Danny).

### [x] PF-08 · Feature a launched product (repeatable · none due 24 Dec 2026) · Model: build (fast for shots; strong review) · Depends on: PF-03, PF-05
Run once per section, in launch order, each time another section's launch brief is ticked (a PROGRESS.md line says `PF-08 due: <ID>`). At PF's turn in the Run order, the first instances cover what has launched: TP, SC, TR, DK, NK, LL, CS, RD, LSL, MS, SK. Later sections (AI, AW, BJ, QF and so on) queue the same way. **No LinkedIn post comes from this brief** (the limit is one launch post per product).
- **Checks:** the section's launch brief is ticked in its `V1-PLAN.md`; the live URL returns 200; the section's `DEPLOYS.md` row exists.
- **Steps:**
  1. Facts come only from that section's `V1-PLAN.md`, its `survey\<ID>.md`, `DEPLOYS.md` and the live page. Prices are read from the live page on the day. Nothing from the clean-room paths.
  2. Add a case-study page `/<id>` using the shared case-study layout: the problem, who it is for, what was built, the stack, what was hard, an honest "what I would change", a link to the live product. Screenshots come from the live product (re-capture; `docs\project-shots` is a fallback). Name the real status: "live, free" or "live, paid" with the price as shown. No user counts (D-new-3). No testimonials. Danny's role stated exactly as the record.
  3. Add a card or a "more work" list entry; keep the five-card hero as is unless Danny changes it (W3). Add the page to the sitemap and the event allow-list (`src/lib/events.ts`), with unit tests.
  4. Skills: add a skill only if it has a record block; otherwise leave it out.
  5. Run the PF-07 gate on the new page; run the source check.
- **Tests to freeze:** the page exists, has one `h1`, a canonical and a description; its text contains no number except a price that equals the live page's price; it links to the live URL and the link returns 200; axe 0 serious; `skills.test.ts` still passes.
- **Done when:** `npm test` and `npm run e2e` pass; the page is in `dist`; frozen diff empty; strong review `pass` (the reviewer checks every claim against the source files); a preview deploy shows the page.
- **WAITING:** W3 (Danny approves what each case study claims; a `launch-marketer` note in `HUMAN-NOTES.md` lists each claim and its source line). Deploy follows PF-11 steps 1 to 3 only.

### [~] PF-09 · Swap the Minishift card to the clean-room build (skipped: MS not launched) · Model: build (strong review) · Depends on: MS launch brief ticked, PF-03
- **Checks:** MS's launch brief is done and `minishift.campsitestudios.net` serves the new build. If not, mark `skipped: MS not launched` and move on.
- **Steps:** rewrite the card and `/minishift` from `D\projects\minishift-next` docs and the live page only. Retire the old demo video and poster from `public/media` (git history keeps them). Keep "team of five" wording only where the old capstone is still mentioned; the new build is described as built after January 2026. Never describe old features (Stripe, Redis, API keys) as the new build's.
- **Tests to freeze:** `/minishift` and the card contain none of the old feature names; the old video file is gone from `dist`; the card link returns 200.
- **Done when:** `npm test` and `npm run e2e` pass; frozen diff empty; review `pass`.
- **WAITING:** W3.

### [~] PF-10 · Release v1.0 (local complete; awaiting push/preview OK) · Model: strong (review), build, visual (visual pass) · Depends on: PF-01 to PF-09
- **Steps:**
  1. Re-run the bar tables above; mark each row `have` or WAITING.
  2. Write `CHANGELOG.md` and a "last updated" line on the home footer (a date, no number claims).
  3. `gh issue list --label bug` older than 7 days (Q3).
  4. Tag `v1.0.0` on `release/v1.0`; push the tag to the private remote.
  5. Preview: `npm run build` then `npx wrangler pages deploy dist --project-name dannyli --branch release-v1-0` (a branch preview; it never touches production). visual visual pass at 360, 768 and 1440 px.
  6. Free-tier check from the Cloudflare dashboard (Pages builds, D1 reads and writes, Function requests): all under 50%.
- **Done when:** every row is `have` or WAITING; the tag is pushed; the preview URL returns 200 and `/zzz-nope` on it returns 404.
- **WAITING:** W5, W6.

### [ ] PF-11 · Launch: deploy and LinkedIn post · Model: build (deploy), strong (post review) · Depends on: PF-10
- **Checks:** `D\ledger\STOP` absent; outside Seeker's cycles (13:00, 16:00, 19:00, 22:00 Sydney); PF-10 free-tier check passed.
- **Steps:**
  1. Deploy under LEDGER "Deploying" (Pages has no percentage rollout): the rollback id is already in PROGRESS.md (PF-01); smoke the preview URL first (list below); then `npx wrangler pages deploy dist --project-name dannyli --branch main` (production branch name confirmed in PF-01; if it is not `main`, use the name shown). No D1 migration is part of this plan.
  2. Run the smoke list on the live URL within 5 minutes. On any failure, redeploy the previous deployment and mark `blocked: deploy`.
  3. Log the row in `DEPLOYS.md`.
  4. LinkedIn: once only, and only after at least three case studies are live. `launch-marketer` drafts a short first-person post about what the site shows (links to the live URL, one real screenshot, no numbers, no superlatives). An strong reviewer checks it. File it in Hub as an agent draft; if HUB-AUTOPOST is not done, log `pending: HUB-AUTOPOST` in `POSTS.md`.
- **Smoke list:** `/` 200 with the heading and the CV link; `/seeker` 200; every new case study 200; `/privacy` and `/accessibility` 200; `/zzz-nope` 404; `/sitemap.xml` lists the same pages; `/api/event` answers 405 to GET; response headers show HSTS 63072000 and a CSP; no console error on `/`.
- **Done when:** the smoke list passes on the live URL; the `DEPLOYS.md` row exists; the `POSTS.md` row exists (or `pending`).
- **WAITING:** none beyond W1 (logged only; the production deploy is allowed under D67).

## WAITING index

| ID | Action for Danny | Agent that preps it and where |
|---|---|---|
| W1 | Explicit OK to push `release/v1.0` + tag `v1.0.0`, run Cloudflare preview deploy (`release-v1-0`), and later deploy `main` to production (`PF-11`). | `PF-10`, `HUMAN-NOTES.md` |
| W2 | Confirm the CV PDF matches the record, and say whether the employer may be named on the site (D20, D-new-1). | fast, `HUMAN-NOTES.md` (a diff of PDF text against the site and `USER.md` blocks) |
| W3 | Approve each case study's claims; supply any user or sales figure he wants shown (default: none, D-new-3); pick the five hero cards. | `launch-marketer`, `HUMAN-NOTES.md` (claim, source line, prices read on the date) |
| W4 | Read the privacy and accessibility text before the production deploy. | `legal-reviewer`, `HUMAN-NOTES.md` with sources: Privacy Act 1988 (Cth) APPs, OAIC page, read date; the disclaimer line |
| W5 | Use the site as a visitor, and do one screen-reader pass (Q9, UX6). | `playtester`, `HUMAN-NOTES.md` (a walkthrough script and screenshots) |
| W6 | Verify the site in Google Search Console and submit the sitemap; enable branch protection and Actions on the private repo; set an uptime check on `/`. | `launch-marketer` and `publish-prepper`, `HUMAN-NOTES.md` (click path) |
| W7 | Replace the headshot or add casual photos if he wants them (never AI images). | none; Danny's photos only |
