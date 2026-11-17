/**
 * Projects shown in the work section. Featured copy follows the same rule as the
 * skills: only what the source supports. The smaller entries say no more than the
 * live product says about itself.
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
    url: 'https://s72-minishift-site.pages.dev',
    image: 'minishift',
    alt: 'The Minishift website, showing a roster that breaks a labour limit being refused',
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
    line: 'Where I build and ship small web apps for Australian small businesses, including the eight below.',
    points: [
      'Wrote the standards, CI/CD workflow templates and delivery process every project starts from.',
      "Built and tested the studio's own Next.js site.",
    ],
    stack: 'Next.js, TypeScript, Cloudflare, Playwright',
    url: 'https://campsitestudios.net',
    image: 'campsite',
    alt: 'The Campsite Studios homepage, with a map of its products',
  },
];

export const moreProjects: Project[] = [
  {
    id: 'vestline',
    name: 'Vestline',
    line: 'Long service leave provisions under AASB 119, with state rules for all eight jurisdictions.',
    url: 'https://vestline.campsitestudios.net',
    image: 'vestline',
    alt: 'Vestline calculating a long service leave provision',
  },
  {
    id: 'tallyproof',
    name: 'Tallyproof',
    line: 'PDF bank statements to CSV in the browser, every row checked against the running balance.',
    url: 'https://tallyproof.pages.dev',
    image: 'tallyproof',
    alt: 'Tallyproof, ready to convert a PDF bank statement',
  },
  {
    id: 'looplens',
    name: 'Loop Lens',
    line: 'Runs a Claude Code loop under hard limits and shows why it stopped or went round again.',
    url: 'https://looplens.campsitestudios.net',
    image: 'looplens',
    alt: 'Loop Lens showing the passes of an agent loop',
  },
  {
    id: 'noticekit',
    name: 'NoticeKit',
    line: 'Australian rental notice dates, with the official source beside every step.',
    url: 'https://noticekit.campsitestudios.net',
    image: 'noticekit',
    alt: 'NoticeKit working out a rental notice date',
  },
  {
    id: 'docketeer',
    name: 'Docketeer',
    line: 'BAS document requests for bookkeepers: one private link per client, dated to lodgement.',
    url: 'https://docketeer.campsitestudios.net',
    image: 'docketeer',
    alt: 'Docketeer listing document requests for a bookkeeping practice',
  },
  {
    id: 'rdlog',
    name: 'Rdlog',
    line: 'R&D experiment records kept as the work happens, not reconstructed afterwards.',
    url: 'https://rdlog.campsitestudios.net',
    image: 'rdlog',
    alt: 'Rdlog with a form for a new experiment record',
  },
  {
    id: 'subbiecheck',
    name: 'SubbieCheck',
    line: 'Collects subcontractor insurance and licence documents and prints a Monday gate sheet.',
    url: 'https://subbiecheck.campsitestudios.net',
    image: 'subbiecheck',
    alt: 'SubbieCheck showing which subcontractors are clear for site',
  },
  {
    id: 'tagregister',
    name: 'TagRegister',
    line: 'An electrical test-and-tag register: record tests on a phone and print QR tag labels.',
    url: 'https://tagregister.campsitestudios.net',
    image: 'tagregister',
    alt: 'TagRegister showing a passed electrical test tag',
  },
];
