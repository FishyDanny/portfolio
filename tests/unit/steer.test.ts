import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../../src/scene/layout';
import { steer, touchedSkill, type FishState } from '../../src/scene/steer';

describe('steer', () => {
  const start: FishState = { x: 0, y: 0, heading: 0 };

  it('swims toward the target', () => {
    const next = steer(start, { x: 10, y: 0 }, 0.1, 4, 6);
    expect(next.x).toBeGreaterThan(0);
    expect(Math.abs(next.y)).toBeLessThan(1e-9);
  });

  it('never moves faster than the top speed', () => {
    const next = steer(start, { x: 100, y: 0 }, 0.1, 4, 6);
    expect(Math.hypot(next.x - start.x, next.y - start.y)).toBeLessThanOrEqual(4 * 0.1 + 1e-9);
  });

  it('turns no faster than the turn rate', () => {
    const next = steer(start, { x: -10, y: 0.001 }, 0.1, 4, 6);
    expect(Math.abs(next.heading - start.heading)).toBeLessThanOrEqual(6 * 0.1 + 1e-9);
  });

  it('stays put once it has arrived', () => {
    expect(steer({ x: 1, y: 1, heading: 0.5 }, { x: 1, y: 1 }, 0.1, 4, 6)).toEqual({ x: 1, y: 1, heading: 0.5 });
  });
});

describe('touchedSkill', () => {
  const nodes = new Map<string, Vec3>([
    ['n8n', { x: 0, y: 0, z: 0 }],
    ['react', { x: 3, y: 0, z: 0 }],
  ]);

  it('returns the nearest node within the radius', () => {
    expect(touchedSkill({ x: 0.3, y: 0, heading: 0 }, nodes, 0.8, null)).toBe('n8n');
    expect(touchedSkill({ x: 2.6, y: 0.1, heading: 0 }, nodes, 0.8, null)).toBe('react');
  });

  it('returns null away from every node', () => {
    expect(touchedSkill({ x: 1.5, y: 0, heading: 0 }, nodes, 0.8, null)).toBeNull();
  });

  it('does not report the node just touched again while the fish is still on it', () => {
    expect(touchedSkill({ x: 0.2, y: 0, heading: 0 }, nodes, 0.8, 'n8n')).toBeNull();
  });
});
