import { describe, expect, it } from 'vitest';
import { FOV_DEGREES } from '../../src/scene/camera';
import { backdropPose } from '../../src/scene/cameraFor';
import { mapBounds } from '../../src/scene/graph';

const HALF_FOV_TAN = Math.tan(((FOV_DEGREES / 2) * Math.PI) / 180);
const mapWidth = mapBounds.maxX - mapBounds.minX;
const mapHeight = mapBounds.maxY - mapBounds.minY;

function visible(aspect: number): { width: number; height: number } {
  const pose = backdropPose(aspect);
  const height = 2 * pose.position.z * HALF_FOV_TAN;
  return { width: height * aspect, height };
}

describe('hero backdrop framing', () => {
  it('shows the whole map on a wide screen', () => {
    const view = visible(16 / 9);
    expect(view.width).toBeGreaterThanOrEqual(mapWidth);
    expect(view.height).toBeGreaterThanOrEqual(mapHeight);
  });

  it('covers a tall phone screen with the middle of the map, leaving no empty band', () => {
    const view = visible(9 / 19.5);
    expect(view.height).toBeLessThanOrEqual(mapHeight + 2.01);
    expect(view.width).toBeLessThan(mapWidth);
  });

  it('looks straight at the middle of the map', () => {
    const pose = backdropPose(1.6);
    expect(pose.target.x).toBeCloseTo((mapBounds.minX + mapBounds.maxX) / 2);
    expect(pose.target.y).toBeCloseTo((mapBounds.minY + mapBounds.maxY) / 2);
  });
});
