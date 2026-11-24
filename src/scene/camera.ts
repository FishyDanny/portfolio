import type { Vec3 } from './layout';

export const FOV_DEGREES = 35;

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}
