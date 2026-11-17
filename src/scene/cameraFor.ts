import { clusters, skills } from '../data/skills';
import { frameBox, heroFraming, type Box, type CameraPose, type Framing } from './camera';
import { graphNodes, heroBounds, mapBounds, mapLabelBounds } from './graph';
import type { SceneState } from './store';

/** The full map sits right of the captions on a wide screen, and fills a tall one. */
export function mapFraming(aspect: number): Framing {
  return aspect >= 1
    ? { widthShare: 0.58, xAt: 0.67, yAt: 0.5, margin: 2.2 }
    : { widthShare: 0.98, xAt: 0.5, yAt: 0.58, margin: 2.4 };
}

/** In play mode the map fills the screen; the controls sit along the top and bottom edges. */
function playFraming(aspect: number): Framing {
  return aspect >= 1
    ? { widthShare: 0.78, xAt: 0.5, yAt: 0.53, margin: 2.2 }
    : { widthShare: 1, xAt: 0.5, yAt: 0.52, margin: 2.4 };
}

/** World units above a box's top node that the cluster name needs. */
const LABEL_HEADROOM = 2.2;

function clusterFraming(aspect: number): Framing {
  return aspect >= 1
    ? { widthShare: 0.42, xAt: 0.7, yAt: 0.5, margin: 2.2 }
    : { widthShare: 0.72, xAt: 0.5, yAt: 0.62, margin: 2 };
}

const clusterBoxes: Box[] = clusters.map((cluster) => {
  const ids = new Set(skills.filter((s) => s.cluster === cluster.id).map((s) => s.id));
  const points = graphNodes.filter((n) => ids.has(n.id)).map((n) => n.position);
  return {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)),
    // Headroom for the cluster name, which sits above its top node.
    maxY: Math.max(...points.map((p) => p.y)) + LABEL_HEADROOM,
  };
});

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function mix(a: CameraPose, b: CameraPose, t: number): CameraPose {
  const lerp = (x: number, y: number): number => x + (y - x) * t;
  return {
    position: { x: lerp(a.position.x, b.position.x), y: lerp(a.position.y, b.position.y), z: lerp(a.position.z, b.position.z) },
    target: { x: lerp(a.target.x, b.target.x), y: lerp(a.target.y, b.target.y), z: lerp(a.target.z, b.target.z) },
  };
}

/** Where the camera should be for a scene state, at a given viewport aspect ratio. */
export function cameraFor(state: SceneState, aspect: number): CameraPose {
  const hero = frameBox(heroBounds, aspect, heroFraming(aspect));
  const map = frameBox(mapLabelBounds, aspect, mapFraming(aspect));
  if (state.mode === 'play') return frameBox(mapLabelBounds, aspect, playFraming(aspect));
  switch (state.stage) {
    case 'hero':
      return hero;
    case 'pullback':
      return state.stageProgress >= 1 ? map : mix(hero, map, easeInOut(state.stageProgress));
    case 'clusters':
      return frameBox(clusterBoxes[state.clusterIndex] ?? mapBounds, aspect, clusterFraming(aspect));
    case 'map':
      return map;
  }
}
