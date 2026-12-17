import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, SearchX, Search } from 'lucide-react';
import { ALL_MODULES, PATHS, TRACKS } from '../data/curriculum';
import { CATEGORIES, categoryOf, findCategory } from '../data/categories';
import { TopicCard } from '../components/learning/TopicCard';
import { LearningPathCard } from '../components/learning/LearningPathCard';
import { EmptyState } from '../components/common/EmptyState';
import { TrackDot } from '../components/ui';
import { moduleProgress, useProgress } from '../progress';

const KINDS = [
  { id: '', label: 'All' },
  { id: 'core', label: 'Core tracks' },
  { id: 'cert', label: 'Certification prep' },
];
const STATUSES = [
  { id: '', label: 'Any status' },
  { id: 'new', label: 'Not started' },
  { id: 'doing', label: 'In progress' },
  { id: 'done', label: 'Completed' },
];

export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const p = useProgress();
  const q = params.get('q') ?? '';
  const category = findCategory(params.get('category'));
  const kind = params.get('kind') ?? '';
  const status = params.get('status') ?? '';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'q' });
  };

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return ALL_MODULES.filter(({ module, track }) => {
      if (category && !category.tracks.includes(track.id)) return false;
      if (kind === 'core' && track.exam) return false;
      if (kind === 'cert' && !track.exam) return false;
      const pct = moduleProgress(p, module.id);
      if (status === 'new' && pct > 0) return false;
      if (status === 'doing' && (pct === 0 || pct >= 1)) return false;
      if (status === 'done' && pct < 1) return false;
      if (!terms.length) return true;
      const hay = [module.id, module.title, module.summary, track.title, ...(module.skills ?? []), ...Object.values(module.levels).flatMap((l) => [l.topics, ...l.points])].join(' ').toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [q, category, kind, status, p]);

  const filtered = !!(q || category || kind || status);
  const tracksShown = TRACKS.filter((t) => results.some((r) => r.track.id === t.id));

  return (
    <div className="page">
      <div className="page-head">
        <h1>{category ? category.title : 'Explore'}</h1>
        <p className="lead">{category ? category.blurb : `Search ${ALL_MODULES.length} topics across ${TRACKS.length} tracks, from how a computer boots to serving LLMs on GPUs.`}</p>
      </div>

      <div className="input-icon" style={{ marginBottom: 12 }}>
        <Search size={16} aria-hidden />
        <input className="input input-lg" type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search topics, technologies and concepts" aria-label="Search topics" />
      </div>
      <div className="filter-row" role="group" aria-label="Category">
        <button className="pill" aria-pressed={!category} onClick={() => set('category', '')}>All categories</button>
        {CATEGORIES.map((c) => (
          <button key={c.slug} className="pill" aria-pressed={category?.slug === c.slug} onClick={() => set('category', category?.slug === c.slug ? '' : c.slug)}>{c.title}</button>
        ))}
      </div>
      <div className="filter-row" style={{ marginTop: 8, justifyContent: 'space-between' }}>
        <div className="filter-row">
          <div className="segmented" role="group" aria-label="Track type">
            {KINDS.map((k) => <button key={k.id} aria-pressed={kind === k.id} onClick={() => set('kind', k.id)}>{k.label}</button>)}
          </div>
          <select className="input" style={{ width: 'auto', height: 34 }} value={status} onChange={(e) => set('status', e.target.value)} aria-label="Status">
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <span className="muted small" role="status">{results.length} {results.length === 1 ? 'topic' : 'topics'}</span>
      </div>

      {!filtered && (
        <>
          <div className="section-head"><h2>Featured learning paths</h2><Link to="/paths">All paths</Link></div>
          <div className="grid grid-3">
            {PATHS.slice(0, 3).map((path) => <LearningPathCard key={path.slug} path={path} />)}
          </div>
        </>
      )}

      {results.length === 0 ? (
        <div style={{ marginTop: 24 }}>
          <EmptyState
            icon={SearchX}
            title="No topics match"
            action={<button className="btn btn-secondary" onClick={() => setParams(new URLSearchParams())}>Clear filters</button>}
          >
            {q ? `Nothing matches “${q}” with these filters. Try a broader term or clear the filters.` : 'Try clearing a filter.'}
          </EmptyState>
        </div>
      ) : (
        tracksShown.map((t) => (
          <section key={t.slug}>
            <div className="section-head">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><TrackDot color={t.color} /> {t.title}</h2>
              <Link to={`/track/${t.slug}`}>Track overview <ArrowRight size={12} style={{ verticalAlign: -1 }} /></Link>
            </div>
            <div className="grid grid-3">
              {results.filter((r) => r.track.id === t.id).map(({ module, track }) => (
                <TopicCard key={module.id} module={module} track={track} showCategory={!category && !categoryOf(track)} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
