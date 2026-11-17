import { heroEdges, heroNodes } from '../data/hero';
import { clusters, skillEdges, skills } from '../data/skills';
import type { ClusterId } from '../data/types';
import { clusterCentres, layoutHero, layoutMap, type Vec3 } from './layout';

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

const map = layoutMap(clusters, skills);
const hero = layoutHero(heroNodes, map);
const heroIds = new Set(heroNodes.map((n) => n.id));

export const graphNodes: GraphNode[] = [
  ...skills.map((s) => ({ id: s.id, label: s.label, position: map.get(s.id)!, cluster: s.cluster, inHero: heroIds.has(s.id) })),
  ...heroNodes
    .filter((n) => !n.skillId)
    .map((n) => ({ id: n.id, label: n.label, position: hero.get(n.id)!, cluster: null, inHero: true })),
];

const sameEdge = (a: { from: string; to: string }, b: { from: string; to: string }): boolean =>
  (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);

export const graphEdges: GraphEdge[] = [
  ...heroEdges.map((e, heroIndex) => ({ ...e, heroIndex })),
  ...skillEdges.filter((e) => !heroEdges.some((h) => sameEdge(h, e))).map((e) => ({ ...e, heroIndex: -1 })),
];

export const nodeById = new Map(graphNodes.map((n) => [n.id, n]));
export const centres = clusterCentres(clusters, skills, map);

function bounds(points: Vec3[]): { minX: number; maxX: number; minY: number; maxY: number } {
  return {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)),
    maxY: Math.max(...points.map((p) => p.y)),
  };
}

export const heroBounds = bounds(graphNodes.filter((n) => n.inHero).map((n) => n.position));
export const mapBounds = bounds(graphNodes.map((n) => n.position));

export interface ClusterLabelPlacement {
  id: ClusterId;
  x: number;
  y: number;
  /** Which way the text runs from its anchor, so names grow away from the map. */
  align: 'left' | 'centre' | 'right';
}

/** The two corner clusters share the hero pipeline, so their names sit beside it. */
const CORNER_LABELS: Partial<Record<ClusterId, ClusterLabelPlacement>> = {
  integrations: { id: 'integrations', x: -8.3, y: -9.9, align: 'right' },
  automation: { id: 'automation', x: -1.6, y: -14.3, align: 'centre' },
};
const LABEL_RADIUS = 4.4;

/** Cluster names sit outside their ring of skills, on the side facing away from the map's centre. */
export const clusterLabels: ClusterLabelPlacement[] = clusters.map((cluster) => {
  const corner = CORNER_LABELS[cluster.id];
  if (corner) return corner;
  const centre = centres.get(cluster.id)!;
  const length = Math.hypot(centre.x, centre.y) || 1;
  const dx = centre.x / length;
  const dy = centre.y / length;
  return {
    id: cluster.id,
    x: centre.x + dx * LABEL_RADIUS,
    y: centre.y + dy * LABEL_RADIUS,
    align: dx > 0.3 ? 'left' : dx < -0.3 ? 'right' : 'centre',
  };
});

/** Everything the full map shows, labels included, for framing the camera. */
export const mapLabelBounds = {
  minX: Math.min(mapBounds.minX, ...clusterLabels.map((l) => l.x)),
  maxX: Math.max(mapBounds.maxX, ...clusterLabels.map((l) => l.x)),
  minY: Math.min(mapBounds.minY, ...clusterLabels.map((l) => l.y)),
  maxY: Math.max(mapBounds.maxY, ...clusterLabels.map((l) => l.y)),
};
