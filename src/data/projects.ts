/**
 * Projects shown in the work section. The copy follows the same rule as the
 * skills: only what the source supports. Each project's details, in the card
 * and in its modal, trace to a block of Danny's record.
 */

/** A recorded demo in public/media: <file>.mp4, <file>.vtt and <file>-poster.jpg. */
export interface ProjectVideo {
  file: string;
  /** How long it runs, as the card says it, such as "2 min". */
  length: string;
  /** What the visitor is watching, said under the player. */
  note: string;
}

/** What the project modal says beyond the card. */
export interface ProjectDetail {
  /** What it is for, in a sentence or two. */
  purpose: string;
  /** Everything it is built with, from the record. */
  tools: string[];
  /** The decisions and work worth asking about in an interview. */
  talk: string[];
  /** Said where the video would be, when there is none. */
  noVideo?: string;
}

export interface Project {
  id: string;
  name: string;
  /** One sentence on what it is. */
  line: string;
  /** A short note shown above the name, such as where it was built. */
  label?: string;
  /** Evidence points, featured projects only. */
  points?: string[];
  stack?: string;
  url?: string;
  video?: ProjectVideo;
  detail: ProjectDetail;
  /** A written case study on this site. */
  caseStudy?: string;
  /** File name in src/assets/projects, without the extension. */
  image: string;
  alt: string;
}

export const featuredProjects: Project[] = [
  {
    id: 'seeker',
    name: 'Seeker',
    label: 'Private project, shown with demo data',
    line: 'An autonomous job search: it scrapes the boards nightly, scores every role against a verified record of experience, and writes a tailored resume and cover letter for each.',
    points: [
      'Every claim it writes traces back to a source record, and it refuses rather than guesses.',
      'Runs nightly on a Raspberry Pi, with a React dashboard for triaging roles and picking up documents.',
    ],
    stack: 'TypeScript, Playwright, React, Express',
    video: { file: 'seeker-demo', length: '2 min', note: 'Shown with a made-up job seeker and made-up employers.' },
    caseStudy: '/seeker',
    detail: {
      purpose: 'An autonomous job search for one person. Each night it reads new job ads, scores every role against a verified record of their experience, and writes a tailored resume and cover letter for the roles worth applying to.',
      tools: ['TypeScript', 'Node.js', 'Express', 'React', 'Vite', 'Playwright', 'Docker', 'OpenAI API', 'Claude Code', 'MCP'],
      talk: [
        'Every document lands through checks with no skip option: a figure missing from the record, a claim with no source block, or coursework under an employment heading is refused.',
        'Each judgement step is routed to a Claude Code session, an API key or a local model, and records which one answered.',
        'Research and writing calls reserve their maximum cost against one daily ceiling before they are sent.',
        'Each account sees only its own profiles, enforced in one server function, and it runs in Docker on a Raspberry Pi.',
      ],
    },
    image: 'seeker',
    alt: 'The Seeker dashboard: a table of scored job roles for a demo profile',
  },
  {
    id: 'minishift',
    name: 'Minishift',
    line: 'A rostering product for Australian shift teams. I took a five-person university project on alone and kept building it.',
    points: [
      'Moved it off Supabase onto self-hosted PostgreSQL, Redis and JWT auth.',
      'Added Stripe billing with subscription gating across tiers.',
      'Hardened the Express server with Helmet, auth rate limiting and request ids.',
    ],
    stack: 'TypeScript, React, Express, PostgreSQL, Redis, Stripe',
    url: 'https://minishift.campsitestudios.net',
    caseStudy: '/minishift',
    video: { file: 'minishift-demo', length: '1 min', note: 'Shown with a fictional cafe and its sample week of staff.' },
    detail: {
      purpose: 'Rostering for Australian shift teams. It began as a five-person university project; after the course ended I took it on alone and have kept building it.',
      tools: ['TypeScript', 'React', 'Express', 'PostgreSQL', 'Redis', 'JWT', 'Stripe', 'Docker', 'Jest', 'Cypress'],
      talk: [
        'Moving the backend off Supabase onto self-hosted PostgreSQL, Redis and JWT auth.',
        'Stripe billing, with subscription gating across tiers.',
        'Hardening the server: Helmet, auth rate limiting, a documented CSRF position, a structured logger, a central error handler and request ids.',
        'Rebuilding the UI onto design tokens, with an app shell, API keys and a marketing site.',
      ],
    },
    image: 'minishift',
    alt: 'The Minishift website: rostering for shift crews, beside a panel explaining why a shift is still open',
  },
  {
    id: 'duopolis',
    name: 'Duopolis',
    label: 'Built at Duo Tax',
    line: "A client platform where Duo Tax's property clients view their reports and track expenses and events.",
    points: ["Part of moving the company off bought software onto systems built and maintained in-house."],
    stack: 'TypeScript, React',
    url: 'https://duopolis.com.au',
    detail: {
      purpose: "A client platform where Duo Tax's property clients view their reports and track expenses and events. I built it as a software engineer at Duo Tax.",
      tools: ['TypeScript', 'React'],
      talk: [
        'Part of moving the company off bought software onto systems built and maintained in-house.',
        "In the same role I moved the company's Zapier workflows to self-hosted n8n and replaced WPForms with an in-house forms system.",
        'I also built the marketing system that replaced HubSpot and AgencyAnalytics for the marketing team.',
      ],
      noVideo: 'Duopolis is a sign-in portal holding client data, so there is no demo to show. This is its sign-in page.',
    },
    image: 'duopolis',
    alt: 'The Duopolis sign-in page for property clients',
  },
  {
    id: 'campsite',
    name: 'Campsite Studios',
    line: 'Where I build and ship small web apps for Australian small businesses, Minishift among them.',
    points: [
      'Wrote the standards, CI/CD workflow templates and delivery process every project starts from.',
      "Built and tested an earlier version of the studio's site in Next.js.",
    ],
    stack: 'Next.js, TypeScript, Jest, Playwright, GitHub Actions',
    url: 'https://campsitestudios.net',
    video: { file: 'campsite-demo', length: '1 min', note: "A tour of the studio's live site." },
    detail: {
      purpose: 'Where I build and ship small web apps for Australian small businesses. Minishift and Seeker are its finished work.',
      tools: ['Next.js', 'TypeScript', 'Jest', 'Playwright', 'GitHub Actions'],
      talk: [
        'A company template that codifies architecture patterns, coding standards, CI/CD workflow templates and lint settings as one source of truth for new projects.',
        'A six-stage delivery template set, from ideation and planning through pre-launch to client handoff.',
        "An earlier Next.js version of the studio's site, across six routes, with eight Jest test suites.",
        'Guidance written for the AI coding assistants that work on each project.',
      ],
    },
    image: 'campsite',
    alt: 'The Campsite Studios homepage, with a plan of its two projects, Minishift and Seeker',
  },
  {
    id: 'super-compare',
    name: 'Super Compare',
    label: 'Personal project, forked from a UNSW team project',
    line: 'Compares Australian super funds for a person, from fees, returns and risk. I forked it from a UNSW team project and kept building it alone. Educational, not financial advice.',
    points: [
      'Added the retirement projection, with compound growth adjusted for inflation, and an interactive breakdown of the 15% contributions tax.',
      'Narrowed it to five major funds, with their data checked against a schema.',
      'Added screen reader and keyboard support to WCAG 2.1 AA, and its 26 test files.',
    ],
    stack: 'React, TypeScript, Vite, Tailwind CSS, Radix UI',
    caseStudy: '/super-compare',
    video: { file: 'super-compare-demo', length: '1 min', note: 'Run locally with a made-up profile. The app itself is branded RetireMate.' },
    detail: {
      purpose: 'Compares Australian super funds for one person, from fees, returns and risk. A personal project: I forked it from a UNSW team project in April 2026 and kept building it alone. The questionnaire and the suitability score came from the team version. Educational, not financial advice.',
      tools: ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'Radix UI'],
      talk: [
        'Retirement projections with compound growth adjusted for inflation, and an interactive breakdown of the 15% contributions tax.',
        'Five major funds, with their data checked against a schema.',
        'Screen reader and keyboard support, to WCAG 2.1 AA.',
        'Its 26 test files. The team version had none.',
      ],
    },
    image: 'super-compare',
    alt: 'The Super Compare results page, branded RetireMate inside the app: super funds ranked by suitability for a demo profile',
  },
];
