/**
 * Projects shown in the work section. The copy follows the same rule as the
 * skills: only what the source supports.
 */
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
  /** A public demo to watch, for a project with no address of its own to visit. */
  demo?: string;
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
    demo: 'https://campsitestudios.net/projects#seeker',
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
    image: 'duopolis',
    alt: 'The Duopolis sign-in page for property clients',
  },
  {
    id: 'campsite',
    name: 'Campsite Studios',
    line: 'Where I build and ship small web apps for Australian small businesses, Minishift among them.',
    points: [
      'Wrote the standards, CI/CD workflow templates and delivery process every project starts from.',
      "Built and tested the studio's own Next.js site.",
    ],
    stack: 'Next.js, TypeScript, Cloudflare, Playwright',
    url: 'https://campsitestudios.net',
    image: 'campsite',
    alt: 'The Campsite Studios homepage, with a plan of its two projects, Minishift and Seeker',
  },
  {
    id: 'super-compare',
    name: 'Super Compare',
    label: "UNSW team project for Super Consumers Australia's industry challenge",
    line: 'Compares Australian super funds for a person, from fees, returns and risk. I built the working app. Educational, not financial advice.',
    points: [
      "Scores each fund's suitability against a person's age, risk profile and preferences.",
      'Projects the balance at retirement with compound growth, inflation and a breakdown of the 15% contributions tax.',
      'Meets WCAG 2.1 AA with screen reader and keyboard support, and needs no account: answers stay in the browser session.',
    ],
    stack: 'React, TypeScript, Vite, Tailwind CSS, Radix UI',
    image: 'super-compare',
    alt: 'The Super Compare results page, branded RetireMate inside the app: super funds ranked by suitability for a demo profile',
  },
];
