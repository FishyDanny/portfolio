import { useEffect, useRef } from 'react';
import { skills } from '../data/skills';
import { stepPlayer } from './play';
import { useSceneState } from './store';

const skillById = new Map(skills.map((s) => [s.id, s]));

interface PlayControlsProps {
  onExit: () => void;
}

/** The play-mode overlay: what to do, how to leave, and the proof of the last skill touched. */
export default function PlayControls({ onExit }: PlayControlsProps) {
  const mode = useSceneState((s) => s.mode);
  const reducedMotion = useSceneState((s) => s.reducedMotion);
  const playSkillId = useSceneState((s) => s.playSkillId);
  const exitRef = useRef<HTMLButtonElement>(null);
  const active = mode === 'play';
  const skill = playSkillId ? skillById.get(playSkillId) : undefined;

  useEffect(() => {
    if (active) exitRef.current?.focus();
  }, [active]);

  if (!active) return null;

  return (
    <div className="play-ui" role="region" aria-label="Play mode">
      <div className="play-bar">
        <p className="play-title">Play mode</p>
        <p className="play-hint">
          {reducedMotion
            ? 'Step through each skill with the buttons below.'
            : 'Steer the fish with your mouse, a finger or the arrow keys. Touch a skill to see its proof.'}
        </p>
        <button ref={exitRef} type="button" className="play-exit" onClick={onExit}>
          Exit play mode
        </button>
      </div>
      <div className="play-bottom">
        <div className="proof-card" data-proof-card aria-live="polite">
          {skill && (
            <>
              <p className="proof-label">{skill.label}</p>
              <p className="proof-line">{skill.proof}</p>
              <p className="proof-source">{skill.source}</p>
            </>
          )}
        </div>
        {reducedMotion && (
          <div className="play-steps">
            <button type="button" onClick={() => stepPlayer(-1)}>
              Previous skill
            </button>
            <button type="button" onClick={() => stepPlayer(1)}>
              Next skill
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
