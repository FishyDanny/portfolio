import { describe, expect, it } from 'vitest';
import { heroEdges } from '../../src/data/hero';
import { EDGE_SECONDS, REST_SECONDS } from '../../src/scene/firing';

describe('firing rhythm', () => {
  it('never lights more than three nodes a second', () => {
    const secondsPerFlash = EDGE_SECONDS + REST_SECONDS / heroEdges.length;
    expect(secondsPerFlash).toBeGreaterThanOrEqual(0.34);
  });
});
