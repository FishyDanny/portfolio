import { describe, expect, it } from 'vitest';
import { heroNodes } from '../../src/data/hero';
import { clusters, skills } from '../../src/data/skills';
import { clusterCentres, layoutHero, layoutMap, type Vec3 } from '../../src/scene/layout';

function distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

describe('layoutMap', () => {
  const map = layoutMap(clusters, skills);

  it('places every skill', () => {
    for (const skill of skills) expect(map.has(skill.id), skill.id).toBe(true);
  });

  it('is deterministic', () => {
    const again = layoutMap(clusters, skills);
    for (const skill of skills) expect(again.get(skill.id)).toEqual(map.get(skill.id));
  });

  it('keeps every pair of nodes, hero-only nodes included, at least 0.9 apart', () => {
    const all = [...layoutHero(heroNodes, map).entries(), ...map.entries()];
    const unique = new Map(all);
    const points = [...unique.entries()];
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const [idA, a] = points[i]!;
        const [idB, b] = points[j]!;
        expect(distance(a, b), `${idA} to ${idB}`).toBeGreaterThanOrEqual(0.9);
      }
    }
  });
});

describe('layoutHero', () => {
  const map = layoutMap(clusters, skills);
  const hero = layoutHero(heroNodes, map);

  it('puts skill-backed hero nodes exactly on their skill', () => {
    for (const node of heroNodes.filter((n) => n.skillId)) {
      expect(hero.get(node.id), node.id).toEqual(map.get(node.skillId!));
    }
  });

  it('keeps hero-only nodes in the hero corner, clear of the other clusters', () => {
    const centres = clusterCentres(clusters, skills, map);
    const others = clusters.filter((c) => c.id !== 'integrations' && c.id !== 'automation');
    for (const node of heroNodes.filter((n) => !n.skillId)) {
      const point = hero.get(node.id)!;
      for (const cluster of others) {
        expect(distance(point, centres.get(cluster.id)!), `${node.id} vs ${cluster.id}`).toBeGreaterThan(5);
      }
    }
  });

  it('reads left to right: sources, then the workflow, then the outputs', () => {
    const x = (id: string): number => hero.get(id)!.x;
    for (const source of ['youtube', 'meta', 'tiktok']) expect(x(source)).toBeLessThan(x('n8n'));
    for (const output of ['store', 'crm', 'portal', 'dashboard']) expect(x(output)).toBeGreaterThan(x('n8n'));
  });
});
