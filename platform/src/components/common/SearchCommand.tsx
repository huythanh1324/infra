import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Compass, CornerDownLeft, FolderTree, Route as RouteIcon, Search } from 'lucide-react';
import { ALL_MODULES, PATHS, TRACKS } from '../../data/curriculum';
import { NAV_PAGES } from '../layout/nav';

const OPEN_EVENT = 'stackwise:open-search';
export const openSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

interface Item {
  group: string;
  label: string;
  sub?: string;
  to: string;
  icon: typeof Search;
  hay: string;
}

const ITEMS: Item[] = [
  ...NAV_PAGES.map((p) => ({ group: 'Pages', label: p.label, to: p.to, icon: p.icon, hay: p.label.toLowerCase() })),
  ...ALL_MODULES.map(({ module, track }) => ({
    group: 'Topics',
    label: `${module.id} ${module.title}`,
    sub: track.title,
    to: `/module/${module.id}`,
    icon: BookOpen,
    hay: [module.id, module.title, module.summary, track.title, ...(module.skills ?? []), ...Object.values(module.levels).map((l) => l.topics)].join(' ').toLowerCase(),
  })),
  ...TRACKS.map((t) => ({ group: 'Tracks', label: t.title, sub: t.exam?.code, to: `/track/${t.slug}`, icon: FolderTree, hay: `${t.title} ${t.tagline} ${t.exam?.code ?? ''}`.toLowerCase() })),
  ...PATHS.map((p) => ({ group: 'Learning paths', label: p.title, sub: `${p.modules.length} topics`, to: `/paths/${p.slug}`, icon: RouteIcon, hay: `${p.title} ${p.forWho}`.toLowerCase() })),
];

/** Scores an item: title matches rank above matches in the description. */
export function searchItems(query: string, limit = 40): Item[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return ITEMS.filter((i) => i.group === 'Pages');
  return ITEMS.map((i) => {
    const label = i.label.toLowerCase();
    let score = 0;
    for (const t of terms) {
      if (label.includes(t)) score += label.startsWith(t) || label.includes(` ${t}`) ? 3 : 2;
      else if (i.hay.includes(t)) score += 1;
      else return { i, score: 0 };
    }
    return { i, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.i)
    // keep each group together, ordered by its best match
    .reduce<Item[][]>((groups, item) => {
      const g = groups.find((x) => x[0].group === item.group);
      if (g) g.push(item);
      else groups.push([item]);
      return groups;
    }, [])
    .flat();
}

export function SearchCommand() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === '/' && !/input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? '')) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      setQ('');
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    } else if (lastFocus.current instanceof HTMLElement) {
      lastFocus.current.focus();
    }
  }, [open]);

  const results = useMemo(() => searchItems(q), [q]);
  useEffect(() => setSel(0), [q]);

  if (!open) return null;

  const go = (item?: Item) => {
    if (!item) return;
    setOpen(false);
    navigate(item.to);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSel((s) => Math.min(results.length - 1, s + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[sel]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Tab') {
      e.preventDefault(); // keep focus inside the dialog
    }
  };

  let lastGroup = '';
  return (
    <>
      <div className="overlay" onClick={() => setOpen(false)} />
      <div className="dialog" role="dialog" aria-modal="true" aria-label="Search" onKeyDown={onKeyDown}>
        <div className="cmd-input">
          <Search size={16} aria-hidden />
          <input
            ref={inputRef}
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search topics, technologies and concepts…"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-results"
            aria-activedescendant={results[sel] ? `cmd-${sel}` : undefined}
            aria-label="Search"
          />
          <kbd>Esc</kbd>
        </div>
        <div className="cmd-list" id="cmd-results" role="listbox">
          {results.length === 0 && (
            <div className="empty" style={{ border: 0 }}>
              <div className="empty-icon"><Compass size={18} /></div>
              <h3>No results for “{q}”</h3>
              <p>Try a broader term such as “network”, “kubernetes” or “RAG”.</p>
            </div>
          )}
          {results.map((r, i) => {
            const head = r.group !== lastGroup ? (lastGroup = r.group) : null;
            const Icon = r.icon;
            return (
              <div key={r.to + r.label}>
                {head && <div className="cmd-group">{head}</div>}
                <div
                  id={`cmd-${i}`}
                  role="option"
                  aria-selected={i === sel}
                  className="cmd-item"
                  onMouseMove={() => setSel(i)}
                  onClick={() => go(r)}
                >
                  <Icon size={15} aria-hidden />
                  <span>{r.label}</span>
                  {r.sub && <span className="cmd-item-sub">{r.sub}</span>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="cmd-foot">
          <span><kbd>↑</kbd> <kbd>↓</kbd> to move</span>
          <span><kbd><CornerDownLeft size={10} /></kbd> to open</span>
          <span><kbd>Ctrl</kbd> <kbd>K</kbd> to toggle</span>
        </div>
      </div>
    </>
  );
}
