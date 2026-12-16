import { describe, expect, it } from 'vitest';
import { ALL_MODULES } from '../data/curriculum';
import { LABS } from '../labs';
import type { LabSpec } from '../labs/types';

/** Search every placement the learner could make and return one that meets the goal, if any. */
function findSolution(spec: LabSpec): Record<string, number> | null {
  const free = spec.parts.filter((p) => !p.fixed);
  const base = Object.fromEntries(spec.parts.map((p) => [p.id, p.start]));
  const walk = (i: number, acc: Record<string, number>): Record<string, number> | null => {
    if (i === free.length) return spec.evaluate(acc).metrics.every((m) => m.good) ? acc : null;
    for (let n = 0; n <= free[i].max; n++) {
      const hit = walk(i + 1, { ...acc, [free[i].id]: n });
      if (hit) return hit;
    }
    return null;
  };
  return walk(0, base);
}

describe('3D labs', () => {
  it('every module has a lab', () => {
    for (const { module } of ALL_MODULES) expect(LABS[module.id], module.id).toBeTruthy();
  });

  for (const [id, spec] of Object.entries(LABS)) {
    it(`${id} ${spec.title}: starts unsolved and can be solved`, () => {
      const start = Object.fromEntries(spec.parts.map((p) => [p.id, p.start]));
      const r = spec.evaluate(start);
      expect(r.metrics.every((m) => m.good), 'the starting setup should not already meet the goal').toBe(false);
      for (const p of spec.parts) expect(p.start, p.id).toBeLessThanOrEqual(p.max);
      expect(findSolution(spec), 'no placement meets the goal').not.toBeNull();
    });
  }
});
