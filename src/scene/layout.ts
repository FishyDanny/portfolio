import type { ClusterId, ClusterInfo, HeroNode, SkillGraphNode } from '../data/types';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * The hero corner sits at the bottom of the map and reads left to right:
 * sources, then n8n, then the outputs. Skill-backed hero nodes live here in the
 * map too, so the hero and the full map are one set of points.
 */
const HERO_CORNER: Record<string, Vec3> = {
  youtube: { x: -6.3, y: -6.0, z: 0 },
  meta: { x: -7.0, y: -8.4, z: 0 },
  tiktok: { x: -6.3, y: -10.7, z: 0 },
  n8n: { x: -1.6, y: -8.4, z: 0 },
  crm: { x: 2.7, y: -6.3, z: 0 },
  store: { x: 2.3, y: -10.5, z: 0 },
  portal: { x: 6.3, y: -11.9, z: 0 },
  dashboard: { x: 7.0, y: -7.9, z: 0 },
};

/** The rest of the integrations and automation skills, placed around the pipeline without crossing it. */
const CORNER_EXTRAS: Record<string, Vec3> = {
  ibkr: { x: -4.3, y: -4.2, z: -0.4 },
  forms: { x: -1.0, y: -5.0, z: 0.3 },
  scraping: { x: -3.5, y: -12.4, z: -0.3 },
  ocr: { x: 0.0, y: -12.8, z: 0.4 },
};

/** The other clusters sit on the upper arc, left to right. */
const ARC_ORDER: ClusterId[] = ['testing', 'ml', 'frontend', 'backend', 'cloud'];
const ARC_RADIUS = 10;
const ARC_START_DEGREES = 160;
const ARC_STEP_DEGREES = 35;
const SKILL_RING_RADIUS = 2.4;

/** Small deterministic hash of a string to the range [0, 1). */
function seeded(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function arcCentre(cluster: ClusterId): Vec3 {
  const index = ARC_ORDER.indexOf(cluster);
  const radians = ((ARC_START_DEGREES - index * ARC_STEP_DEGREES) * Math.PI) / 180;
  return { x: Math.cos(radians) * ARC_RADIUS, y: Math.sin(radians) * ARC_RADIUS, z: 0 };
}

export function layoutMap(clusters: readonly ClusterInfo[], skills: readonly SkillGraphNode[]): Map<string, Vec3> {
  const positions = new Map<string, Vec3>();
  for (const cluster of clusters) {
    const members = skills.filter((s) => s.cluster === cluster.id);
    if (ARC_ORDER.includes(cluster.id)) {
      const centre = arcCentre(cluster.id);
      members.forEach((skill, i) => {
        const angle = (i / members.length) * Math.PI * 2 + Math.PI / 2;
        positions.set(skill.id, {
          x: centre.x + Math.cos(angle) * SKILL_RING_RADIUS,
          y: centre.y + Math.sin(angle) * SKILL_RING_RADIUS,
          z: (seeded(skill.id) - 0.5) * 1.2,
        });
      });
    } else {
      for (const skill of members) {
        const pinned = HERO_CORNER[skill.id] ?? CORNER_EXTRAS[skill.id];
        if (!pinned) throw new Error(`No corner position for skill "${skill.id}"`);
        positions.set(skill.id, { ...pinned });
      }
    }
  }
  return positions;
}

export function layoutHero(nodes: HeroNode[], map: Map<string, Vec3>): Map<string, Vec3> {
  const positions = new Map<string, Vec3>();
  for (const node of nodes) {
    const fromSkill = node.skillId ? map.get(node.skillId) : undefined;
    const point = fromSkill ?? HERO_CORNER[node.id];
    if (!point) throw new Error(`No hero position for node "${node.id}"`);
    positions.set(node.id, { ...point });
  }
  return positions;
}

/** Where each cluster's label sits: the mean of its skills' positions. */
export function clusterCentres(
  clusters: readonly ClusterInfo[],
  skills: readonly SkillGraphNode[],
  map: Map<string, Vec3>,
): Map<ClusterId, Vec3> {
  const centres = new Map<ClusterId, Vec3>();
  for (const cluster of clusters) {
    const points = skills.filter((s) => s.cluster === cluster.id).map((s) => map.get(s.id)!);
    const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y, z: acc.z + p.z }), { x: 0, y: 0, z: 0 });
    centres.set(cluster.id, { x: sum.x / points.length, y: sum.y / points.length, z: sum.z / points.length });
  }
  return centres;
}
