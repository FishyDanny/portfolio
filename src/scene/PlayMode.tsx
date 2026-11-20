import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { DoubleSide, type Mesh, type MeshBasicMaterial, Plane, Raycaster, Vector2, Vector3 } from 'three';
import { skills } from '../data/skills';
import { sceneClock } from './clock';
import { paletteColour } from './colours';
import { registerDebug } from './debug';
import { clampDelta } from './firing';
import { createFishGeometry } from './fishGeometry';
import { mapLabelBounds, nodeById } from './graph';
import { MAX_LINKS, TOUCH_RADIUS, clearLastTouched, getLastTouched, player, playInput, playLinks, playLinksVersion, resetPlay, touch } from './play';
import { steer, touchedSkill } from './steer';
import { getSceneState, useSceneState } from './store';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';
import WireLine, { writeSegments } from './WireLine';
import { palette } from '../styles/palette';

const playerGeometry = createFishGeometry();
const skillPositions = new Map(skills.map((s) => [s.id, nodeById.get(s.id)!.position]));
/** The map is about 27 units across, so the fish crosses it in under three seconds. */
const MAX_SPEED = 11;
/** A polyline with room for every link; its segments are rewritten in place as links are made. */
const LINK_POINTS: [number, number, number][] = Array.from({ length: MAX_LINKS + 1 }, () => [0, 0, 0]);
const LINK_Z = 0.05;
const TURN_RATE = 11;
const KEY_DIRECTIONS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

/** Turns pointer and finger positions on the canvas into a target on the map plane. */
function usePointerSteering(active: boolean): void {
  const { camera, gl } = useThree();
  const raycaster = useMemo(() => new Raycaster(), []);
  const plane = useMemo(() => new Plane(new Vector3(0, 0, 1), 0), []);
  const ndc = useMemo(() => new Vector2(), []);
  const hit = useMemo(() => new Vector3(), []);

  useEffect(() => {
    if (!active) return;
    const canvas = gl.domElement;
    let pressed = false;
    const aim = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse' && !pressed) return;
      const r = canvas.getBoundingClientRect();
      ndc.set(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) playInput.pointerTarget = { x: hit.x, y: hit.y };
    };
    const down = (event: PointerEvent): void => {
      pressed = true;
      aim(event);
    };
    const up = (): void => {
      pressed = false;
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', aim);
    window.addEventListener('pointerup', up);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', aim);
      window.removeEventListener('pointerup', up);
    };
  }, [active, camera, gl, raycaster, plane, ndc, hit]);
}

function useKeySteering(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const down = (event: KeyboardEvent): void => {
      if (!(event.key in KEY_DIRECTIONS)) return;
      event.preventDefault();
      playInput.keys.add(event.key);
    };
    const up = (event: KeyboardEvent): void => {
      playInput.keys.delete(event.key);
    };
    // A key held while the window loses focus never sends its keyup, so let go of everything.
    const release = (): void => {
      playInput.keys.clear();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
      playInput.keys.clear();
    };
  }, [active]);
}

/** The visitor's fish, the links it draws between touched skills, and the touch logic. */
export default function PlayMode() {
  const mode = useSceneState((s) => s.mode);
  const reducedMotion = useSceneState((s) => s.reducedMotion);
  const active = mode === 'play';
  const fishRef = useRef<Mesh>(null);
  const linksRef = useRef<Line2>(null);
  const drawnVersion = useRef(-1);
  const segments = useMemo(() => new Float32Array(MAX_LINKS * 6), []);

  usePointerSteering(active && !reducedMotion);
  useKeySteering(active && !reducedMotion);

  useEffect(() => {
    if (!active) return;
    resetPlay(sceneClock.focusX, sceneClock.focusY);
  }, [active]);

  useEffect(() => {
    registerDebug({
      fish: () => (getSceneState().mode === 'play' ? { x: player.x, y: player.y, heading: player.heading } : null),
      moveFish: (x: number, y: number) => {
        player.x = x;
        player.y = y;
      },
      positionOf: (id: string) => {
        const p = nodeById.get(id)?.position;
        return p ? { x: p.x, y: p.y } : null;
      },
    });
  }, []);

  useFrame((_, delta) => {
    const mesh = fishRef.current;
    if (!mesh) return;
    mesh.visible = active;
    const wires = linksRef.current;
    if (wires) wires.visible = active;
    if (!active) return;

    if (!getSceneState().reducedMotion) {
      let target = playInput.pointerTarget;
      if (playInput.keys.size > 0) {
        let dx = 0;
        let dy = 0;
        for (const key of playInput.keys) {
          dx += KEY_DIRECTIONS[key]![0];
          dy += KEY_DIRECTIONS[key]![1];
        }
        target = { x: player.x + dx * 3, y: player.y + dy * 3 };
        playInput.pointerTarget = null;
      }
      if (target) {
        const next = steer(player, target, clampDelta(delta), MAX_SPEED, TURN_RATE);
        // Keep the fish on the map so it can always be found again.
        player.x = Math.min(Math.max(next.x, mapLabelBounds.minX - 1), mapLabelBounds.maxX + 1);
        player.y = Math.min(Math.max(next.y, mapLabelBounds.minY - 1), mapLabelBounds.maxY + 1);
        player.heading = next.heading;
      }
    }

    const last = getLastTouched();
    if (last) {
      const p = skillPositions.get(last)!;
      if (Math.hypot(p.x - player.x, p.y - player.y) > TOUCH_RADIUS) clearLastTouched();
    }
    const hit = touchedSkill(player, skillPositions, TOUCH_RADIUS, getLastTouched());
    if (hit) touch(hit);

    // Links change only on a touch, so the wire is rewritten then and not every frame.
    if (wires && drawnVersion.current !== playLinksVersion.value) {
      drawnVersion.current = playLinksVersion.value;
      const shown = playLinks.slice(-MAX_LINKS);
      shown.forEach(([a, b], i) => {
        const pa = nodeById.get(a)!.position;
        const pb = nodeById.get(b)!.position;
        segments.set([pa.x, pa.y, LINK_Z, pb.x, pb.y, LINK_Z], i * 6);
      });
      writeSegments(wires, segments, shown.length);
    }

    mesh.position.set(player.x, player.y, 0.8);
    mesh.rotation.set(0, 0, player.heading + Math.sin(sceneClock.t * 9) * 0.1);
    (mesh.material as MeshBasicMaterial).color.copy(paletteColour('ember-on-tank'));
  });

  return (
    <>
      <mesh ref={fishRef} geometry={playerGeometry} scale={0.85} visible={false}>
        <meshBasicMaterial vertexColors side={DoubleSide} />
      </mesh>
      <WireLine ref={linksRef} points={LINK_POINTS} width={3} colour={palette['ember-on-tank']} visible={false} />
    </>
  );
}
