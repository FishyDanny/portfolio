import { useEffect } from 'react';
import { setSceneState, useSceneState } from './store';

/** A pause for all motion, always on screen while the scene runs. */
export default function MotionControls() {
  const paused = useSceneState((s) => s.paused);
  // The page's own animations (the hero title) hold still on the same switch.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-motion-paused', paused);
  }, [paused]);
  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={paused}
      onClick={() => setSceneState({ paused: !paused })}
    >
      <span className="sr-only">Pause motion</span>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        {paused ? (
          <path d="M7 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 7 5.5z" fill="currentColor" />
        ) : (
          <>
            <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
            <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
          </>
        )}
      </svg>
    </button>
  );
}
