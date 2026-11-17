import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, DoubleSide, type InstancedMesh, type Mesh, type MeshBasicMaterial, Object3D } from 'three';
import { heroEdges } from '../data/hero';
import { sceneClock } from './clock';
import { createFishGeometry } from './fishGeometry';
import { nodeById } from './graph';
import { groundColour } from './colours';
import { sceneIsStill } from './store';

const fishGeometry = createFishGeometry();

interface Swimmer {
  x: number;
  y: number;
  heading: number;
  speed: number;
  size: number;
  deep: boolean;
  phase: number;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Violet fish wandering through the view, steering back when they drift off it. */
function AmbientFish({ count }: { count: number }) {
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const colour = useMemo(() => new Color(), []);
  const swimmers = useMemo<Swimmer[]>(() => {
    const random = seededRandom(7);
    return Array.from({ length: count }, (_, i) => ({
      x: sceneClock.focusX + (random() - 0.5) * sceneClock.viewWidth,
      y: sceneClock.focusY + (random() - 0.5) * sceneClock.viewHeight,
      heading: random() * Math.PI * 2,
      speed: 0.7 + random() * 0.6,
      size: 0.26 + random() * 0.2,
      deep: i % 3 === 0,
      phase: random() * 10,
    }));
  }, [count]);

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = sceneIsStill() ? 0 : Math.min(rawDelta, 0.05);
    const { t, ground, focusX, focusY, viewWidth, viewHeight } = sceneClock;
    const halfW = viewWidth * 0.55;
    const halfH = viewHeight * 0.55;
    swimmers.forEach((fish, i) => {
      const dx = focusX - fish.x;
      const dy = focusY - fish.y;
      let turn = Math.sin(t * 0.5 + fish.phase) * 0.35;
      if (Math.abs(dx) > halfW || Math.abs(dy) > halfH) {
        const home = Math.atan2(dy, dx);
        turn += Math.atan2(Math.sin(home - fish.heading), Math.cos(home - fish.heading)) * 1.6;
      }
      fish.heading += turn * dt;
      fish.x += Math.cos(fish.heading) * fish.speed * dt;
      fish.y += Math.sin(fish.heading) * fish.speed * dt;

      const wag = Math.sin(t * 7 + fish.phase) * 0.12;
      dummy.position.set(fish.x, fish.y, 0.6);
      dummy.rotation.set(0, 0, fish.heading + wag);
      dummy.scale.setScalar(fish.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (fish.deep) groundColour(colour, 'violet-deep', 'fish-deep-on-tank', ground);
      else groundColour(colour, 'violet', 'fish-on-tank', ground);
      mesh.setColorAt(i, colour);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[fishGeometry, undefined, count]} frustumCulled={false}>
      <meshBasicMaterial vertexColors side={DoubleSide} />
    </instancedMesh>
  );
}

/** The orange fish that carries each signal along the active hero wire. */
function SignalFish() {
  const meshRef = useRef<Mesh>(null);
  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const { firing, ground } = sceneClock;
    if (firing.edgeIndex < 0) {
      mesh.visible = false;
      return;
    }
    const edge = heroEdges[firing.edgeIndex]!;
    const a = nodeById.get(edge.from)!.position;
    const b = nodeById.get(edge.to)!.position;
    const k = easeInOut(firing.t);
    mesh.visible = true;
    mesh.position.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 0.7);
    mesh.rotation.set(0, 0, Math.atan2(b.y - a.y, b.x - a.x) + (sceneIsStill() ? 0 : Math.sin(sceneClock.t * 9) * 0.1));
    groundColour((mesh.material as MeshBasicMaterial).color, 'ember', 'ember-on-tank', ground);
  });
  return (
    <mesh ref={meshRef} geometry={fishGeometry} scale={0.42} visible={false}>
      <meshBasicMaterial vertexColors side={DoubleSide} />
    </mesh>
  );
}

export default function Fish({ count }: { count: number }) {
  useEffect(() => () => fishGeometry.dispose(), []);
  return (
    <>
      <AmbientFish count={count} />
      <SignalFish />
    </>
  );
}
