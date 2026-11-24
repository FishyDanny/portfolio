import { describe, expect, it } from 'vitest';
import { getSceneState, setSceneState, subscribeScene } from '../../src/scene/store';

describe('scene store', () => {
  it('starts as the on-screen, moving backdrop', () => {
    expect(getSceneState()).toMatchObject({ offscreen: false, paused: false });
  });

  it('merges patches and notifies each subscriber once per change', () => {
    const calls: string[] = [];
    const stop = subscribeScene((state) => calls.push(`${state.offscreen ? 'off' : 'on'}:${state.paused ? 'paused' : 'moving'}`));
    setSceneState({ paused: true });
    setSceneState({ offscreen: true });
    stop();
    setSceneState({ offscreen: false });
    expect(calls).toEqual(['on:paused', 'off:paused']);
    expect(getSceneState().paused).toBe(true);
  });
});
