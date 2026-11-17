import { describe, expect, it } from 'vitest';
import { overlaps, placeLabels, type Candidate } from '../../src/scene/labelPlacement';

const box = (left: number, top: number, width = 60, height = 20) => ({ left, top, width, height });

describe('placeLabels', () => {
  it('keeps labels that do not touch where they are', () => {
    const result = placeLabels(
      [
        { id: 'a', priority: 1, rect: box(0, 0) },
        { id: 'b', priority: 1, rect: box(200, 0) },
      ],
      [],
    );
    expect(result).toEqual([
      { id: 'a', dy: 0, shown: true },
      { id: 'b', dy: 0, shown: true },
    ]);
  });

  it('nudges the lower-priority label of a colliding pair', () => {
    const [cluster, node] = placeLabels(
      [
        { id: 'cluster', priority: 0, rect: box(0, 100) },
        { id: 'node', priority: 1, rect: box(10, 105) },
      ],
      [],
    );
    expect(cluster).toEqual({ id: 'cluster', dy: 0, shown: true });
    expect(node!.shown).toBe(true);
    expect(node!.dy).not.toBe(0);
  });

  it('hides a label that cannot be nudged clear', () => {
    const crowd: Candidate[] = [
      { id: 'top', priority: 0, rect: box(0, 77) },
      { id: 'middle', priority: 0, rect: box(0, 100) },
      { id: 'bottom', priority: 0, rect: box(0, 123) },
      { id: 'late', priority: 1, rect: box(0, 100) },
    ];
    const late = placeLabels(crowd, []).find((p) => p.id === 'late')!;
    expect(late.shown).toBe(false);
  });

  it('keeps labels off obstacles such as the pause button or a caption', () => {
    const [label] = placeLabels([{ id: 'x', priority: 1, rect: box(0, 0, 60, 20) }], [box(0, -40, 60, 120)]);
    expect(label!.shown).toBe(false);
  });

  it('treats touching-but-separate boxes as clear only past the gap', () => {
    expect(overlaps(box(0, 0), box(62, 0))).toBe(true);
    expect(overlaps(box(0, 0), box(70, 0))).toBe(false);
  });
});
