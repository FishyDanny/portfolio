import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasTexture, type Mesh, RepeatWrapping, SRGBColorSpace } from 'three';
import { FOV_DEGREES } from './camera';
import { codeLines } from './codeLines';
import { paletteColour } from './colours';
import { sceneIsStill } from './store';

const TEXTURE_WIDTH = 1024;
const TEXTURE_HEIGHT = 512;
const FONT_PX = 11;
const LINE_PX = 23;
const PLANE_Z = -4;
const COLUMN_WIDTH = 470;
const COLUMN_GAP = 60;

/** Shortens a line to whole characters that fit the width, trimming trailing spaces. */
function fitToWidth(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text.trimEnd();
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ctx.measureText(text.slice(0, mid)).width <= width) lo = mid;
    else hi = mid - 1;
  }
  return text.slice(0, lo).trimEnd();
}

function drawCode(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_WIDTH;
  canvas.height = TEXTURE_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.font = `400 ${FONT_PX}px 'Martian Mono Variable', 'Martian Mono', monospace`;
  ctx.fillStyle = '#ffffff';
  const rows = Math.floor(TEXTURE_HEIGHT / LINE_PX);
  // Two columns with a gutter between them; a line too long for its column is cut
  // back to whole characters, so it never runs into the next column or ends mid-glyph.
  const columns = [
    { x: 0, width: COLUMN_WIDTH },
    { x: COLUMN_WIDTH + COLUMN_GAP, width: TEXTURE_WIDTH - COLUMN_WIDTH - 2 * COLUMN_GAP },
  ];
  columns.forEach((column, c) => {
    for (let row = 0; row < rows; row++) {
      if ((row + c * 2) % 4 === 3) continue;
      const indent = ((row * 173 + c * 59) % 4) * 22;
      const line = fitToWidth(ctx, codeLines[(row * 7 + c * 11) % codeLines.length], column.width - indent);
      ctx.fillText(line, column.x + indent, row * LINE_PX + LINE_PX * 0.75);
    }
  });
  return canvas;
}

/** Faint code drifting upward behind the whole scene, tinted for the current ground. */
export default function CodeLayer() {
  const [texture, setTexture] = useState<CanvasTexture | null>(null);
  const meshRef = useRef<Mesh>(null);
  const { camera, size, invalidate } = useThree();
  const halfFovTan = useMemo(() => Math.tan(((FOV_DEGREES / 2) * Math.PI) / 180), []);

  useEffect(() => {
    let disposed = false;
    let created: CanvasTexture | null = null;
    void document.fonts.load(`${FONT_PX}px 'Martian Mono Variable'`).finally(() => {
      if (disposed) return;
      created = new CanvasTexture(drawCode());
      created.wrapS = RepeatWrapping;
      created.wrapT = RepeatWrapping;
      created.colorSpace = SRGBColorSpace;
      created.anisotropy = 4;
      setTexture(created);
      invalidate();
    });
    return () => {
      disposed = true;
      created?.dispose();
    };
  }, [invalidate]);

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    if (!mesh || !texture) return;
    const distance = camera.position.z - PLANE_Z;
    const height = 2 * distance * halfFovTan;
    const width = height * (size.width / size.height);
    mesh.position.set(camera.position.x, camera.position.y, PLANE_Z);
    mesh.scale.set(width, height, 1);
    texture.repeat.set(size.width / 1250, size.height / 620);
    if (!sceneIsStill()) texture.offset.y -= Math.min(rawDelta, 0.05) * 0.012;
  });

  if (!texture) return null;
  return (
    <mesh ref={meshRef} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} color={paletteColour('code')} transparent depthWrite={false} />
    </mesh>
  );
}
