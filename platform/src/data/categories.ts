import { TRACKS } from './curriculum';
import type { LevelId, Module, Track } from './types';

/**
 * Learning categories group the tracks for navigation and filtering.
 * Software Engineering is in the redesign proposal but has no tracks yet, so it is not listed.
 */
export interface Category {
  slug: string;
  title: string;
  blurb: string;
  tracks: number[];
}

export const CATEGORIES: Category[] = [
  { slug: 'infrastructure', title: 'Infrastructure', blurb: 'Linux, networking, operations, reliability and security.', tracks: [1, 3] },
  { slug: 'ai-engineering', title: 'AI Engineering', blurb: 'ML foundations, LLMs, RAG, agents and AI infrastructure.', tracks: [4, 5, 6, 9] },
  { slug: 'cloud-computing', title: 'Cloud Computing', blurb: 'Containers, Kubernetes, cloud platforms and Azure.', tracks: [2, 7] },
  { slug: 'system-design', title: 'System Design', blurb: 'Designing identity, data, continuity and infrastructure solutions.', tracks: [8] },
];

export function categoryOf(track: Track): Category | undefined {
  return CATEGORIES.find((c) => c.tracks.includes(track.id));
}

export function findCategory(slug: string | null | undefined) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function categoryTracks(c: Category): Track[] {
  return TRACKS.filter((t) => c.tracks.includes(t.id));
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** Minutes to read one level's lesson and quiz, at about 200 words a minute (at least 1). */
export function readingMinutes(module: Module, level: LevelId) {
  const l = module.levels[level];
  const n = words(l.topics) + l.points.reduce((s, p) => s + words(p), 0) + l.quiz.reduce((s, q) => s + words(q.q) + words(q.options.join(' ')) + words(q.why), 0);
  return Math.max(1, Math.round(n / 200));
}

/** Rough time for the whole topic page at one level: reading, the 3D lab and the game. */
export function topicMinutes(module: Module, level: LevelId) {
  return readingMinutes(module, level) + 8;
}
