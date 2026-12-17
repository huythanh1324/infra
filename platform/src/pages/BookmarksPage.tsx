import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Search, SearchX } from 'lucide-react';
import { findModule } from '../data/curriculum';
import { CATEGORIES, categoryOf } from '../data/categories';
import { TopicCard } from '../components/learning/TopicCard';
import { EmptyState } from '../components/common/EmptyState';
import { useWorkspace } from '../workspace';

export function BookmarksPage() {
  const w = useWorkspace();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const all = Object.entries(w.bookmarks)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => findModule(id))
    .filter((f): f is NonNullable<typeof f> => !!f);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = all.filter(({ module, track }) => {
    if (cat && categoryOf(track)?.slug !== cat) return false;
    const hay = `${module.id} ${module.title} ${module.summary} ${track.title}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  const cats = CATEGORIES.filter((c) => all.some((f) => categoryOf(f.track)?.slug === c.slug));

  return (
    <div className="page">
      <div className="page-head">
        <h1>Bookmarks</h1>
        <p className="lead">Topics you saved to come back to. Bookmark any topic from its card or page.</p>
      </div>
      {all.length === 0 ? (
        <EmptyState icon={Bookmark} title="No bookmarks yet" action={<Link to="/explore" className="btn btn-secondary">Explore topics</Link>}>
          Use the bookmark button on a topic to save it here.
        </EmptyState>
      ) : (
        <>
          <div className="filter-row" style={{ marginBottom: 16 }}>
            <div className="input-icon" style={{ flex: '1 1 260px' }}>
              <Search size={16} aria-hidden />
              <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bookmarks" aria-label="Search bookmarks" />
            </div>
            <div className="filter-row" role="group" aria-label="Category">
              <button className="pill" aria-pressed={!cat} onClick={() => setCat('')}>All ({all.length})</button>
              {cats.map((c) => (
                <button key={c.slug} className="pill" aria-pressed={cat === c.slug} onClick={() => setCat(cat === c.slug ? '' : c.slug)}>{c.title}</button>
              ))}
            </div>
          </div>
          {shown.length === 0 ? (
            <EmptyState icon={SearchX} title="No bookmarks match" action={<button className="btn btn-secondary" onClick={() => { setQ(''); setCat(''); }}>Clear search</button>} />
          ) : (
            <div className="grid grid-3">{shown.map(({ module, track }) => <TopicCard key={module.id} module={module} track={track} />)}</div>
          )}
        </>
      )}
    </div>
  );
}
