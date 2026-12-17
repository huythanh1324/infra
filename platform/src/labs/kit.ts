import type { LabMetric, LabPart, PartStatus, Shape } from './types';

/** Shared colours so the same kind of thing looks the same in every lab. */
export const C: Record<Shape, string> = {
  users: '#6b7a99', server: '#4f86c6', db: '#e0a63b', lb: '#8e6cc9', cache: '#e2574c', queue: '#3fa796',
  gpu: '#55657a', cloud: '#8fb8e3', wall: '#c8553d', model: '#d6457a', doc: '#d9b061', pod: '#4fae8c',
  disk: '#7d8ca3', eye: '#3c9fb5', tool: '#e08a3c', chip: '#6a5acd', router: '#58a0b8', box: '#9a8f80',
};

export function part(
  id: string, label: string, shape: Shape, tier: number, start: number, max: number, note: string,
  extra: Partial<LabPart> = {},
): LabPart {
  return { id, label, shape, color: C[shape], tier, start, max, note, ...extra };
}

export const fixed = (id: string, label: string, shape: Shape, tier: number, note: string, n = 1): LabPart =>
  part(id, label, shape, tier, n, n, note, { fixed: true });

export const metric = (label: string, value: number, unit: string | undefined, good: boolean): LabMetric => ({
  label, value: Math.round(value * 100) / 100, unit, good,
});

export const hot = (cond: boolean): PartStatus => (cond ? 'hot' : 'ok');
export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
