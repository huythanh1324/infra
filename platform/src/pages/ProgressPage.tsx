import { Link } from 'react-router-dom';
import { Check, History, Minus } from 'lucide-react';
import { ALL_MODULES, findModule, PATHS, TRACKS } from '../data/curriculum';
import { pathProgress } from '../components/learning/LearningPathCard';
import { EmptyState } from '../components/common/EmptyState';
import { Progress, TrackDot } from '../components/ui';
import { lessonRead, moduleProgress, quizBest, quizPassed, QUIZ_SIZE, rankFor, RANKS, useProgress } from '../progress';
import { timeAgo, useWorkspace } from '../workspace';

const WEEK = 7 * 24 * 3600 * 1000;

export function ProgressPage() {
  const p = useProgress();
  const w = useWorkspace();
  const { current, next } = rankFor(p.xp);
  const total = ALL_MODULES.length;
  const completed = ALL_MODULES.filter(({ module }) => moduleProgress(p, module.id) >= 1).length;
  const quizzesPassed = ALL_MODULES.filter(({ module }) => quizPassed(p, module.id, QUIZ_SIZE)).length;
  const labs = Object.values(p.labs ?? {}).filter(Boolean).length;
  const games = Object.keys(p.games).length;
  const recent = w.recent.filter((r) => findModule(r.id));
  const thisWeek = recent.filter((r) => Date.now() - r.at < WEEK).length;
  const paths = PATHS.map((path) => ({ path, pct: pathProgress(p, path) })).filter((x) => x.pct > 0);

  return (
    <div className="page">
      <div className="page-head">
        <h1>My progress</h1>
        <p className="lead">What you have completed and where you left off. Progress is saved in this browser.</p>
      </div>

      <div className="grid grid-4 keep-2">
        <div className="card stat"><span className="stat-label">Topics completed</span><span className="stat-num">{completed}<span className="muted small"> / {total}</span></span></div>
        <div className="card stat"><span className="stat-label">Quizzes passed</span><span className="stat-num">{quizzesPassed}<span className="muted small"> / {total}</span></span></div>
        <div className="card stat"><span className="stat-label">Labs solved</span><span className="stat-num">{labs}<span className="muted small"> / {total}</span></span></div>
        <div className="card stat"><span className="stat-label">Games played</span><span className="stat-num">{games}<span className="muted small"> / {total}</span></span></div>
      </div>
      <p className="muted small" style={{ marginTop: 12 }}>
        A topic is complete when you have read its key ideas, passed its quiz (at least half right), solved the lab and played the game.
        {thisWeek > 0 && <> You opened {thisWeek} {thisWeek === 1 ? 'topic' : 'topics'} in the last 7 days.</>}
      </p>
      {w.showXp && (
        <div className="card card-plain" style={{ marginTop: 12 }}>
          <div className="meta-row" style={{ justifyContent: 'space-between' }}>
            <span><b style={{ color: 'var(--text)' }}>{current.name}</b> · {p.xp} XP</span>
            {next && <span>{next.xp - p.xp} XP to {next.name}</span>}
          </div>
          {next && <div style={{ marginTop: 8 }}><Progress value={(p.xp - current.xp) / (next.xp - current.xp)} name="Rank progress" /></div>}
          <p className="muted small" style={{ margin: '8px 0 0' }}>Ranks: {RANKS.map((r) => `${r.name} (${r.xp})`).join(' · ')}. Read a lesson +10 XP, each correct quiz answer +15 XP, a solved lab +25 XP, games award XP from your best score.</p>
        </div>
      )}

      <div className="dash-cols">
        <section>
          <div className="section-head"><h2>Learning paths</h2><Link to="/paths">All paths</Link></div>
          {paths.length === 0 ? (
            <EmptyState icon={History} title="No paths started">Open any topic in a path and it shows up here.</EmptyState>
          ) : (
            <div className="list">
              {paths.map(({ path, pct }) => (
                <Link key={path.slug} to={`/paths/${path.slug}`} className="list-row">
                  <span className="list-row-main"><span>{path.title}</span><span className="muted small">{path.modules.length} topics</span></span>
                  <Progress value={pct} name={`${path.title} progress`} />
                </Link>
              ))}
            </div>
          )}
        </section>
        <section>
          <div className="section-head"><h2>Recently visited</h2></div>
          {recent.length === 0 ? (
            <EmptyState icon={History} title="Nothing visited yet">Topics you open appear here.</EmptyState>
          ) : (
            <div className="list">
              {recent.slice(0, 8).map((r) => {
                const f = findModule(r.id)!;
                return (
                  <Link key={r.id} to={`/module/${r.id}`} className="list-row">
                    <TrackDot color={f.track.color} />
                    <span className="list-row-main"><span>{f.module.id} {f.module.title}</span></span>
                    <span className="list-row-side">{timeAgo(r.at)}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div className="section-head"><h2>By track</h2></div>
      {TRACKS.map((t) => (
        <details key={t.slug} className="track-progress" open={t.modules.some((m) => moduleProgress(p, m.id) > 0)}>
          <summary>
            <TrackDot color={t.color} />
            <span className="track-progress-title">{t.title}</span>
            <span style={{ width: 160 }}><Progress value={t.modules.reduce((s, m) => s + moduleProgress(p, m.id), 0) / t.modules.length} name={`${t.title} progress`} /></span>
          </summary>
          <div className="table-wrap">
            <table className="progress-table">
              <thead>
                <tr><th>Topic</th><th>Read</th><th>Quiz</th><th>Lab</th><th>Game best</th><th>Overall</th></tr>
              </thead>
              <tbody>
                {t.modules.map((m) => (
                  <tr key={m.id}>
                    <td><Link to={`/module/${m.id}`}>{m.id} {m.title}</Link></td>
                    <td>{lessonRead(p, m.id) ? <Check size={14} aria-label="read" className="ok-icon" /> : <Minus size={14} aria-label="not read" className="muted" />}</td>
                    <td>{quizPassed(p, m.id, QUIZ_SIZE) ? <span className="ok-icon">{quizBest(p, m.id)}/{QUIZ_SIZE}</span> : quizBest(p, m.id) > 0 ? `${quizBest(p, m.id)}/${QUIZ_SIZE}` : <Minus size={14} aria-label="not taken" className="muted" />}</td>
                    <td>{p.labs?.[m.id] ? <Check size={14} aria-label="solved" className="ok-icon" /> : <Minus size={14} aria-label="not solved" className="muted" />}</td>
                    <td>{p.games[m.id] ? `${p.games[m.id]} pts` : <Minus size={14} aria-label="not played" className="muted" />}</td>
                    <td style={{ minWidth: 120 }}><Progress value={moduleProgress(p, m.id)} name={`${m.title} progress`} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ))}
      <p className="muted small" style={{ marginTop: 16 }}>To reset progress or clear history, go to <Link to="/settings">Settings</Link>.</p>
    </div>
  );
}
