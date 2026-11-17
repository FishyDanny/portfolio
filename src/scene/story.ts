import type { StoryStage } from './store';

/** Where each band of the story section ends, as a share of its scroll height. */
export const PULLBACK_END = 1 / 3;
export const CLUSTERS_END = 0.75;

export interface StoryFrame {
  stage: Exclude<StoryStage, 'hero'>;
  clusterIndex: number;
  /** Progress through the current stage (or the current cluster), 0 to 1. */
  local: number;
}

/**
 * Maps scroll progress through the story section to what the scene shows.
 * Story.astro sizes its steps to the same bands, so the caption on screen and
 * the scene always agree.
 */
export function storyFrame(progress: number, clusterCount: number): StoryFrame {
  const p = Math.min(1, Math.max(0, progress));
  if (p < PULLBACK_END) return { stage: 'pullback', clusterIndex: 0, local: p / PULLBACK_END };
  if (p < CLUSTERS_END) {
    const within = (p - PULLBACK_END) / (CLUSTERS_END - PULLBACK_END);
    const clusterIndex = Math.min(clusterCount - 1, Math.floor(within * clusterCount));
    return { stage: 'clusters', clusterIndex, local: within * clusterCount - clusterIndex };
  }
  return { stage: 'map', clusterIndex: clusterCount - 1, local: (p - CLUSTERS_END) / (1 - CLUSTERS_END) };
}
