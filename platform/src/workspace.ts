import { useEffect, useState } from 'react';

/**
 * Personal workspace data kept in this browser: bookmarks, recently opened topics and display
 * preferences. Learning progress (lessons, quizzes, games, labs) stays in progress.ts.
 */
export type ThemePref = 'light' | 'dark' | 'system';

export interface Workspace {
  bookmarks: Record<string, number>; // module id -> time saved (ms)
  recent: { id: string; at: number }[]; // most recent first
  name: string;
  theme: ThemePref;
  reduceMotion: boolean;
  sidebarCollapsed: boolean;
  showXp: boolean;
}

const KEY = 'stackwise-workspace-v1';
export const THEME_KEY = 'stackwise-theme';
const RECENT_MAX = 20;

const empty: Workspace = {
  bookmarks: {},
  recent: [],
  name: '',
  theme: 'system',
  reduceMotion: false,
  sidebarCollapsed: false,
  showXp: false,
};

function load(): Workspace {
  try {
    const raw = localStorage.getItem(KEY);
    const theme = (localStorage.getItem(THEME_KEY) as ThemePref | null) ?? 'system';
    return { ...empty, ...(raw ? JSON.parse(raw) : {}), theme };
  } catch {
    return empty;
  }
}

let state: Workspace = load();
const listeners = new Set<(w: Workspace) => void>();

function save(next: Workspace) {
  state = next;
  try {
    const { theme, ...rest } = next;
    localStorage.setItem(KEY, JSON.stringify(rest));
    // the theme has its own key so the inline script in index.html can read it before React loads
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage may be blocked; changes then last for this visit only */
  }
  listeners.forEach((l) => l(next));
}

export function useWorkspace(): Workspace {
  const [w, setW] = useState(state);
  useEffect(() => {
    listeners.add(setW);
    return () => {
      listeners.delete(setW);
    };
  }, []);
  return w;
}

export const workspace = {
  get: () => state,
  toggleBookmark(id: string) {
    const bookmarks = { ...state.bookmarks };
    if (bookmarks[id]) delete bookmarks[id];
    else bookmarks[id] = Date.now();
    save({ ...state, bookmarks });
  },
  visit(id: string) {
    if (state.recent[0]?.id === id) return;
    const recent = [{ id, at: Date.now() }, ...state.recent.filter((r) => r.id !== id)].slice(0, RECENT_MAX);
    save({ ...state, recent });
  },
  set<K extends 'name' | 'theme' | 'reduceMotion' | 'sidebarCollapsed' | 'showXp'>(key: K, value: Workspace[K]) {
    save({ ...state, [key]: value });
  },
  clearHistory() {
    save({ ...state, recent: [] });
  },
  reset() {
    save({ ...empty, theme: state.theme });
  },
};

export function timeAgo(at: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} d ago`;
  return new Date(at).toLocaleDateString();
}
