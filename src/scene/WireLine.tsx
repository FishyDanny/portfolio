import { useThree } from '@react-three/fiber';
import { forwardRef, useEffect, useImperativeHandle, useMemo } from 'react';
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
