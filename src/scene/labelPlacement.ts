/** A label's box on screen, in CSS pixels. */
export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Candidate {
  id: string;
  /** Lower numbers are placed first and win collisions. */
  priority: number;
  rect: Rect;
}

export interface Placement {
  id: string;
  /** Vertical nudge applied to clear a collision, in pixels. */
  dy: number;
  shown: boolean;
}

const GAP = 3;

export function overlaps(a: Rect, b: Rect, gap = GAP): boolean {
  return a.left < b.left + b.width + gap && b.left < a.left + a.width + gap && a.top < b.top + b.height + gap && b.top < a.top + a.height + gap;
}

/**
 * Greedy label placement: in priority order, each label takes its spot if it is
 * clear of every placed label and every obstacle, otherwise tries one nudge up
 * and one down by its own height, and is hidden if all three collide.
 */
export function placeLabels(candidates: Candidate[], obstacles: Rect[]): Placement[] {
  const placed: Rect[] = [];
  const result = new Map<string, Placement>();
  const order = [...candidates].sort((a, b) => a.priority - b.priority);
  for (const candidate of order) {
    const step = candidate.rect.height + GAP;
    let chosen: number | null = null;
    for (const dy of [0, -step, step]) {
      const rect = { ...candidate.rect, top: candidate.rect.top + dy };
      if (!placed.some((p) => overlaps(p, rect)) && !obstacles.some((o) => overlaps(o, rect, 0))) {
        chosen = dy;
        placed.push(rect);
        break;
      }
    }
    result.set(candidate.id, { id: candidate.id, dy: chosen ?? 0, shown: chosen !== null });
  }
  return candidates.map((c) => result.get(c.id)!);
}
