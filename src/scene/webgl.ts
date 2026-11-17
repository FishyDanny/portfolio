/** True when this browser can create a WebGL context for the scene. */
export function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null;
    // Give the probe context back straight away; browsers cap how many can be live.
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

export function setSceneAttribute(value: 'loading' | 'on' | 'off'): void {
  document.documentElement.dataset.scene = value;
}
