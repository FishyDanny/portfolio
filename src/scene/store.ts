import { useSyncExternalStore } from 'react';

export type StoryStage = 'hero' | 'pullback' | 'clusters' | 'map';

export interface SceneState {
  mode: 'story' | 'play';
  stage: StoryStage;
  /** Progress through the current stage, 0 to 1. */
  stageProgress: number;
  clusterIndex: number;
  focusedSkillId: string | null;
  paused: boolean;
  reducedMotion: boolean;
  /** The skill the fish touched last in play mode. */
  playSkillId: string | null;
}

type Listener = (state: SceneState) => void;

let state: SceneState = {
  mode: 'story',
  stage: 'hero',
  stageProgress: 0,
  clusterIndex: 0,
  focusedSkillId: null,
  paused: false,
  // Read up front so the first frames already respect the visitor's setting.
  reducedMotion: typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
  playSkillId: null,
};
const listeners = new Set<Listener>();

export function getSceneState(): SceneState {
  return state;
}

export function setSceneState(patch: Partial<SceneState>): void {
  state = { ...state, ...patch };
  for (const listener of listeners) listener(state);
}

export function subscribeScene(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSceneState<T>(select: (s: SceneState) => T): T {
  return useSyncExternalStore(
    (onChange) => subscribeScene(onChange),
    () => select(state),
    () => select(state),
  );
}

/** True when nothing should move on its own: the visitor paused motion or prefers reduced motion. */
export function sceneIsStill(): boolean {
  return state.paused || state.reducedMotion;
}
