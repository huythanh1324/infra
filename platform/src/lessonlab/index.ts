import type { ChapterLab } from './types';
import { ch01 } from './ch01';
import { ch02 } from './ch02';
import { ch03 } from './ch03';
import { ch04 } from './ch04';
import { ch05 } from './ch05';
import { ch06 } from './ch06';
import { ch07 } from './ch07';

/** Lesson labs by book and chapter: an interactive scene for each beat of the lesson that teaches something new. */
export const LESSON_LABS: Record<string, Record<number, ChapterLab>> = {
  'inside-the-machine': { 1: ch01, 2: ch02, 3: ch03, 4: ch04, 5: ch05, 6: ch06, 7: ch07 },
};

/** The beats after the teaching: the summary and the practice questions. There the topic's 3D lab takes over. */
const AFTER = new Set(['wrap', 'final1', 'final2', 'finish']);
export const BUILD = 'build';

/**
 * Which scene to show while a beat plays: the beat's own scene, or the last one before it (a quick check keeps the
 * picture it asks about), or the first one (title cards). After the teaching, the 3D lab when the topic has one.
 */
export function sceneFor(lab: ChapterLab, beat: string | undefined, hasBuild: boolean): string {
  const keys = Object.keys(lab.scenes);
  if (!beat) return keys[0];
  if (AFTER.has(beat) && hasBuild) return BUILD;
  if (lab.scenes[beat]) return beat;
  const at = lab.beats.indexOf(beat);
  for (let i = at - 1; i >= 0; i--) if (lab.scenes[lab.beats[i]]) return lab.beats[i];
  return keys[0];
}
