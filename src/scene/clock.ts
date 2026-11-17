import { EDGE_SECONDS, REST_SECONDS, firingAt, type FiringFrame } from './firing';
import { heroEdges } from '../data/hero';
import type { ClusterId } from '../data/types';

/**
 * Mutable per-frame values shared by the scene's components. They change every
 * frame, so they live outside React state.
 */
export const sceneClock = {
  /** Seconds of scene time; only advances while the page is visible and unpaused. */
  t: 0,
  /** 0 is the white page, 1 is the violet tank. */
  ground: 0,
  /** Where the camera is looking, used to keep the ambient fish in view. */
  focusX: 0,
  focusY: -8.5,
  viewWidth: 30,
  viewHeight: 19,
  firing: { edgeIndex: 0, t: 0, cycle: 0 } as FiringFrame,
  /** How much of the map beyond the hero pipeline is shown, 0 to 1. */
  reveal: 0,
  /** The cluster the story is showing, highlighted in the scene. */
  activeCluster: null as ClusterId | null,
};

export function advanceClock(delta: number): void {
  sceneClock.t += delta;
  sceneClock.firing = firingAt(heroEdges.length, sceneClock.t, EDGE_SECONDS, REST_SECONDS);
}
