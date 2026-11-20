import type { Vec3 } from './layout';

export interface FishState {
  x: number;
  y: number;
  heading: number;
}

/** Per second, how much of the remaining distance the fish closes as it arrives. */
const ARRIVAL_RATE = 6;
/** The fish never swims slower than this, in world units a second, until it arrives. */
const MIN_SPEED = 1.5;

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
  // Ease off only in the last stretch, so the fish settles instead of circling but never crawls.
  const step = Math.min(maxSpeed * dt, distance, Math.max(distance * ARRIVAL_RATE, MIN_SPEED) * dt);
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
