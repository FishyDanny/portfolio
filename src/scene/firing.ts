export interface FiringFrame {
  /** Which hero edge carries the signal, or -1 during the rest between cycles. */
  edgeIndex: number;
  /** Progress through the current edge (or through the rest), from 0 up to 1. */
  t: number;
  cycle: number;
}

/** Seconds a signal takes to cross one wire. */
export const EDGE_SECONDS = 0.7;
/** Pause after the last wire before the pipeline fires again. */
export const REST_SECONDS = 1.6;

export function firingAt(edgeCount: number, elapsed: number, edgeSeconds: number, restSeconds: number): FiringFrame {
  const active = edgeCount * edgeSeconds;
  const cycleLength = active + restSeconds;
  const safeElapsed = Math.max(0, elapsed);
  const cycle = Math.floor(safeElapsed / cycleLength);
  const within = safeElapsed - cycle * cycleLength;
  if (within < active) {
    const edgeIndex = Math.min(edgeCount - 1, Math.floor(within / edgeSeconds));
    const t = Math.min(0.9999, (within - edgeIndex * edgeSeconds) / edgeSeconds);
    return { edgeIndex, t, cycle };
  }
  return { edgeIndex: -1, t: Math.min(0.9999, (within - active) / restSeconds), cycle };
}

/** Caps a frame's time step so a tab returning from the background never jumps ahead. */
export function clampDelta(dt: number): number {
  return Math.min(Math.max(dt, 0), 1 / 20);
}
