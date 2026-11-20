import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Color } from 'three';
import { palette } from '../styles/palette';
import { advanceClock, sceneClock } from './clock';
import CodeLayer from './CodeLayer';
import CameraRig from './CameraRig';
import { FOV_DEGREES } from './camera';
import { groundColour } from './colours';
import { registerDebug } from './debug';
import Fish from './Fish';
import { clampDelta } from './firing';
import Labels from './Labels';
import MapGraph from './MapGraph';
import MotionControls from './MotionControls';
import PlayControls from './PlayControls';
import PlayMode from './PlayMode';
import { getSceneState, sceneIsStill, setSceneState, subscribeScene, useSceneState } from './store';
import { usePlayTakeover } from './usePlayTakeover';
import { setSceneAttribute } from './webgl';

/**
 * A lost WebGL context (common on phones after the browser has been in the
 * background) that is not restored quickly falls back to the still map.
 */
function watchContext(canvas: HTMLCanvasElement): void {
  let timer = 0;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    timer = window.setTimeout(() => {
      if (getSceneState().mode === 'play') setSceneState({ mode: 'story' });
      setSceneAttribute('off');
    }, 1500);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    window.clearTimeout(timer);
    setSceneAttribute('on');
  });
}

/** Advances scene time once per frame, before anything reads it. */
function Clock() {
  useFrame((_, delta) => {
    // Read every frame rather than tracked by event, so a missed visibilitychange can never let time run on.
    // Off screen the scene draws only on demand, and those frames must not move time on either.
    const { offscreen, mode } = getSceneState();
    if (!document.hidden && !sceneIsStill() && !(offscreen && mode !== 'play')) advanceClock(clampDelta(delta));
  }, -2);
  return null;
}

/**
 * Under reduced motion the scene only draws when something changes: the mode,
 * a focus or a resize. Nothing moves on its own, and scrolling changes nothing
 * in the scene, so it does not redraw.
 */
function RedrawOnChange() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const redraw = (): void => {
      invalidate();
    };
    const stop = subscribeScene(redraw);
    window.addEventListener('resize', redraw);
    const settle = window.setTimeout(redraw, 400);
    return () => {
      stop();
      window.removeEventListener('resize', redraw);
      window.clearTimeout(settle);
    };
  }, [invalidate]);
  return null;
}

/** Paints the ground: white behind the hero, the violet tank in play mode. */
function Ground() {
  const scene = useThree((s) => s.scene);
  const shared = useRef(-1);
  useFrame((_, delta) => {
    const target = getSceneState().mode === 'play' ? 1 : 0;
    if (sceneIsStill()) sceneClock.ground = target;
    else sceneClock.ground += (target - sceneClock.ground) * (1 - Math.exp(-clampDelta(delta) * 6));
    if (Math.abs(target - sceneClock.ground) < 0.002) sceneClock.ground = target;
    const background = scene.background as Color | null;
    if (background) groundColour(background, 'paper', 'tank', sceneClock.ground);
    if (Math.abs(shared.current - sceneClock.ground) > 0.005) {
      shared.current = sceneClock.ground;
      document.documentElement.style.setProperty('--ground', sceneClock.ground.toFixed(3));
    }
  });
  return null;
}

function useDocumentLinks(): void {
  useEffect(() => {
    const onFocusIn = (event: FocusEvent): void => {
      const item = (event.target as Element | null)?.closest?.('[data-skill-id]');
      const id = item?.getAttribute('data-skill-id') ?? null;
      if (id !== getSceneState().focusedSkillId) setSceneState({ focusedSkillId: id });
    };
    const onFocusOut = (event: FocusEvent): void => {
      const next = (event.relatedTarget as Element | null)?.closest?.('[data-skill-id]');
      if (!next && getSceneState().focusedSkillId !== null) setSceneState({ focusedSkillId: null });
    };
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (): void => setSceneState({ reducedMotion: motionQuery.matches });
    onMotion();
    motionQuery.addEventListener('change', onMotion);
    // The scene is a backdrop for the hero only, so it stops drawing once the hero is out of view.
    const hero = document.getElementById('top');
    const watcher = hero
      ? new IntersectionObserver(([entry]) => {
          const offscreen = !entry!.isIntersecting;
          if (offscreen !== getSceneState().offscreen) setSceneState({ offscreen });
        })
      : null;
    if (hero) watcher!.observe(hero);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    registerDebug({ get: getSceneState, firing: () => sceneClock.firing, time: () => sceneClock.t, ground: () => sceneClock.ground });
    return () => {
      watcher?.disconnect();
      motionQuery.removeEventListener('change', onMotion);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);
}

export default function SceneRoot() {
  const paused = useSceneState((s) => s.paused);
  const reducedMotion = useSceneState((s) => s.reducedMotion);
  const mode = useSceneState((s) => s.mode);
  const offscreen = useSceneState((s) => s.offscreen);
  useDocumentLinks();
  const exitPlay = usePlayTakeover();
  const narrow = window.matchMedia('(max-width: 47.99rem)').matches;
  const ui = document.getElementById('scene-ui');

  return (
    <>
    {ui &&
      createPortal(
        <>
          <MotionControls />
          <PlayControls onExit={exitPlay} />
        </>,
        ui,
      )}
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={reducedMotion || (mode !== 'play' && (paused || offscreen)) ? 'demand' : 'always'}
      camera={{ fov: FOV_DEGREES, near: 0.1, far: 500, position: [0, -8, 30] }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ scene, gl }) => {
        scene.background = new Color(palette.paper);
        setSceneAttribute('on');
        watchContext(gl.domElement);
      }}
    >
      <Clock />
      <RedrawOnChange />
      <Ground />
      <CameraRig />
      <CodeLayer />
      <MapGraph />
      <Labels />
      <Fish count={narrow ? 6 : 11} />
      <PlayMode />
    </Canvas>
    </>
  );
}
