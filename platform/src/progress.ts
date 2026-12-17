import { useEffect, useState } from 'react';
import type { LevelId } from './data/types';

/** Progress is stored in the browser only (localStorage). No accounts in this draft. */
export interface Progress {
  lessons: Record<string, boolean>; // "2.3:beginner" -> lesson read
  quizzes: Record<string, number>; // "2.3:beginner" -> best score (0-2)
  games: Record<string, number>; // "2.3" -> best game score
  labs: Record<string, boolean>; // "2.3" -> lab goal reached
  xp: number;
  level: LevelId;
}

const KEY = 'stackwise-progress-v1';
const empty: Progress = { lessons: {}, quizzes: {}, games: {}, labs: {}, xp: 0, level: 'beginner' };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

let state: Progress = load();
const listeners = new Set<(p: Progress) => void>();

function save(next: Progress) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage may be blocked; progress then lasts for this visit only */
  }
  listeners.forEach((l) => l(next));
}

export function useProgress(): Progress {
  const [p, setP] = useState(state);
  useEffect(() => {
    listeners.add(setP);
    return () => {
      listeners.delete(setP);
    };
  }, []);
  return p;
}

export const progress = {
  get: () => state,
  markLesson(key: string) {
    if (state.lessons[key]) return;
    save({ ...state, lessons: { ...state.lessons, [key]: true }, xp: state.xp + 10 });
  },
  /** Marks a topic's lesson read (all three stored levels). */
  markTopicRead(moduleId: string) {
    const keys = LEVEL_IDS.map((l) => `${moduleId}:${l}`).filter((k) => !state.lessons[k]);
    if (!keys.length) return;
    save({ ...state, lessons: { ...state.lessons, ...Object.fromEntries(keys.map((k) => [k, true])) }, xp: state.xp + 10 * keys.length });
  },
  recordQuiz(key: string, score: number) {
    const prev = state.quizzes[key] ?? -1;
    if (score <= prev) return;
    save({ ...state, quizzes: { ...state.quizzes, [key]: score }, xp: state.xp + (score - Math.max(prev, 0)) * 15 });
  },
  recordGame(moduleId: string, score: number) {
    const prev = state.games[moduleId] ?? 0;
    if (score <= prev) return;
    save({ ...state, games: { ...state.games, [moduleId]: score }, xp: state.xp + Math.round((Math.min(score, 160) - Math.min(prev, 160)) / 4) });
  },
  recordLab(moduleId: string) {
    if (state.labs[moduleId]) return;
    save({ ...state, labs: { ...state.labs, [moduleId]: true }, xp: state.xp + 25 });
  },
  reset() {
    save(empty);
  },
};

const LEVEL_IDS: LevelId[] = ['beginner', 'intermediate', 'advanced'];

/**
 * Each topic is one lesson and one quiz. The content is still stored per level, so reading the lesson
 * marks all three level lessons, and the quiz score is the sum of the per-level best scores.
 */
export function lessonRead(p: Progress, moduleId: string) {
  return LEVEL_IDS.every((l) => p.lessons[`${moduleId}:${l}`]);
}

export function quizBest(p: Progress, moduleId: string) {
  return LEVEL_IDS.reduce((s, l) => s + Math.max(0, p.quizzes[`${moduleId}:${l}`] ?? 0), 0);
}

/** The topic quiz is passed with at least half of its questions right. */
export function quizPassed(p: Progress, moduleId: string, total: number) {
  return quizBest(p, moduleId) >= Math.ceil(total / 2);
}

export const QUIZ_SIZE = 6; // two questions from each stored level

export function moduleProgress(p: Progress, moduleId: string) {
  const done = (lessonRead(p, moduleId) ? 1 : 0) + (quizPassed(p, moduleId, QUIZ_SIZE) ? 1 : 0) + (p.games[moduleId] ? 1 : 0) + (p.labs[moduleId] ? 1 : 0);
  return done / 4; // the lesson, the quiz, the game and the lab
}

export const RANKS = [
  { xp: 0, name: 'Curious' },
  { xp: 100, name: 'Apprentice' },
  { xp: 300, name: 'Practitioner' },
  { xp: 700, name: 'Engineer' },
  { xp: 1200, name: 'Architect' },
  { xp: 2000, name: 'Principal' },
];

export function rankFor(xp: number) {
  let current = RANKS[0];
  let next: (typeof RANKS)[number] | undefined;
  for (const r of RANKS) {
    if (xp >= r.xp) current = r;
    else {
      next = r;
      break;
    }
  }
  return { current, next };
}
