import type { ClusterInfo, SkillEdge, SkillGraphNode } from './types';

/** Source-free graph structure for the 3D scene so proof copy and source labels stay out of client JS. */
export const graphClusters: ClusterInfo[] = [
  { id: 'integrations', label: 'Integrations' },
  { id: 'automation', label: 'Automation' },
  { id: 'frontend', label: 'Front end' },
  { id: 'backend', label: 'Back end and data' },
  { id: 'cloud', label: 'Cloud and delivery' },
  { id: 'ml', label: 'Data and ML' },
  { id: 'testing', label: 'Testing' },
];

export const graphSkills: SkillGraphNode[] = [
  { id: 'youtube', label: 'YouTube', cluster: 'integrations' },
  { id: 'meta', label: 'Meta', cluster: 'integrations' },
  { id: 'tiktok', label: 'TikTok', cluster: 'integrations' },
  { id: 'crm', label: 'CRM', cluster: 'integrations' },
  { id: 'ibkr', label: 'Interactive Brokers API', cluster: 'integrations' },

  { id: 'n8n', label: 'n8n', cluster: 'automation' },
  { id: 'forms', label: 'Bespoke forms', cluster: 'automation' },
  { id: 'scraping', label: 'Playwright scraping', cluster: 'automation' },
  { id: 'ocr', label: 'OCR', cluster: 'automation' },

  { id: 'react', label: 'React', cluster: 'frontend' },
  { id: 'typescript', label: 'TypeScript', cluster: 'frontend' },
  { id: 'nextjs', label: 'Next.js', cluster: 'frontend' },
  { id: 'tailwind', label: 'Tailwind CSS', cluster: 'frontend' },
  { id: 'a11y', label: 'Accessibility', cluster: 'frontend' },

  { id: 'express', label: 'Node and Express', cluster: 'backend' },
  { id: 'postgres', label: 'PostgreSQL', cluster: 'backend' },
  { id: 'mongodb', label: 'MongoDB', cluster: 'backend' },
  { id: 'redis', label: 'Redis', cluster: 'backend' },
  { id: 'stripe', label: 'Stripe', cluster: 'backend' },
  { id: 'prisma', label: 'Prisma', cluster: 'backend' },

  { id: 'aws', label: 'AWS (EC2, Lambda, S3)', cluster: 'cloud' },
  { id: 'railway', label: 'Railway', cluster: 'cloud' },
  { id: 'cloudflare', label: 'Cloudflare', cluster: 'cloud' },
  { id: 'azure', label: 'Azure AD', cluster: 'cloud' },
  { id: 'actions', label: 'GitHub Actions', cluster: 'cloud' },

  { id: 'sklearn', label: 'scikit-learn', cluster: 'ml' },
  { id: 'keras', label: 'TensorFlow and Keras', cluster: 'ml' },
  { id: 'pandas', label: 'Pandas and NumPy', cluster: 'ml' },
  { id: 'python', label: 'Python', cluster: 'ml' },

  { id: 'jest', label: 'Jest', cluster: 'testing' },
  { id: 'vitest', label: 'Vitest', cluster: 'testing' },
  { id: 'playwright', label: 'Playwright', cluster: 'testing' },
  { id: 'coverage', label: 'Test coverage', cluster: 'testing' },
];

const link = (from: string, to: string): SkillEdge => ({ from, to });

export const graphSkillEdges: SkillEdge[] = [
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
  link('typescript', 'express'),
  link('express', 'postgres'),
  link('postgres', 'stripe'),
  link('typescript', 'react'),
  link('react', 'tailwind'),
  link('tailwind', 'a11y'),
  link('react', 'a11y'),
  link('nextjs', 'prisma'),
  link('prisma', 'postgres'),
  link('nextjs', 'playwright'),
  link('typescript', 'nextjs'),
  link('actions', 'jest'),
  link('nextjs', 'jest'),
  link('actions', 'playwright'),
  link('python', 'pandas'),
  link('pandas', 'sklearn'),
  link('sklearn', 'keras'),
  link('ibkr', 'python'),
  link('ibkr', 'pandas'),
  link('scraping', 'playwright'),
  link('vitest', 'typescript'),
  link('coverage', 'typescript'),
  link('coverage', 'react'),
];
