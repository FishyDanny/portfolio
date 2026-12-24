import { EDGE_SECONDS, REST_SECONDS, firingAt, type FiringFrame } from './firing';
import { heroEdges } from '../data/hero';

const initialFiring: FiringFrame = { edgeIndex: 0, t: 0, cycle: 0 };

/**
 * Mutable per-frame values shared by the scene's components. They change every
 * frame, so they live outside React state.
 */
export const sceneClock = {
  /** Seconds of scene time; only advances while the page is visible and unpaused. */
  t: 0,
  /** Where the camera is looking, used to keep the ambient fish in view. */
  focusX: 0,
  focusY: -8.5,
  viewWidth: 30,
  viewHeight: 19,
  firing: initialFiring,
};

export function advanceClock(delta: number): void {
  sceneClock.t += delta;
  sceneClock.firing = firingAt(heroEdges.length, sceneClock.t, EDGE_SECONDS, REST_SECONDS);
}
