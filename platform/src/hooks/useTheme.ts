import { useEffect, useState } from 'react';
import { useWorkspace, workspace, type ThemePref } from '../workspace';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function resolveTheme(pref: ThemePref): 'light' | 'dark' {
  if (pref === 'system') return media().matches ? 'dark' : 'light';
  return pref;
}

/** Keeps <html data-theme> in step with the saved preference and, for "system", with the OS. */
export function useThemeSync() {
  const { theme, reduceMotion } = useWorkspace();
  useEffect(() => {
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(theme);
    };
    apply();
    if (theme !== 'system') return;
    const m = media();
    m.addEventListener('change', apply);
    return () => m.removeEventListener('change', apply);
  }, [theme]);
  useEffect(() => {
    if (reduceMotion) document.documentElement.dataset.motion = 'reduce';
    else delete document.documentElement.dataset.motion;
  }, [reduceMotion]);
}

export function useTheme() {
  const { theme } = useWorkspace();
  const [resolved, setResolved] = useState(() => resolveTheme(theme));
  useEffect(() => {
    setResolved(resolveTheme(theme));
    const m = media();
    const on = () => setResolved(resolveTheme(theme));
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [theme]);
  return { theme, resolved, setTheme: (t: ThemePref) => workspace.set('theme', t) };
}
