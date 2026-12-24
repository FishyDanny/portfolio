import { heroEdges, heroNodes } from '../data/hero';
import { graphClusters, graphSkillEdges, graphSkills } from '../data/skillGraph';
import type { ClusterId } from '../data/types';
import { layoutHero, layoutMap, type Vec3 } from './layout';

export interface GraphNode {
  id: string;
  label: string;
  position: Vec3;
  /** Null for hero-only nodes (database, client portal, dashboard). */
  cluster: ClusterId | null;
  inHero: boolean;
}

export interface GraphEdge {
  from: string;
  to: string;
  /** Index into heroEdges when this wire is part of the firing pipeline. */
  heroIndex: number;
}

const map = layoutMap(graphClusters, graphSkills);
const hero = layoutHero(heroNodes, map);
const heroIds = new Set(heroNodes.map((n) => n.id));

export const graphNodes: GraphNode[] = [
  ...graphSkills.map((s) => ({ id: s.id, label: s.label, position: map.get(s.id)!, cluster: s.cluster, inHero: heroIds.has(s.id) })),
  ...heroNodes
    .filter((n) => !n.skillId)
    .map((n) => ({ id: n.id, label: n.label, position: hero.get(n.id)!, cluster: null, inHero: true })),
];

const sameEdge = (a: { from: string; to: string }, b: { from: string; to: string }): boolean =>
  (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);

export const graphEdges: GraphEdge[] = [
  ...heroEdges.map((e, heroIndex) => ({ ...e, heroIndex })),
  ...graphSkillEdges.filter((e) => !heroEdges.some((h) => sameEdge(h, e))).map((e) => ({ ...e, heroIndex: -1 })),
];

export const nodeById = new Map(graphNodes.map((n) => [n.id, n]));

function bounds(points: Vec3[]): { minX: number; maxX: number; minY: number; maxY: number } {
  return {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)),
    maxY: Math.max(...points.map((p) => p.y)),
  };
}

export const mapBounds = bounds(graphNodes.map((n) => n.position));
