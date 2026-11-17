import type { HeroEdge, HeroNode } from './types';

/** The hero pipeline, in the order its nodes light up. */
export const heroNodes: HeroNode[] = [
  { id: 'youtube', label: 'YouTube', kind: 'source', skillId: 'youtube' },
  { id: 'meta', label: 'Meta', kind: 'source', skillId: 'meta' },
  { id: 'tiktok', label: 'TikTok', kind: 'source', skillId: 'tiktok' },
  { id: 'n8n', label: 'n8n', kind: 'workflow', skillId: 'n8n' },
  { id: 'store', label: 'Database', kind: 'store' },
  { id: 'crm', label: 'CRM', kind: 'output', skillId: 'crm' },
  { id: 'portal', label: 'Client portal', kind: 'output' },
  { id: 'dashboard', label: 'Dashboard', kind: 'output' },
];

/** Wires in firing order. */
export const heroEdges: HeroEdge[] = [
  { from: 'youtube', to: 'n8n' },
  { from: 'meta', to: 'n8n' },
  { from: 'tiktok', to: 'n8n' },
  { from: 'n8n', to: 'store' },
  { from: 'n8n', to: 'crm' },
  { from: 'store', to: 'portal' },
  { from: 'store', to: 'dashboard' },
  { from: 'crm', to: 'dashboard' },
];
