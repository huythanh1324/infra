import { useEffect, useState } from 'react';

export interface TocItem {
  id: string;
  label: string;
}

/** Sticky on-this-page list that highlights the section in view, plus a reading progress bar. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    // the active section is the last one whose top has scrolled past the sticky header
    const on = () => {
      let current = items[0]?.id;
      for (const i of items) {
        const el = document.getElementById(i.id);
        if (el && el.getBoundingClientRect().top < 160) current = i.id;
      }
      const h = document.documentElement;
      if (h.scrollTop + h.clientHeight >= h.scrollHeight - 4) current = items[items.length - 1]?.id;
      setActive(current);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [items]);
  return (
    <nav className="toc" aria-label="On this page">
      <div className="toc-title">On this page</div>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={active === i.id ? 'active' : ''}
              aria-current={active === i.id ? 'location' : undefined}
              onClick={(e) => {
                // the app uses hash routing, so scroll instead of changing the URL hash
                e.preventDefault();
                document.getElementById(i.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setActive(i.id);
              }}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function ReadingProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setPct(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, []);
  return <div className="reading-progress" style={{ transform: `scaleX(${pct})` }} aria-hidden />;
}
