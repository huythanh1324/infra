/**
 * A lab is a small 3D scene where the learner places components and watches the effect.
 * Components sit in tiers from left to right; traffic flows from the first tier to the last.
 */
export type Shape =
  | 'users' | 'server' | 'db' | 'lb' | 'cache' | 'queue' | 'gpu' | 'cloud'
  | 'wall' | 'model' | 'doc' | 'pod' | 'disk' | 'eye' | 'tool' | 'chip' | 'router' | 'box';

export interface LabPart {
  id: string;
  label: string;
  shape: Shape;
  color: string;
  tier: number; // column, left to right; traffic flows across tiers
  max: number; // most the learner may place
  start: number; // how many are placed at the start
  fixed?: boolean; // cannot be added or removed (for example, the users)
  note: string; // one line shown in the palette
}

export type PartStatus = 'ok' | 'hot' | 'down';

export interface LabMetric {
  label: string;
  value: number;
  unit?: string;
  good: boolean;
}

export interface LabResult {
  metrics: LabMetric[];
  status?: Record<string, PartStatus>; // per part id; default ok
  flow: number; // 0..1 how busy the traffic animation is
  drop: number; // 0..1 share of packets that fail
  note: string; // what is happening, in one sentence
}

export interface LabSpec {
  title: string;
  intro: string;
  goal: string;
  parts: LabPart[];
  evaluate: (count: Record<string, number>) => LabResult;
  success: string;
}
