import { describe, expect, it } from 'vitest';
import { clampDelta, firingAt } from '../../src/scene/firing';

describe('firingAt', () => {
  const edges = 8;
  const edgeSeconds = 0.7;
  const restSeconds = 1.4;

  it('visits every edge in order within one cycle', () => {
    const seen: number[] = [];
    for (let elapsed = 0; elapsed < edges * edgeSeconds; elapsed += edgeSeconds / 4) {
      const frame = firingAt(edges, elapsed, edgeSeconds, restSeconds);
      if (seen[seen.length - 1] !== frame.edgeIndex) seen.push(frame.edgeIndex);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('keeps t between 0 and 1', () => {
    for (let elapsed = 0; elapsed < 30; elapsed += 0.13) {
      const { t } = firingAt(edges, elapsed, edgeSeconds, restSeconds);
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThan(1);
    }
  });

  it('rests after the last edge, then starts the next cycle', () => {
    const restStart = edges * edgeSeconds;
    expect(firingAt(edges, restStart + 0.1, edgeSeconds, restSeconds)).toMatchObject({ edgeIndex: -1, cycle: 0 });
    expect(firingAt(edges, restStart + restSeconds + 0.01, edgeSeconds, restSeconds)).toMatchObject({ edgeIndex: 0, cycle: 1 });
  });

  it('gives a single valid frame for a time far in the future', () => {
    const frame = firingAt(edges, 1_000_000.37, edgeSeconds, restSeconds);
    expect(frame.edgeIndex).toBeGreaterThanOrEqual(-1);
    expect(frame.edgeIndex).toBeLessThan(edges);
    expect(Number.isFinite(frame.cycle)).toBe(true);
  });
});

describe('clampDelta', () => {
  it('caps a long gap at one twentieth of a second', () => {
    expect(clampDelta(5)).toBe(0.05);
    expect(clampDelta(0.016)).toBe(0.016);
    expect(clampDelta(-1)).toBe(0);
  });
});
