import type { LearningPath, Module, Track } from './types';
import { track1 } from './track1';
import { track2 } from './track2';
import { track3 } from './track3';
import { track4 } from './track4';
import { track5 } from './track5';
import { track6 } from './track6';

export const TRACKS: Track[] = [track1, track2, track3, track4, track5, track6];

export const ALL_MODULES: { module: Module; track: Track }[] = TRACKS.flatMap((track) =>
  track.modules.map((module) => ({ module, track })),
);

export function findModule(id: string) {
  return ALL_MODULES.find((m) => m.module.id === id || m.module.slug === id);
}

export function findTrack(slug: string) {
  return TRACKS.find((t) => t.slug === slug || String(t.id) === slug);
}

export const PATHS: LearningPath[] = [
  { slug: 'infra-engineer', title: 'Infrastructure engineer', forWho: 'New to tech and aiming for an infrastructure job', modules: ['1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2'] },
  { slug: 'containers-to-kubernetes', title: 'Containers to Kubernetes', forWho: 'Developers moving into platform work', modules: ['1.2', '1.3', '2.2', '2.3', '2.5', '3.1'] },
  { slug: 'ai-app-builder', title: 'AI application builder', forWho: 'Developers building with LLMs', modules: ['4.1', '5.1', '5.2', '5.3', '5.4', '6.3', '6.5'] },
  { slug: 'ml-engineer', title: 'ML engineer', forWho: 'People with a data and Python background', modules: ['4.2', '4.3', '4.4', '4.5', '5.5', '6.2', '6.4'] },
  { slug: 'ai-infra-engineer', title: 'AI infrastructure engineer', forWho: 'Infrastructure engineers moving into AI', modules: ['2.3', '4.5', '5.1', '6.1', '6.2', '6.3', '6.4'] },
];
