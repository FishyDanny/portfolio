import { FOV_DEGREES, type CameraPose } from './camera';
import { mapBounds } from './graph';

const HALF_FOV_TAN = Math.tan(((FOV_DEGREES / 2) * Math.PI) / 180);
/** World units of breathing room around the map when it is the backdrop. */
const BACKDROP_MARGIN = 1;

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
