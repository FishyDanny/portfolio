import { Component, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { canUseWebGL, setSceneAttribute } from './webgl';

/** If the scene throws while rendering, the page falls back to the still map instead of a blank band. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    setSceneAttribute('off');
  }

  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The only component Astro mounts. It carries no three.js code: after the page
 * has loaded and the browser is idle, it fetches the 3D scene as its own chunk,
 * so the hero text and photo always paint first.
 */
export default function SceneShell() {
  const [SceneRoot, setSceneRoot] = useState<ComponentType | null>(null);

  useEffect(() => {
    document.documentElement.dataset.sceneShell = 'mounted';
    let cancelled = false;
    let delayTimer = 0;
    let fallbackTimer = 0;
    let idleId = 0;
    const start = (): void => {
      if (cancelled) return;
      if (!canUseWebGL()) {
        setSceneAttribute('off');
        return;
      }
      import('./SceneRoot')
        .then((module) => {
          if (!cancelled) setSceneRoot(() => module.default);
        })
        .catch(() => setSceneAttribute('off'));
    };
    const scheduleIdle = (): void => {
      if (cancelled) return;
      // Give the browser time to finish initial layout, fonts, and hero input readiness before loading Three.js.
      delayTimer = window.setTimeout(() => {
        if (cancelled) return;
        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(start, { timeout: 1500 });
        } else {
          fallbackTimer = window.setTimeout(start, 300);
        }
      }, 2000);
    };
    if (document.readyState === 'complete') scheduleIdle();
    else window.addEventListener('load', scheduleIdle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleIdle);
      window.clearTimeout(delayTimer);
      window.clearTimeout(fallbackTimer);
      if (idleId && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
    };
  }, []);

  const target = document.getElementById('scene-canvas');
  if (!SceneRoot || !target) return null;
  return createPortal(
    <SceneBoundary>
      <SceneRoot />
    </SceneBoundary>,
    target,
  );
}
