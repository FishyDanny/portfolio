import type { Cluster, SkillEdge, SkillNode, SourceInfo, SourceLabel } from './types';

export const TAX_PRACTICE = 'an Australian tax practice';
export const THE_PRACTICE = 'the practice';

export const clusters: Cluster[] = [
  { id: 'integrations', label: 'Integrations', blurb: `Platform integrations at ${TAX_PRACTICE}, and a trading system on live market data.` },
  { id: 'automation', label: 'Automation', blurb: 'Workflows moved off Zapier, a forms system built in-house, and nightly scraping.' },
  { id: 'frontend', label: 'Front end', blurb: 'Interfaces in React and Next.js, with WCAG 2.1 AA met on Super Compare.' },
  { id: 'backend', label: 'Back end and data', blurb: 'APIs, databases and billing, including a move off Supabase to self-hosted PostgreSQL.' },
  { id: 'cloud', label: 'Cloud and delivery', blurb: 'Deployments to AWS and Railway, Cloudflare and Azure AD set up, and CI templates.' },
  { id: 'ml', label: 'Data and ML', blurb: 'A road-safety risk model in Python, from data preparation to model comparison.' },
  { id: 'testing', label: 'Testing', blurb: 'Unit, end-to-end and coverage-driven testing across solo and team projects.' },
];

/**
 * Each source as the switchboard names it, with its dates from USER.md (the
 * full resume, 17 November 2026). RecipeBrowser and Campsite Studios have no
 * dates in the record, so none is shown.
 */
export const sources: Record<SourceLabel, SourceInfo> = {
  'Duo Tax, 2026': { label: 'Tax practice, 2026', when: 'June to August 2026, paid role' },
  Minishift: { label: 'Minishift', when: 'Since January 2026' },
  'Super Compare': { label: 'Super Compare', when: 'October 2025 to May 2026' },
  RecipeBrowser: { label: 'RecipeBrowser' },
  'Temp Gateway': { label: 'Temp Gateway', when: 'April 2026' },
  'Job-Forge': { label: 'Job-Forge', when: 'April to May 2026' },
  Seeker: { label: 'Seeker', when: 'Since July 2026' },
  'Campsite Studios': { label: 'Campsite Studios' },
  'Trading system': { label: 'Trading system', when: 'February to May 2025' },
  'UNSW COMP3900 capstone': { label: 'UNSW capstone', when: 'September to December 2025' },
  'UNSW ACTL3143': { label: 'UNSW machine learning', when: 'May to August 2025' },
};

export const skills: SkillNode[] = [
  { id: 'youtube', label: 'YouTube', cluster: 'integrations', source: 'Duo Tax, 2026', proof: `Integrated the Meta, TikTok and YouTube platforms into applications at ${TAX_PRACTICE}.` },
  { id: 'meta', label: 'Meta', cluster: 'integrations', source: 'Duo Tax, 2026', proof: `Integrated the Meta, TikTok and YouTube platforms into applications at ${TAX_PRACTICE}.` },
  { id: 'tiktok', label: 'TikTok', cluster: 'integrations', source: 'Duo Tax, 2026', proof: `Integrated the Meta, TikTok and YouTube platforms into applications at ${TAX_PRACTICE}.` },
  { id: 'crm', label: 'CRM', cluster: 'integrations', source: 'Duo Tax, 2026', proof: `Worked on replacing what ${TAX_PRACTICE} bought from AgencyAnalytics and HubSpot with a bespoke system.` },
  { id: 'ibkr', label: 'Interactive Brokers API', cluster: 'integrations', source: 'Trading system', proof: 'Built a Python trading system on real-time market data, validated in paper trading.' },

  { id: 'n8n', label: 'n8n', cluster: 'automation', source: 'Duo Tax, 2026', proof: `Moved Zapier workflows at ${TAX_PRACTICE} to self-hosted n8n.` },
  { id: 'forms', label: 'Bespoke forms', cluster: 'automation', source: 'Duo Tax, 2026', proof: `Replaced WPForms with an in-house forms system at ${TAX_PRACTICE}.` },
  { id: 'scraping', label: 'Playwright scraping', cluster: 'automation', source: 'Seeker', proof: 'Seeker scrapes job boards nightly with Playwright and scores every role against verified experience.' },
  { id: 'ocr', label: 'OCR', cluster: 'automation', source: 'Duo Tax, 2026', proof: `Worked with OCR at ${TAX_PRACTICE}.` },

  { id: 'react', label: 'React', cluster: 'frontend', source: 'Super Compare', proof: 'Forked Super Compare, a superannuation comparison tool, from a UNSW team project and added its retirement projection and tax breakdown in React and TypeScript.' },
  { id: 'typescript', label: 'TypeScript', cluster: 'frontend', source: 'Minishift', proof: 'Took a university group project on alone and kept building it into Minishift, a rostering SaaS in TypeScript, React and Express.' },
  { id: 'nextjs', label: 'Next.js', cluster: 'frontend', source: 'RecipeBrowser', proof: 'Built RecipeBrowser on the Next.js App Router, with session auth and recipe remixing.' },
  { id: 'tailwind', label: 'Tailwind CSS', cluster: 'frontend', source: 'Super Compare', proof: 'Built the screens I added to Super Compare in Tailwind CSS and Radix UI.' },
  { id: 'a11y', label: 'Accessibility', cluster: 'frontend', source: 'Super Compare', proof: 'Added screen-reader and keyboard support to Super Compare, to WCAG 2.1 AA.' },

  { id: 'express', label: 'Node and Express', cluster: 'backend', source: 'Minishift', proof: "Hardened Minishift's Express server with Helmet, auth rate limiting and request ids." },
  { id: 'postgres', label: 'PostgreSQL', cluster: 'backend', source: 'Minishift', proof: 'Moved Minishift off Supabase onto self-hosted PostgreSQL, Redis and JWT auth.' },
  { id: 'mongodb', label: 'MongoDB', cluster: 'backend', source: 'Duo Tax, 2026', proof: `Worked with MongoDB and Redis on systems at ${TAX_PRACTICE}.` },
  { id: 'redis', label: 'Redis', cluster: 'backend', source: 'Duo Tax, 2026', proof: `Worked with MongoDB and Redis on systems at ${TAX_PRACTICE}.` },
  { id: 'stripe', label: 'Stripe', cluster: 'backend', source: 'Minishift', proof: "Added Stripe billing with subscription gating across Minishift's tiers." },
  { id: 'prisma', label: 'Prisma', cluster: 'backend', source: 'RecipeBrowser', proof: 'Used Prisma over PostgreSQL in RecipeBrowser and Temp Gateway.' },

  { id: 'aws', label: 'AWS (EC2, Lambda, S3)', cluster: 'cloud', source: 'Duo Tax, 2026', proof: `Deployed work at ${TAX_PRACTICE} to AWS.` },
  { id: 'railway', label: 'Railway', cluster: 'cloud', source: 'Duo Tax, 2026', proof: `Deployed work at ${TAX_PRACTICE} to Railway.` },
  { id: 'cloudflare', label: 'Cloudflare', cluster: 'cloud', source: 'Duo Tax, 2026', proof: `Set up Cloudflare at ${TAX_PRACTICE}.` },
  { id: 'azure', label: 'Azure AD', cluster: 'cloud', source: 'Duo Tax, 2026', proof: `Set up Azure AD for a project at ${TAX_PRACTICE}.` },
  { id: 'actions', label: 'GitHub Actions', cluster: 'cloud', source: 'Campsite Studios', proof: 'Wrote the CI/CD workflow templates every Campsite Studios project starts from.' },

  { id: 'sklearn', label: 'scikit-learn', cluster: 'ml', source: 'UNSW ACTL3143', proof: 'A Random Forest reached 0.8062 AUC-ROC on 57,430 road-fatality records.' },
  { id: 'keras', label: 'TensorFlow and Keras', cluster: 'ml', source: 'UNSW ACTL3143', proof: 'Compared feedforward and residual neural networks against a Random Forest benchmark.' },
  { id: 'pandas', label: 'Pandas and NumPy', cluster: 'ml', source: 'UNSW ACTL3143', proof: 'Prepared the road-fatality data in Pandas and NumPy for the risk model.' },
  { id: 'python', label: 'Python', cluster: 'ml', source: 'UNSW ACTL3143', proof: 'Built the road-safety risk model end to end in Python.' },

  { id: 'jest', label: 'Jest', cluster: 'testing', source: 'Campsite Studios', proof: 'Wrote eight Jest test suites over the Campsite Studios site.' },
  { id: 'vitest', label: 'Vitest', cluster: 'testing', source: 'Job-Forge', proof: 'Covered Job-Forge, a local-first job-search app, with 32 Vitest test files.' },
  { id: 'playwright', label: 'Playwright', cluster: 'testing', source: 'RecipeBrowser', proof: 'Wrote end-to-end tests with Playwright for RecipeBrowser.' },
  { id: 'coverage', label: 'Test coverage', cluster: 'testing', source: 'UNSW COMP3900 capstone', proof: 'Reached 100% test coverage on a roster system built with a five-person COMP3900 team.' },
];

function link(from: string, to: string): SkillEdge {
  return { from, to };
}

export const skillEdges: SkillEdge[] = [
  // Duo Tax
  link('youtube', 'n8n'),
  link('meta', 'n8n'),
  link('tiktok', 'n8n'),
  link('n8n', 'crm'),
  link('n8n', 'forms'),
  link('crm', 'mongodb'),
  link('mongodb', 'redis'),
  link('ocr', 'python'),
  link('aws', 'railway'),
  link('railway', 'cloudflare'),
  link('cloudflare', 'azure'),
  link('mongodb', 'aws'),
  // Minishift
  link('typescript', 'express'),
  link('express', 'postgres'),
  link('postgres', 'stripe'),
  link('typescript', 'react'),
  // Super Compare
  link('react', 'tailwind'),
  link('tailwind', 'a11y'),
  link('react', 'a11y'),
  // RecipeBrowser
  link('nextjs', 'prisma'),
  link('prisma', 'postgres'),
  link('nextjs', 'playwright'),
  link('typescript', 'nextjs'),
  // Campsite Studios
  link('actions', 'jest'),
  link('nextjs', 'jest'),
  link('actions', 'playwright'),
  // Road-safety model
  link('python', 'pandas'),
  link('pandas', 'sklearn'),
  link('sklearn', 'keras'),
  // Trading system
  link('ibkr', 'python'),
  link('ibkr', 'pandas'),
  // Seeker
  link('scraping', 'playwright'),
  // Job-Forge
  link('vitest', 'typescript'),
  // Capstone
  link('coverage', 'typescript'),
  link('coverage', 'react'),
];
