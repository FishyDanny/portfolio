import { describe, expect, it } from 'vitest';
import { getSceneState, setSceneState, subscribeScene } from '../../src/scene/store';

describe('scene store', () => {
  it('starts in the hero stage of story mode', () => {
    expect(getSceneState()).toMatchObject({ mode: 'story', stage: 'hero', paused: false, focusedSkillId: null });
  });

  it('merges patches and notifies each subscriber once per change', () => {
    const calls: string[] = [];
    const stop = subscribeScene((state) => calls.push(`${state.stage}:${state.focusedSkillId ?? 'none'}`));
    setSceneState({ focusedSkillId: 'n8n' });
    setSceneState({ stage: 'map' });
    stop();
    setSceneState({ stage: 'hero' });
    expect(calls).toEqual(['hero:n8n', 'map:n8n']);
    expect(getSceneState().focusedSkillId).toBe('n8n');
  });
});
