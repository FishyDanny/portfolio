import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect } from 'react';
import { clusters } from '../data/skills';
import { sceneClock } from './clock';
import { storyFrame } from './story';
import { getSceneState, setSceneState } from './store';

let currentSync: (() => void) | null = null;

/** Re-reads the scroll position, for example after play mode gave the screen back. */
export function resyncStory(): void {
  currentSync?.();
}

function applyProgress(progress: number): void {
  const frame = storyFrame(progress, clusters.length);
  const state = getSceneState();
  if (
    state.stage !== frame.stage ||
    state.clusterIndex !== frame.clusterIndex ||
    Math.abs(state.stageProgress - frame.local) > 0.001
  ) {
    setSceneState({ stage: frame.stage, clusterIndex: frame.clusterIndex, stageProgress: frame.local });
  }
  sceneClock.reveal = frame.stage === 'pullback' ? frame.local : 1;
  sceneClock.activeCluster = frame.stage === 'clusters' ? clusters[frame.clusterIndex]!.id : null;
}

function backToHero(): void {
  if (getSceneState().stage !== 'hero') setSceneState({ stage: 'hero', stageProgress: 0, clusterIndex: 0 });
  sceneClock.reveal = 0;
  sceneClock.activeCluster = null;
}

/**
 * Drives the scene from the story section's scroll position: which stage and
 * cluster it shows, how much of the map is revealed, and when the white page
 * sinks into the violet tank.
 */
export function useScrollStory(): void {
  useEffect(() => {
    const story = document.getElementById('story');
    if (!story) return;
    gsap.registerPlugin(ScrollTrigger);

    const storyTrigger = ScrollTrigger.create({
      trigger: story,
      start: 'top center',
      end: 'bottom center',
      onUpdate: (self) => applyProgress(self.progress),
      onEnter: (self) => applyProgress(self.progress),
      onEnterBack: (self) => applyProgress(self.progress),
      onLeave: () => applyProgress(1),
      onLeaveBack: backToHero,
    });

    const groundTrigger = ScrollTrigger.create({
      trigger: story,
      start: 'top bottom',
      end: 'top 35%',
      onUpdate: (self) => {
        sceneClock.ground = getSceneState().reducedMotion ? (self.progress > 0.5 ? 1 : 0) : self.progress;
      },
      onLeave: () => {
        sceneClock.ground = 1;
      },
      onLeaveBack: () => {
        sceneClock.ground = 0;
      },
    });

    const dimTrigger = ScrollTrigger.create({
      trigger: '#skills',
      start: 'top 55%',
      end: 'bottom top',
      onToggle: (self) => document.documentElement.toggleAttribute('data-scene-dim', self.isActive),
    });

    const stepTriggers = [...story.querySelectorAll<HTMLElement>('[data-story-step]')].map((step) =>
      ScrollTrigger.create({
        trigger: step,
        start: 'top 72%',
        end: 'bottom 28%',
        toggleClass: { targets: step, className: 'is-active' },
      }),
    );

    const sync = (): void => {
      if (storyTrigger.isActive) applyProgress(storyTrigger.progress);
      else if (storyTrigger.progress >= 1) applyProgress(1);
      else backToHero();
      sceneClock.ground = groundTrigger.progress >= 1 ? 1 : groundTrigger.isActive ? groundTrigger.progress : 0;
    };
    currentSync = sync;
    ScrollTrigger.addEventListener('refresh', sync);
    sync();
    void document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      currentSync = null;
      ScrollTrigger.removeEventListener('refresh', sync);
      for (const trigger of [storyTrigger, groundTrigger, dimTrigger, ...stepTriggers]) trigger.kill();
      document.documentElement.removeAttribute('data-scene-dim');
    };
  }, []);
}
