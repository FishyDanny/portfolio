import { useThree } from '@react-three/fiber';
import { forwardRef, useEffect, useImperativeHandle, useMemo } from 'react';
import type { InterleavedBuffer, InterleavedBufferAttribute } from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

interface WireLineProps {
  points: [number, number, number][];
  /** Width in screen pixels. */
  width: number;
  colour: string;
  transparent?: boolean;
  visible?: boolean;
}

/** A constant-width wire between points, drawn with three's fat-line shader. */
const WireLine = forwardRef<Line2, WireLineProps>(function WireLine({ points, width, colour, transparent = false, visible = true }, ref) {
  const size = useThree((s) => s.size);
  const line = useMemo(() => {
    const geometry = new LineGeometry();
    geometry.setPositions(points.flat());
    const material = new LineMaterial({ color: colour, linewidth: width, transparent, depthWrite: !transparent });
    const created = new Line2(geometry, material);
    created.computeLineDistances();
    created.visible = visible;
    // Wires that move or grow are rewritten in place, so their bounds go stale; never cull them.
    created.frustumCulled = false;
    return created;
    // The wire is built once; colour and position changes are applied imperatively each frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => line, [line]);

  useEffect(() => {
    line.material.resolution.set(size.width, size.height);
  }, [line, size]);

  useEffect(
    () => () => {
      line.geometry.dispose();
      line.material.dispose();
    },
    [line],
  );

  return <primitive object={line} />;
});

export default WireLine;

/**
 * Rewrites a wire's segments in place, without allocating new buffers. Each
 * segment is six numbers: start x, y, z then end x, y, z. Segments past the
 * buffer's size are dropped; unused ones collapse to nothing.
 */
export function writeSegments(line: Line2, segments: ArrayLike<number>, count: number): void {
  const start = line.geometry.attributes.instanceStart as InterleavedBufferAttribute | undefined;
  if (!start) return;
  const buffer = start.data as InterleavedBuffer;
  const array = buffer.array as Float32Array;
  const capacity = array.length / 6;
  const used = Math.min(count, capacity);
  for (let i = 0; i < used * 6; i++) array[i] = segments[i]!;
  array.fill(0, used * 6);
  buffer.needsUpdate = true;
  line.geometry.instanceCount = used;
}
