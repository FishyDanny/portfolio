import type { Vec3 } from './layout';

export interface FishState {
  x: number;
  y: number;
  heading: number;
}

/** Turns the fish toward the target at a limited rate, then swims along its heading. */
export function steer(fish: FishState, target: { x: number; y: number }, dt: number, maxSpeed: number, turnRate: number): FishState {
  const dx = target.x - fish.x;
  const dy = target.y - fish.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 0.05) return fish;
  const desired = Math.atan2(dy, dx);
  const diff = Math.atan2(Math.sin(desired - fish.heading), Math.cos(desired - fish.heading));
  const maxTurn = turnRate * dt;
  const heading = fish.heading + Math.max(-maxTurn, Math.min(maxTurn, diff));
  // Slow down near the target so the fish settles instead of circling it.
  const step = Math.min(maxSpeed * dt, distance, Math.max(distance * 2.5, 0.5) * dt);
  return { x: fish.x + Math.cos(heading) * step, y: fish.y + Math.sin(heading) * step, heading };
}

/**
 * The skill node the fish is touching, or null. The node it touched last is not
 * reported again; the caller clears `lastId` once the fish swims away from it.
 */
export function touchedSkill(fish: FishState, nodes: Map<string, Vec3>, radius: number, lastId: string | null): string | null {
  let nearest: string | null = null;
  let nearestDistance = radius;
  for (const [id, p] of nodes) {
    const d = Math.hypot(p.x - fish.x, p.y - fish.y);
    if (d <= nearestDistance) {
      nearest = id;
      nearestDistance = d;
    }
  }
  return nearest === lastId ? null : nearest;
}
