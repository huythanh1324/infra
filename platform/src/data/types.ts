export type LevelId = 'beginner' | 'intermediate' | 'advanced';

export const LEVELS: { id: LevelId; label: string; blurb: string }[] = [
  { id: 'beginner', label: 'Beginner', blurb: 'No prior experience. Concepts, vocabulary and guided steps.' },
  { id: 'intermediate', label: 'Intermediate', blurb: 'You can use the tools. Real configs, trade-offs and troubleshooting.' },
  { id: 'advanced', label: 'Advanced', blurb: 'You design and run systems. Scale, internals and production failures.' },
];

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number; // index into options
  why: string;
}

export interface LevelLesson {
  topics: string; // the curriculum line for this level
  points: string[]; // key ideas, 2-4 short bullets
  quiz: QuizQuestion[]; // 2 questions per level
}

/* ---------- Game specs: five reusable game types ---------- */

export interface QuickFireGame {
  type: 'quickfire';
  title: string;
  intro: string;
  pairs: { term: string; meaning: string }[];
}

export interface BuildGame {
  type: 'build';
  title: string;
  intro: string;
  steps: string[]; // correct order
  distractors: string[]; // pieces that do not belong
  success: string;
}

export interface FixGame {
  type: 'fix';
  title: string;
  intro: string; // the incident
  clues: { label: string; detail: string }[];
  causes: string[];
  answer: number; // index into causes
  explain: string;
}

export interface SimParam {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  start: number;
  unit?: string;
}

export interface SimOutput {
  label: string;
  value: number;
  unit?: string;
  good: boolean;
}

export interface SimulateGame {
  type: 'simulate';
  title: string;
  intro: string;
  goal: string;
  params: SimParam[];
  run: (p: Record<string, number>) => SimOutput[]; // the game is won when every output is good
  success: string;
}

export interface TerminalTask {
  prompt: string; // what the player must do
  accept: RegExp; // a command matching this passes
  output: string; // what the fake terminal prints
  hint: string;
}

export interface TerminalGame {
  type: 'terminal';
  title: string;
  intro: string;
  tasks: TerminalTask[];
  success: string;
}

export type GameSpec = QuickFireGame | BuildGame | FixGame | SimulateGame | TerminalGame;

export interface Module {
  id: string; // e.g. "2.3"
  slug: string;
  title: string;
  summary: string;
  /** Exam study-guide skill areas this module covers (certification tracks only). */
  skills?: string[];
  levels: Record<LevelId, LevelLesson>;
  game: GameSpec;
  /** Animated, narrated lessons (Papermorph books in /papermorph/site) that teach this topic. */
  lessons?: BookLessonRef[];
}

export interface BookLessonRef {
  book: string; // folder in papermorph/site, e.g. "inside-the-machine"
  chapter: number;
}

export interface ExamInfo {
  code: string; // e.g. "AZ-900"
  name: string;
  url: string; // official study guide
  asOf: string; // date of the skills outline the track follows
  note?: string;
}

export interface Track {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  color: string;
  exam?: ExamInfo;
  modules: Module[];
}

export interface LearningPath {
  slug: string;
  title: string;
  forWho: string;
  modules: string[]; // module ids
}
