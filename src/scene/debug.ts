import type { FiringFrame } from './firing';
import type { SceneState } from './store';

/** Test handle, set on window only when the page URL carries ?debug. */
export interface SceneDebug {
  get(): SceneState;
  firing(): FiringFrame;
  /** Scene time in seconds. */
  time?(): number;
}

declare global {
  interface Window {
    __scene?: SceneDebug;
  }
}

export function debugEnabled(): boolean {
  return new URLSearchParams(window.location.search).has('debug');
}

export function registerDebug(part: Partial<SceneDebug>): void {
  if (!debugEnabled()) return;
  window.__scene = { ...(window.__scene as SceneDebug), ...part };
}
