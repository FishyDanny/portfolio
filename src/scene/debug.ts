import type { FiringFrame } from './firing';
import type { SceneState } from './store';

export interface FishProbe {
  x: number;
  y: number;
  heading: number;
}

/** Test handle, set on window only when the page URL carries ?debug. */
export interface SceneDebug {
  get(): SceneState;
  firing(): FiringFrame;
  cameraGap?(): number;
  /** Scene time in seconds. */
  time?(): number;
  /** 0 for the white page, 1 for the violet tank. */
  ground?(): number;
  fish?(): FishProbe | null;
  moveFish?(x: number, y: number): void;
  positionOf?(id: string): { x: number; y: number } | null;
  /** Where a node is drawn on screen, in CSS pixels. */
  screenOf?(id: string): { x: number; y: number } | null;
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
