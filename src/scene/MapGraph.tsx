import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  CircleGeometry,
  Color,
  type InstancedMesh,
  type InterleavedBuffer,
  type InterleavedBufferAttribute,
  type Mesh,
  type MeshBasicMaterial,
  Object3D,
  RingGeometry,
} from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import WireLine, { writeSegments } from './WireLine';
import { palette } from '../styles/palette';
import { heroEdges } from '../data/hero';
import { sceneClock } from './clock';
import { paletteColour } from './colours';
import { graphEdges, graphNodes, nodeById, type GraphEdge } from './graph';
import { lastFired } from './glow';

const NODE_RADIUS = 0.3;
/** Seconds a fired node keeps glowing. */
const GLOW_DECAY = 3.2;
/** Past this much glow a fired node's fill turns ember. */
const FILL_GLOW = 0.55;

const heroWires = graphEdges.filter((e) => e.heroIndex >= 0).sort((a, b) => a.heroIndex - b.heroIndex);
const otherWires = graphEdges.filter((e) => e.heroIndex < 0);
/** Only the hero pipeline's nodes ever fire, so only they need a halo and a changing fill. */
const heroNodeIds = [...new Set(heroEdges.flatMap((e) => [e.from, e.to]))];
const nodeIndex = new Map(graphNodes.map((n, i) => [n.id, i]));

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function segmentsOf(edges: GraphEdge[]): number[] {
  return edges.flatMap((edge) => {
    const a = nodeById.get(edge.from)!.position;
    const b = nodeById.get(edge.to)!.position;
    return [a.x, a.y, a.z, b.x, b.y, b.z];
  });
}

/** Every wire of one kind as a single fat-line draw, rather than one draw per wire. */
function useWires(edges: GraphEdge[], options: { colour: string; opacity?: number; perWireColour?: boolean }): LineSegments2 {
  const size = useThree((s) => s.size);
  const wires = useMemo(() => {
    const geometry = new LineSegmentsGeometry();
    geometry.setPositions(segmentsOf(edges));
    if (options.perWireColour) geometry.setColors(new Float32Array(edges.length * 6).fill(1));
    const transparent = options.opacity !== undefined;
    const material = new LineMaterial({
      color: options.perWireColour ? '#ffffff' : options.colour,
      linewidth: 2,
      transparent,
      opacity: options.opacity ?? 1,
      depthWrite: !transparent,
      vertexColors: options.perWireColour === true,
    });
    const created = new LineSegments2(geometry, material);
    created.frustumCulled = false;
    return created;
    // Built once from the fixed map; colours are rewritten in place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    wires.material.resolution.set(size.width, size.height);
  }, [wires, size]);
  useEffect(
    () => () => {
      wires.geometry.dispose();
      wires.material.dispose();
    },
    [wires],
  );
  return wires;
}

/** The faint wires between skills; nothing about them changes. */
function QuietWires() {
  const wires = useWires(otherWires, { colour: palette.line, opacity: 0.55 });
  return <primitive object={wires} />;
}

/**
 * The hero pipeline's wires turn violet as the signal passes each one, and a
 * short ember line runs along the wire carrying it.
 */
function PipelineWires() {
  const wires = useWires(heroWires, { colour: palette.line, perWireColour: true });
  const signalRef = useRef<Line2>(null);
  const segment = useMemo(() => new Float32Array(6), []);
  const shown = useRef(-2);

  useFrame(() => {
    const { firing } = sceneClock;
    if (firing.edgeIndex !== shown.current) {
      shown.current = firing.edgeIndex;
      const attribute = wires.geometry.attributes.instanceColorStart as InterleavedBufferAttribute;
      const buffer = attribute.data as InterleavedBuffer;
      const array = buffer.array as Float32Array;
      heroWires.forEach((edge, i) => {
        const lit = firing.edgeIndex === -1 || edge.heroIndex < firing.edgeIndex;
        const colour = paletteColour(lit ? 'violet' : 'line');
        for (const offset of [0, 3]) colour.toArray(array, i * 6 + offset);
      });
      buffer.needsUpdate = true;
    }

    const signal = signalRef.current;
    if (!signal) return;
    signal.visible = firing.edgeIndex >= 0;
    if (firing.edgeIndex < 0) return;
    const edge = heroEdges[firing.edgeIndex]!;
    const a = nodeById.get(edge.from)!.position;
    const b = nodeById.get(edge.to)!.position;
    const k = easeInOut(firing.t);
    segment[0] = a.x;
    segment[1] = a.y;
    segment[2] = a.z + 0.01;
    segment[3] = a.x + (b.x - a.x) * k;
    segment[4] = a.y + (b.y - a.y) * k;
    segment[5] = a.z + 0.01;
    writeSegments(signal, segment, 1);
  });

  const start = nodeById.get(heroEdges[0]!.from)!.position;
  return (
    <>
      <primitive object={wires} />
      <WireLine ref={signalRef} points={[[start.x, start.y, start.z], [start.x, start.y, start.z]]} width={3} colour={palette.ember} visible={false} />
    </>
  );
}

/** Every node is one disc, one ring and one port, each drawn once for all nodes. */
function Nodes() {
  const fillRef = useRef<InstancedMesh>(null);
  const ringRef = useRef<InstancedMesh>(null);
  const portRef = useRef<InstancedMesh>(null);
  const haloRefs = useRef<(Mesh | null)[]>([]);
  const lit = useRef(new Map<string, boolean>());
  const geometries = useMemo(
    () => ({
      fill: new CircleGeometry(NODE_RADIUS, 32),
      ring: new RingGeometry(NODE_RADIUS, NODE_RADIUS + 0.09, 40),
      port: new CircleGeometry(0.1, 16),
      halo: new CircleGeometry(NODE_RADIUS * 2.6, 40),
    }),
    [],
  );

  useLayoutEffect(() => {
    const dummy = new Object3D();
    const paper = paletteColour('paper');
    graphNodes.forEach((node, i) => {
      const { x, y, z } = node.position;
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      fillRef.current!.setMatrixAt(i, dummy.matrix);
      fillRef.current!.setColorAt(i, paper);
      dummy.position.set(x, y, z + 0.005);
      dummy.updateMatrix();
      ringRef.current!.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x + NODE_RADIUS + 0.06, y, z + 0.01);
      dummy.updateMatrix();
      portRef.current!.setMatrixAt(i, dummy.matrix);
    });
    for (const mesh of [fillRef.current!, ringRef.current!, portRef.current!]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    if (fillRef.current!.instanceColor) fillRef.current!.instanceColor.needsUpdate = true;
    return () => {
      for (const geometry of Object.values(geometries)) geometry.dispose();
    };
  }, [geometries]);

  useFrame(() => {
    const fill = fillRef.current;
    if (!fill) return;
    const { t } = sceneClock;
    let changed = false;
    heroNodeIds.forEach((id, h) => {
      const fired = lastFired.get(id);
      const glow = fired === undefined ? 0 : Math.max(0, 1 - (t - fired) / GLOW_DECAY);
      const halo = haloRefs.current[h];
      if (halo) {
        // A see-through halo still costs a draw, so it is hidden while it has nothing to show.
        halo.visible = glow > 0;
        if (glow > 0) {
          (halo.material as MeshBasicMaterial).opacity = 0.22 * glow;
          halo.scale.setScalar(0.6 + 0.6 * glow);
        }
      }
      const on = glow > FILL_GLOW;
      if (lit.current.get(id) !== on) {
        lit.current.set(id, on);
        fill.setColorAt(nodeIndex.get(id)!, paletteColour(on ? 'ember' : 'paper'));
        changed = true;
      }
    });
    if (changed && fill.instanceColor) fill.instanceColor.needsUpdate = true;
  });

  const count = graphNodes.length;
  const violet = useMemo(() => new Color(palette.violet), []);
  return (
    <>
      {heroNodeIds.map((id, h) => {
        const { x, y, z } = nodeById.get(id)!.position;
        return (
          <mesh
            key={id}
            ref={(mesh) => {
              haloRefs.current[h] = mesh;
            }}
            geometry={geometries.halo}
            position={[x, y, z - 0.02]}
            visible={false}
            renderOrder={1}
          >
            <meshBasicMaterial color={palette.ember} transparent opacity={0} depthWrite={false} />
          </mesh>
        );
      })}
      <instancedMesh ref={fillRef} args={[geometries.fill, undefined, count]} renderOrder={2}>
        <meshBasicMaterial transparent />
      </instancedMesh>
      <instancedMesh ref={ringRef} args={[geometries.ring, undefined, count]} renderOrder={3}>
        <meshBasicMaterial color={violet} transparent />
      </instancedMesh>
      <instancedMesh ref={portRef} args={[geometries.port, undefined, count]} renderOrder={4}>
        <meshBasicMaterial color={violet} transparent />
      </instancedMesh>
    </>
  );
}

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
      <QuietWires />
      <PipelineWires />
      <Nodes />
    </group>
  );
}
