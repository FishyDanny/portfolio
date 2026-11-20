import { FOV_DEGREES, frameBox, type CameraPose, type Framing } from './camera';
import { mapBounds, mapLabelBounds } from './graph';
import type { SceneState } from './store';

const HALF_FOV_TAN = Math.tan(((FOV_DEGREES / 2) * Math.PI) / 180);
/** World units of breathing room around the map when it is the backdrop. */
const BACKDROP_MARGIN = 1;

/** In play mode the map fills the screen; the controls sit along the top and bottom edges. */
function playFraming(aspect: number): Framing {
  return aspect >= 1
    ? { widthShare: 0.78, xAt: 0.5, yAt: 0.53, margin: 2.2 }
    : { widthShare: 1, xAt: 0.5, yAt: 0.52, margin: 2.4 };
}

/**
 * Behind the hero the whole map is a backdrop. A wide screen shows all of it,
 * pulled back so the nodes stay small; a tall phone screen is covered by its
 * middle, so it never looks empty.
 */
export function backdropPose(aspect: number): CameraPose {
  const box = mapBounds;
  const width = box.maxX - box.minX + BACKDROP_MARGIN * 2;
  const height = box.maxY - box.minY + BACKDROP_MARGIN * 2;
  const distanceForWidth = width / (2 * HALF_FOV_TAN * aspect);
  const distanceForHeight = height / (2 * HALF_FOV_TAN);
  const distance = aspect >= 1 ? Math.max(distanceForWidth, distanceForHeight) * 1.05 : Math.min(distanceForWidth, distanceForHeight);
  const x = (box.minX + box.maxX) / 2;
  const y = (box.minY + box.maxY) / 2;
  return { position: { x, y, z: distance }, target: { x, y, z: 0 } };
}

/** Where the camera should be for a scene state, at a given viewport aspect ratio. */
export function cameraFor(state: SceneState, aspect: number): CameraPose {
  if (state.mode === 'play') return frameBox(mapLabelBounds, aspect, playFraming(aspect));
  return backdropPose(aspect);
}
