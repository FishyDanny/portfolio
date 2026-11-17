import { useFrame } from '@react-three/fiber';
import { memo, useMemo, useRef } from 'react';
import { CircleGeometry, Color, type Group, type Mesh, type MeshBasicMaterial, RingGeometry } from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';
import type { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import WireLine from './WireLine';
import { palette } from '../styles/palette';
import { heroEdges } from '../data/hero';
import { sceneClock } from './clock';
import { groundColour, paletteColour } from './colours';
import { graphEdges, graphNodes, nodeById, type GraphEdge, type GraphNode } from './graph';
import { getSceneState, sceneIsStill } from './store';

const NODE_RADIUS = 0.3;
const fillGeometry = new CircleGeometry(NODE_RADIUS, 32);
const ringGeometry = new RingGeometry(NODE_RADIUS, NODE_RADIUS + 0.09, 40);
const portGeometry = new CircleGeometry(0.1, 16);
const haloGeometry = new CircleGeometry(NODE_RADIUS * 2.6, 40);
const focusGeometry = new RingGeometry(NODE_RADIUS + 0.22, NODE_RADIUS + 0.3, 48);

/** Seconds a fired node keeps glowing. */
const GLOW_DECAY = 3.2;

import { lastFired } from './glow';

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function Edge({ edge }: { edge: GraphEdge }) {
  const a = nodeById.get(edge.from)!.position;
  const b = nodeById.get(edge.to)!.position;
  const lineRef = useRef<Line2>(null);
  const signalRef = useRef<Line2>(null);
  const colour = useMemo(() => new Color(), []);
  const points = useMemo<[number, number, number][]>(() => [
    [a.x, a.y, a.z],
    [b.x, b.y, b.z],
  ], [a, b]);

  useFrame(() => {
    const line = lineRef.current;
    if (!line) return;
    const { ground, firing } = sceneClock;
    const material = line.material as LineMaterial;
    if (edge.heroIndex >= 0 && (firing.edgeIndex === -1 || edge.heroIndex < firing.edgeIndex)) {
      groundColour(colour, 'violet', 'violet-on-tank', ground);
    } else {
      groundColour(colour, 'line', 'tank-line', ground);
    }
    material.color.copy(colour);
    if (edge.heroIndex < 0) {
      material.opacity = sceneClock.reveal * 0.55;
      line.visible = sceneClock.reveal > 0.01;
    }

    const signal = signalRef.current;
    if (!signal) return;
    const active = edge.heroIndex >= 0 && edge.heroIndex === firing.edgeIndex;
    signal.visible = active;
    if (active) {
      const k = easeInOut(firing.t);
      signal.geometry.setPositions([a.x, a.y, a.z + 0.01, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + 0.01]);
      (signal.material as LineMaterial).color.copy(paletteColour(ground > 0.5 ? 'ember-on-tank' : 'ember'));
    }
  });

  return (
    <>
      <WireLine ref={lineRef} points={points} width={2} colour={palette.line} transparent={edge.heroIndex < 0} />
      {edge.heroIndex >= 0 && <WireLine ref={signalRef} points={points} width={3} colour={palette.ember} visible={false} />}
    </>
  );
}

const Node = memo(function Node({ node }: { node: GraphNode }) {
  const groupRef = useRef<Group>(null);
  const fillRef = useRef<Mesh>(null);
  const ringRef = useRef<Mesh>(null);
  const portRef = useRef<Mesh>(null);
  const haloRef = useRef<Mesh>(null);
  const focusRef = useRef<Mesh>(null);
  const colour = useMemo(() => new Color(), []);
  const { x, y, z } = node.position;

  useFrame(() => {
    const { ground, t, reveal } = sceneClock;
    const fill = fillRef.current?.material as MeshBasicMaterial | undefined;
    const ring = ringRef.current?.material as MeshBasicMaterial | undefined;
    const port = portRef.current?.material as MeshBasicMaterial | undefined;
    const halo = haloRef.current?.material as MeshBasicMaterial | undefined;
    const focusMesh = focusRef.current;
    if (!groupRef.current || !fill || !ring || !port || !halo || !focusMesh) return;

    const shown = node.inHero ? 1 : reveal;
    groupRef.current.visible = shown > 0.01;
    fill.opacity = shown;
    ring.opacity = shown;
    port.opacity = shown;

    const fired = lastFired.get(node.id);
    const glow = fired === undefined ? 0 : Math.max(0, 1 - (t - fired) / GLOW_DECAY);
    groundColour(colour, 'paper', 'tank', ground);
    fill.color.copy(colour).lerp(paletteColour(ground > 0.5 ? 'ember-on-tank' : 'ember'), glow > 0.55 ? 1 : 0);
    groundColour(ring.color, 'violet', 'violet-on-tank', ground);
    if (node.cluster !== null && node.cluster === sceneClock.activeCluster) ring.color.copy(paletteColour('ember-on-tank'));
    port.color.copy(ring.color);
    halo.color.copy(paletteColour('ember'));
    halo.opacity = 0.22 * glow * shown;
    haloRef.current!.scale.setScalar(0.6 + 0.6 * glow);

    const focused = getSceneState().focusedSkillId === node.id;
    focusMesh.visible = focused;
    if (focused) {
      (focusMesh.material as MeshBasicMaterial).color.copy(paletteColour(ground > 0.5 ? 'ember-on-tank' : 'ember'));
      focusMesh.scale.setScalar(sceneIsStill() ? 1 : 1 + 0.06 * Math.sin(t * 2.4));
    }
  });

  return (
    <group ref={groupRef} position={[x, y, z]}>
      <mesh ref={haloRef} geometry={haloGeometry} position={[0, 0, -0.02]}>
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={fillRef} geometry={fillGeometry}>
        <meshBasicMaterial transparent />
      </mesh>
      <mesh ref={ringRef} geometry={ringGeometry} position={[0, 0, 0.005]}>
        <meshBasicMaterial transparent />
      </mesh>
      <mesh ref={portRef} geometry={portGeometry} position={[NODE_RADIUS + 0.06, 0, 0.01]}>
        <meshBasicMaterial transparent />
      </mesh>
      <mesh ref={focusRef} geometry={focusGeometry} position={[0, 0, 0.01]} visible={false}>
        <meshBasicMaterial />
      </mesh>
    </group>
  );
});

/** Records which nodes have just received a signal, so they glow. */
function FiringWatcher() {
  const previous = useRef({ edgeIndex: -2, cycle: -1 });
  useFrame(() => {
    const { firing, t } = sceneClock;
    const before = previous.current;
    if (firing.edgeIndex !== before.edgeIndex || firing.cycle !== before.cycle) {
      if (before.edgeIndex >= 0) lastFired.set(heroEdges[before.edgeIndex]!.to, t);
      if (firing.edgeIndex >= 0) {
        const source = heroEdges[firing.edgeIndex]!.from;
        if ((lastFired.get(source) ?? -Infinity) < t - 1) lastFired.set(source, t);
      }
      previous.current = { edgeIndex: firing.edgeIndex, cycle: firing.cycle };
    }
  });
  return null;
}

export default function MapGraph() {
  return (
    <group>
      <FiringWatcher />
      {graphEdges.map((edge) => (
        <Edge key={`${edge.from}-${edge.to}`} edge={edge} />
      ))}
      {graphNodes.map((node) => (
        <Node key={node.id} node={node} />
      ))}
    </group>
  );
}
