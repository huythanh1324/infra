import type { ComponentType } from 'react';

/** One interactive picture of the idea a lesson beat explains. */
export interface LessonScene {
  title: string;
  /** what to try, one sentence */
  try: string;
  Scene: ComponentType;
}

/** The lab for one lesson: its beats in play order, and a scene for each beat that teaches something new. */
export interface ChapterLab {
  beats: string[];
  scenes: Record<string, LessonScene>;
}
