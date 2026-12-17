import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookOpen, Clock, History, Route as RouteIcon, Sparkles } from 'lucide-react';
import { ALL_MODULES, findModule, PATHS } from '../data/curriculum';
import { CATEGORIES, categoryTracks, topicMinutes } from '../data/categories';
import { LEVELS } from '../data/types';
import { CATEGORY_ICON } from '../components/layout/nav';
import { TopicCard } from '../components/learning/TopicCard';
import { pathProgress } from '../components/learning/LearningPathCard';
import { Progress, TrackDot } from '../components/ui';
import { EmptyState } from '../components/common/EmptyState';
import { moduleProgress, progress, useProgress, type Progress as P } from '../progress';
import { timeAgo, useWorkspace } from '../workspace';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** Next topics to suggest: the rest of the track you were last in, then the next step of paths you started. */
function recommend(p: P, recentIds: string[]) {
  const out: string[] = [];
  const add = (id: string) => {
    if (!out.includes(id) && !recentIds.slice(0, 1).includes(id) && moduleProgress(p, id) < 1) out.push(id);
  };
  const last = recentIds[0] && findModule(recentIds[0]);
  if (last) last.track.modules.forEach((m) => add(m.id));
  PATHS.filter((path) => pathProgress(p, path) > 0).forEach((path) => path.modules.forEach(add));
  if (out.length < 3) ['1.1', '2.2', '5.1', '7.1'].forEach(add);
  return out.slice(0, 3);
}

export function HomePage() {
  const p = useProgress();
  const w = useWorkspace();
  const recent = w.recent.filter((r) => findModule(r.id));
  const last = recent[0] && findModule(recent[0].id);
  const started = ALL_MODULES.filter(({ module }) => moduleProgress(p, module.id) > 0).length;
  const pathsStarted = PATHS.filter((path) => pathProgress(p, path) > 0).length;
  const bookmarks = Object.keys(w.bookmarks).length;
  const recs = recommend(p, recent.map((r) => r.id));

  return (
    <div className="page">
      <div className="page-head">
        <h1>{greeting()}{w.name ? `, ${w.name}` : ''}</h1>
        <p className="lead">Your Infrastructure and AI workspace. Pick up where you left off, or explore something new.</p>
      </div>

      {last ? (
        <section className="card continue-card" aria-labelledby="continue-h">
          <div className="continue-main">
            <div className="meta-row"><span>Continue learning</span><span>·</span><TrackDot color={last.track.color} /><span>{last.track.title}</span></div>
            <h2 id="continue-h" style={{ margin: '6px 0 4px' }}>{last.module.id} {last.module.title}</h2>
            <p className="muted small" style={{ marginBottom: 12 }}>{last.module.summary}</p>
            <div style={{ maxWidth: 320 }}><Progress value={moduleProgress(p, last.module.id)} name="Topic progress" /></div>
          </div>
          <Link to={`/module/${last.module.id}`} className="btn btn-flat">Continue <ArrowRight size={14} /></Link>
        </section>
      ) : (
        <section className="card continue-card" aria-labelledby="start-h">
          <div className="continue-main">
            <div className="meta-row"><Sparkles size={12} /> <span>Start here</span></div>
            <h2 id="start-h" style={{ margin: '6px 0 4px' }}>Choose your starting level</h2>
            <p className="muted small">Lessons open at this level. You can switch on any topic.</p>
            <div className="segmented" role="group" aria-label="Starting level">
              {LEVELS.map((l) => (
                <button key={l.id} aria-pressed={p.level === l.id} onClick={() => progress.setLevel(l.id)} title={l.blurb}>{l.label}</button>
              ))}
            </div>
            <p className="muted small" style={{ marginTop: 8, marginBottom: 0 }}>{LEVELS.find((l) => l.id === p.level)!.blurb}</p>
          </div>
          <Link to="/module/1.1" className="btn btn-flat">Start with 1.1 <ArrowRight size={14} /></Link>
        </section>
      )}

      <div className="grid grid-4 keep-2 stats-row" style={{ marginTop: 12 }}>
        <Link to="/progress" className="card stat"><span className="stat-label"><BookOpen size={13} /> Topics explored</span><span className="stat-num">{started}<span className="muted small"> / {ALL_MODULES.length}</span></span></Link>
        <Link to="/paths" className="card stat"><span className="stat-label"><RouteIcon size={13} /> Paths started</span><span className="stat-num">{pathsStarted}<span className="muted small"> / {PATHS.length}</span></span></Link>
        <Link to="/bookmarks" className="card stat"><span className="stat-label"><Bookmark size={13} /> Bookmarks</span><span className="stat-num">{bookmarks}</span></Link>
        <Link to="/progress" className="card stat"><span className="stat-label"><Clock size={13} /> Recently opened</span><span className="stat-num">{recent.length}</span></Link>
      </div>

      <div className="section-head"><h2>Explore categories</h2><Link to="/explore">Browse all</Link></div>
      <div className="grid grid-4">
        {CATEGORIES.map((c) => {
          const Icon = CATEGORY_ICON[c.slug];
          const n = categoryTracks(c).reduce((s, t) => s + t.modules.length, 0);
          return (
            <Link key={c.slug} to={`/explore?category=${c.slug}`} className="card category-card">
              <span className="category-icon"><Icon size={16} /></span>
              <h3>{c.title}</h3>
              <p className="muted small">{c.blurb}</p>
              <span className="meta-row">{n} topics</span>
            </Link>
          );
        })}
      </div>

      <div className="dash-cols">
        <section>
          <div className="section-head"><h2>Recent activity</h2>{recent.length > 0 && <Link to="/progress">View all</Link>}</div>
          {recent.length === 0 ? (
            <EmptyState icon={History} title="Nothing opened yet">Topics you open will show up here so you can jump back in.</EmptyState>
          ) : (
            <div className="list">
              {recent.slice(0, 6).map((r) => {
                const f = findModule(r.id)!;
                return (
                  <Link key={r.id} to={`/module/${r.id}`} className="list-row">
                    <TrackDot color={f.track.color} />
                    <span className="topic-id">{f.module.id}</span>
                    <span className="list-row-main"><span>{f.module.title}</span></span>
                    <span className="list-row-side">{timeAgo(r.at)}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
        <section>
          <div className="section-head"><h2>Recommended next</h2></div>
          <div className="list">
            {recs.map((id) => {
              const f = findModule(id)!;
              return (
                <Link key={id} to={`/module/${id}`} className="list-row">
                  <TrackDot color={f.track.color} />
                  <span className="list-row-main">
                    <span>{f.module.title}</span>
                    <span className="muted small">{f.track.title}</span>
                  </span>
                  <span className="list-row-side">~{topicMinutes(f.module, p.level)} min</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <div className="section-head"><h2>Featured learning paths</h2><Link to="/paths">All paths</Link></div>
      <div className="grid grid-3">
        {PATHS.slice(0, 3).map((path) => (
          <Link key={path.slug} to={`/paths/${path.slug}`} className="card topic-card">
            <div className="topic-card-top"><RouteIcon size={13} /> {path.modules.length} topics</div>
            <h3>{path.title}</h3>
            <p>{path.forWho}</p>
            <Progress value={pathProgress(p, path)} name={`${path.title} progress`} />
          </Link>
        ))}
      </div>

      {bookmarks > 0 && (
        <>
          <div className="section-head"><h2>Bookmarked</h2><Link to="/bookmarks">All bookmarks</Link></div>
          <div className="grid grid-3">
            {Object.entries(w.bookmarks).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => {
              const f = findModule(id);
              return f ? <TopicCard key={id} module={f.module} track={f.track} /> : null;
            })}
          </div>
        </>
      )}
    </div>
  );
}
