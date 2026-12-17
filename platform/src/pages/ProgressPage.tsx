import { Link } from 'react-router-dom';
import { TRACKS } from '../data/curriculum';
import { LEVELS } from '../data/types';
import { ProgressBar } from '../components/bits';
import { levelDone, moduleProgress, progress, rankFor, RANKS, useProgress } from '../progress';

export function ProgressPage() {
  const p = useProgress();
  const { current, next } = rankFor(p.xp);
  const games = Object.keys(p.games).length;
  const moduleCount = TRACKS.reduce((s, t) => s + t.modules.length, 0);
  const levelsDone = TRACKS.flatMap((t) => t.modules).reduce(
    (s, m) => s + LEVELS.filter((l) => levelDone(p, m.id, l.id)).length,
    0,
  );
  return (
    <div className="page">
      <h1>Your progress</h1>
      <div className="stats">
        <div className="stat"><div className="stat-num">{p.xp}</div><div>XP</div></div>
        <div className="stat"><div className="stat-num">{current.name}</div><div>Rank</div></div>
        <div className="stat"><div className="stat-num">{levelsDone}/{moduleCount * LEVELS.length}</div><div>Lessons passed</div></div>
        <div className="stat"><div className="stat-num">{games}/{moduleCount}</div><div>Games won</div></div>
      </div>
      {next && (
        <>
          <p className="muted">{next.xp - p.xp} XP to {next.name}</p>
          <ProgressBar value={(p.xp - current.xp) / (next.xp - current.xp)} />
        </>
      )}
      <p className="muted small">Ranks: {RANKS.map((r) => `${r.name} (${r.xp})`).join(' · ')}. Read a lesson +10 XP, each correct quiz answer +15 XP, games award XP from your best score.</p>

      {TRACKS.map((t) => (
        <section key={t.slug}>
          <h2 style={{ color: t.color }}>{t.title}</h2>
          <table className="progress-table">
            <thead>
              <tr><th>Module</th>{LEVELS.map((l) => <th key={l.id}>{l.label}</th>)}<th>Game best</th><th>Overall</th></tr>
            </thead>
            <tbody>
              {t.modules.map((m) => (
                <tr key={m.id}>
                  <td><Link to={`/module/${m.id}`}>{m.id} {m.title}</Link></td>
                  {LEVELS.map((l) => <td key={l.id}>{levelDone(p, m.id, l.id) ? '✓' : ''}</td>)}
                  <td>{p.games[m.id] ?? ''}</td>
                  <td style={{ minWidth: 90 }}><ProgressBar value={moduleProgress(p, m.id)} color={t.color} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <p>
        <button className="btn btn-ghost" onClick={() => progress.reset()}>Reset all progress</button>
      </p>
      <p className="muted small">Progress is saved in this browser only. Accounts come in a later version.</p>
    </div>
  );
}
