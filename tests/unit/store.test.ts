import { describe, expect, it } from 'vitest';
import { getSceneState, setSceneState, subscribeScene } from '../../src/scene/store';

describe('scene store', () => {
  it('starts as the on-screen backdrop, not in play mode', () => {
    expect(getSceneState()).toMatchObject({ mode: 'story', offscreen: false, paused: false, focusedSkillId: null });
  });

  it('merges patches and notifies each subscriber once per change', () => {
    const calls: string[] = [];
    const stop = subscribeScene((state) => calls.push(`${state.offscreen ? 'off' : 'on'}:${state.focusedSkillId ?? 'none'}`));
    setSceneState({ focusedSkillId: 'n8n' });
    setSceneState({ offscreen: true });
    stop();
    setSceneState({ offscreen: false });
    expect(calls).toEqual(['on:n8n', 'off:n8n']);
    expect(getSceneState().focusedSkillId).toBe('n8n');
  });
});
