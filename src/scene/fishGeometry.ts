import { BufferGeometry, Float32BufferAttribute } from 'three';

/**
 * A flat, low-poly fish facing +x: a two-facet body and a split tail. The upper
 * facets are full colour and the lower ones darker, which reads as flat shading.
 */
export function createFishGeometry(): BufferGeometry {
  const light = [1, 1, 1];
  const dark = [0.72, 0.72, 0.78];
  const triangles: { points: [number, number][]; shade: number[] }[] = [
    { points: [[1, 0], [0.1, 0.52], [-0.75, 0]], shade: light },
    { points: [[1, 0], [-0.75, 0], [0.05, -0.48]], shade: dark },
    { points: [[-0.7, 0], [-1.32, 0.46], [-1.12, 0]], shade: light },
    { points: [[-0.7, 0], [-1.12, 0], [-1.32, -0.46]], shade: dark },
  ];
  const positions: number[] = [];
  const colours: number[] = [];
  for (const triangle of triangles) {
    for (const [x, y] of triangle.points) {
      positions.push(x, y, 0);
      colours.push(...triangle.shade);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
  return geometry;
}
