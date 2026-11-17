import { useCallback, useEffect, useRef } from 'react';
import { getSceneState, setSceneState, subscribeScene } from './store';
import { resyncStory } from './useScrollStory';

const TAKEN_OVER = ['header', 'main', 'footer', '.skip'];

/**
 * Enters play mode from any [data-play-enter] control, hands the screen to the
 * scene while it is on (page content inert, scroll locked), and gives
 * everything back on exit, with focus returned to the control that opened it.
 */
export function usePlayTakeover(): () => void {
  const trigger = useRef<HTMLElement | null>(null);

  const exit = useCallback((): void => {
    if (getSceneState().mode === 'play') setSceneState({ mode: 'story', playSkillId: null });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let applied = false;
    const apply = (playing: boolean): void => {
      if (playing === applied) return;
      applied = playing;
      root.dataset.mode = playing ? 'play' : 'story';
      root.style.overflow = playing ? 'hidden' : '';
      for (const selector of TAKEN_OVER) {
        for (const el of document.querySelectorAll<HTMLElement>(selector)) el.inert = playing;
      }
      if (!playing) {
        resyncStory();
        const back = trigger.current ?? document.querySelector<HTMLElement>('[data-play-enter]');
        back?.focus({ preventScroll: true });
      }
    };
    const stop = subscribeScene((state) => apply(state.mode === 'play'));

    const onClick = (event: MouseEvent): void => {
      const control = (event.target as Element | null)?.closest?.<HTMLElement>('[data-play-enter]');
      if (!control || root.dataset.scene !== 'on') return;
      event.preventDefault();
      trigger.current = control;
      setSceneState({ mode: 'play' });
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && getSceneState().mode === 'play') {
        event.preventDefault();
        exit();
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      stop();
      apply(false);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [exit]);

  return exit;
}
