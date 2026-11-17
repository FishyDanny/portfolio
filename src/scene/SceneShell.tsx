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
    if (!canUseWebGL()) {
      setSceneAttribute('off');
      return;
    }
    let cancelled = false;
    const start = (): void => {
      import('./SceneRoot')
        .then((module) => {
          if (!cancelled) setSceneRoot(() => module.default);
        })
        .catch(() => setSceneAttribute('off'));
    };
    const whenIdle = (): void => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1500 });
      else setTimeout(start, 300);
    };
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
    return () => {
      cancelled = true;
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
