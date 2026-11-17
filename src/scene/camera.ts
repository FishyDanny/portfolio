import type { Vec3 } from './layout';

export const FOV_DEGREES = 35;
const HALF_FOV_TAN = Math.tan(((FOV_DEGREES / 2) * Math.PI) / 180);

export interface Box {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

export interface Framing {
  /** Share of the viewport width the box should fill. */
  widthShare: number;
  /** Where the box's centre sits across the viewport, 0 left to 1 right. */
  xAt: number;
  /** Where the box's centre sits down the viewport, 0 top to 1 bottom. */
  yAt: number;
  /** Extra world units around the box for labels. */
  margin: number;
}

/** Frames a box so it fills a share of the view at a chosen spot, looking straight at it. */
export function frameBox(box: Box, aspect: number, framing: Framing): CameraPose {
  const width = box.maxX - box.minX + framing.margin * 2;
  const height = box.maxY - box.minY + framing.margin * 2;
  const cx = (box.minX + box.maxX) / 2;
  const cy = (box.minY + box.maxY) / 2;
  const viewWidth = width / framing.widthShare;
  const distanceForWidth = viewWidth / (2 * HALF_FOV_TAN * aspect);
  const distanceForHeight = height / 0.9 / (2 * HALF_FOV_TAN);
  const distance = Math.max(distanceForWidth, distanceForHeight);
  const visibleWidth = 2 * distance * HALF_FOV_TAN * aspect;
  const visibleHeight = 2 * distance * HALF_FOV_TAN;
  const x = cx - (framing.xAt - 0.5) * visibleWidth;
  const y = cy + (framing.yAt - 0.5) * visibleHeight;
  return { position: { x, y, z: distance }, target: { x, y, z: 0 } };
}

/** The hero framing: the pipeline in the right of a wide screen, or along the bottom of a tall one. */
export function heroFraming(aspect: number): Framing {
  return aspect >= 1
    ? { widthShare: 0.47, xAt: 0.745, yAt: 0.52, margin: 1.4 }
    : { widthShare: 0.92, xAt: 0.5, yAt: 0.33, margin: 1.2 };
}
