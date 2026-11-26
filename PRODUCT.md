# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (static output) with one React island running React Three Fiber, and Tailwind CSS 4 under its own tokens. A Pages Function with D1 counts CV downloads, demo plays and project opens anonymously. Deployed to Cloudflare Pages. Chosen by Danny over Next.js and plain Vite: it gives a fast first paint, with the 3D scene loading after it.

## Users

Recruiters and hiring managers filling software engineering roles in Sydney. They arrive from a resume, LinkedIn or GitHub link, often on a phone, and give the page seconds before deciding whether to read on. A smaller audience is curious developers, who will poke at the interactive parts.

## Product Purpose

Danny Li's personal portfolio. It has two jobs, in order:
1. Impress with design and motion in the first few seconds.
2. Prove his skills, each skill carrying one line of evidence from real work.

Success is a hiring manager who remembers the site and trusts what it says enough to book an interview.

Round 1 (17 November 2026) covered the hero, a scroll-driven skills story, the skills map and a play mode. By 26 November the scroll story and play mode were gone, by the owner's choice: the hero says who Danny is and what roles he wants, work comes first with a recorded demo per project, the skills are a switchboard, and Seeker has a case study page.

## Positioning

The site behaves like the work it describes. Danny's paid role was connecting systems at Duo Tax:
- platform integrations with YouTube, Meta and TikTok
- CRM and marketing-analytics work
- replacing bought SaaS with in-house tools.

The site is a living network where signals fire between nodes and a fish carries each one, not a static list of projects. The fish also nods to his handle, FishyDanny.

## Operating Context

- Read in a few seconds on a phone, or for a minute or two at a desk.
- Linked from resumes, so every claim may be checked in an interview.
- Inspired by a viral "hi, i'm vivian" portfolio, a drivable RC-car portfolio and Apple product reveal pages. These are inspiration only, never copied.

## Capabilities and Constraints

- **Proof lines:** every skill shown carries one proof line at exactly the detail of its source, or no line at all.
- **Employment:** dates and title exactly as on the resume.
- **Evidence only:** a skill appears only when real work evidences it.
- **Public contact:** email `dannyliworking@gmail.com`, linkedin.com/in/dannyxyli and github.com/FishyDanny. No phone number or street address.
- **Public repo:** the repository is public, so nothing private goes in it.

## Brand Commitments

- **Name:** Danny Li.
- **Palette (binding, set by Danny):** white and purple primary, orange secondary. Orange is the signal colour.
- **Motifs (binding, set by Danny):** code drifting in the background, fish swimming through it, a node network firing in sequence, and Apple-style scroll-driven reveals.
- **Photo:** his real headshot. AI-generated portraits are never used.
- **Voice:** plain, confident, lowercase-friendly in display lines but never cute. No hype, no exclamation marks, no invented numbers.

## Evidence on Hand

- **Facts:** the employment and project facts from Danny's own records, written in `src/data/skills.ts` as proof lines with a source label.
- **Headshot:** `src/assets/danny-headshot.png`. Casual photos are still to come from Danny.
- **What doesn't exist:** no testimonials, client quotes, usage figures or awards. None may be invented.

## Product Principles

1. Every claim survives an interview question.
2. The motion explains the work. Nothing moves only to decorate.
3. A recruiter in a hurry is never stuck in the toy. Content is always one scroll or one key away.
4. The same skills map, seen three ways: hero, story and play.

## Accessibility & Inclusion

WCAG 2.2 AA:
- 4.5:1 text contrast and 3:1 for controls and focus rings.
- Reduced motion is honoured, and any motion can be paused.
- Nothing flashes more than three times a second.
- Every action works from the keyboard, and all skills and proof exist as real HTML for screen readers.
- A still SVG map replaces the 3D scene when WebGL is unavailable.
