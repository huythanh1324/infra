import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import type { ThemePref } from '../../workspace';

const ORDER: ThemePref[] = ['light', 'dark', 'system'];
const ICON = { light: Sun, dark: Moon, system: Monitor };
const LABEL = { light: 'Light', dark: 'Dark', system: 'System' };

/** Header button that cycles Light → Dark → System. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const Icon = ICON[theme];
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
  return (
    <button className="icon-btn" onClick={() => setTheme(next)} aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}`} title={`Theme: ${LABEL[theme]}`}>
      <Icon size={16} />
    </button>
  );
}

/** Three-way selector used on the Settings page. */
export function ThemeSelect() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="segmented" role="group" aria-label="Theme">
      {ORDER.map((t) => {
        const Icon = ICON[t];
        return (
          <button key={t} aria-pressed={theme === t} onClick={() => setTheme(t)}>
            <Icon size={14} /> {LABEL[t]}
          </button>
        );
      })}
    </div>
  );
}
