import { useSyncExternalStore } from 'react';

export interface SceneState {
  /** True while the hero, and so the backdrop, is scrolled out of view. */
  offscreen: boolean;
  paused: boolean;
  reducedMotion: boolean;
}

type Listener = (state: SceneState) => void;

let state: SceneState = {
  offscreen: false,
  paused: false,
  // Read up front so the first frames already respect the visitor's setting.
  reducedMotion: typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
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
