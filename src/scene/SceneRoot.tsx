import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Color } from 'three';
import { palette } from '../styles/palette';
import { advanceClock, sceneClock } from './clock';
import CodeLayer from './CodeLayer';
import CameraRig from './CameraRig';
import { FOV_DEGREES } from './camera';
import { registerDebug } from './debug';
import Fish from './Fish';
import { clampDelta } from './firing';
import MapGraph from './MapGraph';
import MotionControls from './MotionControls';
import { getSceneState, sceneIsStill, setSceneState, subscribeScene, useSceneState } from './store';
import { setSceneAttribute } from './webgl';

/**
 * A lost WebGL context (common on phones after the browser has been in the
 * background) that is not restored quickly falls back to the still map.
 */
function watchContext(canvas: HTMLCanvasElement): void {
  let timer = 0;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    timer = window.setTimeout(() => setSceneAttribute('off'), 1500);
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
    if (!document.hidden && !sceneIsStill() && !getSceneState().offscreen) advanceClock(clampDelta(delta));
  }, -2);
  return null;
}

/**
 * While the scene is still (paused, reduced motion or scrolled away) it only
 * draws when something changes: a setting or a resize.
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

function useDocumentLinks(): void {
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (): void => setSceneState({ reducedMotion: motionQuery.matches });
    onMotion();
    motionQuery.addEventListener('change', onMotion);
    // The scene is a backdrop for the hero only, so it stops drawing once the hero is out of view.
    const hero = document.getElementById('top');
    const watcher = hero
      ? new IntersectionObserver(([entry]) => {
          if (!entry) return;
          const offscreen = !entry.isIntersecting;
          if (offscreen !== getSceneState().offscreen) setSceneState({ offscreen });
        })
      : null;
    if (hero) watcher!.observe(hero);
    registerDebug({ get: getSceneState, firing: () => sceneClock.firing, time: () => sceneClock.t });
    return () => {
      watcher?.disconnect();
      motionQuery.removeEventListener('change', onMotion);
    };
  }, []);
}

export default function SceneRoot() {
  const paused = useSceneState((s) => s.paused);
  const reducedMotion = useSceneState((s) => s.reducedMotion);
  const offscreen = useSceneState((s) => s.offscreen);
  const [stage, setStage] = useState(0);
  useDocumentLinks();
  useEffect(() => {
    let t2 = 0;
    let t3 = 0;
    const t1 = window.setTimeout(() => {
      setStage(1);
      t2 = window.setTimeout(() => {
        setStage(2);
        t3 = window.setTimeout(() => setStage(3), 60);
      }, 60);
    }, 60);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);
  const narrow = window.matchMedia('(max-width: 47.99rem)').matches;
  const ui = document.getElementById('scene-ui');

  return (
    <>
      {ui && createPortal(<MotionControls />, ui)}
      <Canvas
        flat
        // The backdrop sits at half opacity behind the words, so extra sharpness is not worth the pixels.
        dpr={[1, 1.25]}
        frameloop={reducedMotion || paused || offscreen ? 'demand' : 'always'}
        camera={{ fov: FOV_DEGREES, near: 0.1, far: 500, position: [0, -8, 30] }}
        // The backdrop is faded to half opacity under a white pool, so on dense or narrow screens smoothing
        // costs more than it shows (side by side at 2x, no difference was visible). Wide 1x screens keep it.
        gl={{ antialias: window.devicePixelRatio < 1.5 && !narrow, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ scene, gl }) => {
          scene.background = new Color(palette.paper);
          setSceneAttribute('on');
          watchContext(gl.domElement);
        }}
      >
        <Clock />
        <RedrawOnChange />
        <CameraRig />
        {stage >= 1 && <MapGraph />}
        {stage >= 2 && <Fish count={narrow ? 6 : 11} />}
        {stage >= 3 && <CodeLayer />}
      </Canvas>
    </>
  );
}
