import { describe, expect, it } from 'vitest';
import { FOV_DEGREES } from '../../src/scene/camera';
import { backdropPose, cameraFor } from '../../src/scene/cameraFor';
import { mapBounds } from '../../src/scene/graph';
import { MAX_LINKS, playLinks, playLinksVersion, resetPlay, touch } from '../../src/scene/play';
import { getSceneState } from '../../src/scene/store';
import { steer } from '../../src/scene/steer';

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

  it('looks straight at the middle of the map outside play mode', () => {
    const pose = cameraFor({ ...getSceneState(), mode: 'story' }, 1.6);
    expect(pose.target.x).toBeCloseTo((mapBounds.minX + mapBounds.maxX) / 2);
    expect(pose.target.y).toBeCloseTo((mapBounds.minY + mapBounds.maxY) / 2);
  });
});

describe('play links', () => {
  it('bumps the version on every new link and keeps at most the last few', () => {
    resetPlay(0, 0);
    const start = playLinksVersion.value;
    const ids = ['n8n', 'react', 'n8n', 'react'];
    for (let i = 0; i < MAX_LINKS + 5; i++) touch(ids[i % ids.length]!);
    expect(playLinks.length).toBe(MAX_LINKS);
    expect(playLinksVersion.value).toBe(start + MAX_LINKS + 4);
  });

  it('starts empty again on reset', () => {
    touch('n8n');
    touch('react');
    const before = playLinksVersion.value;
    resetPlay(0, 0);
    expect(playLinks.length).toBe(0);
    expect(playLinksVersion.value).toBe(before + 1);
  });
});

describe('play steering', () => {
  it('keeps a brisk pace until the last stretch instead of crawling', () => {
    const next = steer({ x: 0, y: 0, heading: 0 }, { x: 0.4, y: 0 }, 0.1, 11, 11);
    // The old easing moved it 0.1 units here; now it closes the gap at six times the distance a second.
    expect(next.x).toBeGreaterThanOrEqual(0.15 - 1e-9);
  });
});
