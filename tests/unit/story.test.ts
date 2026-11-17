import { describe, expect, it } from 'vitest';
import { cameraFor, mapFraming } from '../../src/scene/cameraFor';
import { storyFrame } from '../../src/scene/story';
import type { SceneState } from '../../src/scene/store';

const base: SceneState = {
  mode: 'story',
  stage: 'hero',
  stageProgress: 0,
  clusterIndex: 0,
  focusedSkillId: null,
  paused: false,
  reducedMotion: false,
  playSkillId: null,
};

describe('storyFrame', () => {
  it('starts with the pullback', () => {
    expect(storyFrame(0, 7)).toEqual({ stage: 'pullback', clusterIndex: 0, local: 0 });
  });

  it('moves to the first cluster a third of the way in', () => {
    expect(storyFrame(1 / 3, 7)).toMatchObject({ stage: 'clusters', clusterIndex: 0 });
  });

  it('reaches the last cluster just before three quarters', () => {
    expect(storyFrame(0.749, 7)).toMatchObject({ stage: 'clusters', clusterIndex: 6 });
  });

  it('ends on the full map', () => {
    expect(storyFrame(1, 7)).toMatchObject({ stage: 'map' });
  });

  it('clamps progress outside 0 to 1', () => {
    expect(storyFrame(-1, 7)).toEqual(storyFrame(0, 7));
    expect(storyFrame(2, 7)).toEqual(storyFrame(1, 7));
  });

  it('reports progress through the current stage', () => {
    expect(storyFrame(1 / 6, 7).local).toBeCloseTo(0.5, 5);
  });
});

describe('cameraFor', () => {
  it('sits closer to the pipeline in the hero than over the full map', () => {
    const hero = cameraFor({ ...base, stage: 'hero' }, 1.6);
    const map = cameraFor({ ...base, stage: 'map' }, 1.6);
    expect(hero.position.z).toBeLessThan(map.position.z);
  });

  it('eases from the hero pose to the map pose through the pullback', () => {
    const hero = cameraFor({ ...base, stage: 'hero' }, 1.6);
    const map = cameraFor({ ...base, stage: 'map' }, 1.6);
    const middle = cameraFor({ ...base, stage: 'pullback', stageProgress: 0.5 }, 1.6);
    expect(middle.position.z).toBeGreaterThan(hero.position.z);
    expect(middle.position.z).toBeLessThan(map.position.z);
    expect(cameraFor({ ...base, stage: 'pullback', stageProgress: 1 }, 1.6)).toEqual(map);
  });

  it('frames each cluster closer than the full map', () => {
    const map = cameraFor({ ...base, stage: 'map' }, 1.6);
    for (let i = 0; i < 7; i++) {
      expect(cameraFor({ ...base, stage: 'clusters', clusterIndex: i }, 1.6).position.z).toBeLessThan(map.position.z);
    }
  });

  it('frames the map for a phone as well as a desktop', () => {
    expect(mapFraming(0.46).widthShare).toBeGreaterThan(mapFraming(1.6).widthShare);
  });
});
