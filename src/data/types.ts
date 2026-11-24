export type ClusterId = 'integrations' | 'automation' | 'frontend' | 'backend' | 'cloud' | 'ml' | 'testing';

export interface Cluster {
  id: ClusterId;
  label: string;
  /** One sentence, written only from the cluster's own proof lines. */
  blurb: string;
}

export type SourceLabel =
  | 'Duo Tax, 2026'
  | 'Minishift'
  | 'Super Compare'
  | 'RecipeBrowser'
  | 'Temp Gateway'
  | 'Job-Forge'
  | 'Seeker'
  | 'Campsite Studios'
  | 'Trading system'
  | 'UNSW COMP3900 capstone'
  | 'UNSW ACTL3143';

/** How a source of evidence is named on the page, and when the work happened. */
export interface SourceInfo {
  label: string;
  /** The dates as the record gives them; absent where the record has none. */
  when?: string;
}

export interface SkillNode {
  id: string;
  label: string;
  cluster: ClusterId;
  /** One sentence the source supports, at the detail the source gives. */
  proof: string;
  source: SourceLabel;
}

/** Two skills used together in one piece of evidenced work. */
export interface SkillEdge {
  from: string;
  to: string;
}

export interface HeroNode {
  id: string;
  label: string;
  kind: 'source' | 'workflow' | 'store' | 'output';
  skillId?: string;
}

/** Data passes along this wire in the hero pipeline. */
export interface HeroEdge {
  from: string;
  to: string;
}