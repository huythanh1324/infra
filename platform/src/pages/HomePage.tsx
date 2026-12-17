import { Link } from 'react-router-dom';
import { PATHS, TRACKS } from '../data/curriculum';
import { LEVELS } from '../data/types';
import { ProgressBar } from '../components/bits';
import { moduleProgress, progress, useProgress } from '../progress';

const GAME_TYPES = [
  { name: 'Build it', text: 'Assemble a working system from parts, in the right order.' },
  { name: 'Fix it', text: 'Investigate a live incident and find the root cause.' },
  { name: 'Simulate it', text: 'Turn the dials and watch the system react.' },
  { name: 'Quick-fire', text: 'Match terms against the clock and build streaks.' },
  { name: 'Command line', text: 'Type real commands into a safe practice terminal.' },
];

export function HomePage() {
  const p = useProgress();
  return (
    <div className="page">
      <section className="hero">
        <h1>Learn Infrastructure and AI by playing with it</h1>
        <p className="lead">
          Six core tracks take you from how a computer boots to serving large language models on GPU clusters, and three
          more follow the Microsoft AZ-900, AZ-305 and AI-102 study guides. Every module has three levels, a quiz, a game
          and a 3D lab.
        </p>
        <div className="level-picker">
          <span>I am starting as:</span>
          {LEVELS.map((l) => (
            <button
              key={l.id}
              className={`chip ${p.level === l.id ? 'chip-on' : ''}`}
              onClick={() => progress.setLevel(l.id)}
              title={l.blurb}
            >
              {l.label}
            </button>
          ))}
        </div>
        <p className="muted small">{LEVELS.find((l) => l.id === p.level)!.blurb} Lessons open at this level; you can switch anytime.</p>
      </section>

      <h2>Tracks</h2>
      <div className="grid tracks">
        {TRACKS.map((t) => {
          const pct = t.modules.reduce((s, m) => s + moduleProgress(p, m.id), 0) / t.modules.length;
          return (
            <Link key={t.slug} to={`/track/${t.slug}`} className="card track-card" style={{ borderLeftColor: t.color }}>
              <div className="track-num" style={{ background: t.color }}>{t.id}</div>
              <div>
                <h3>{t.title}{t.exam && <span className="exam-badge" style={{ background: t.color }}>{t.exam.code}</span>}</h3>
                <p>{t.tagline}</p>
                <p className="muted small">{t.modules.map((m) => m.title).join(' · ')}</p>
                <ProgressBar value={pct} color={t.color} />
              </div>
            </Link>
          );
        })}
      </div>

      <h2>Not sure where to start? Pick a path</h2>
      <div className="grid paths">
        {PATHS.map((path) => (
          <Link key={path.slug} to={`/paths/${path.slug}`} className="card">
            <h3>{path.title}</h3>
            <p>{path.forWho}</p>
            <p className="muted small">{path.modules.length} modules</p>
          </Link>
        ))}
      </div>

      <h2>Five kinds of games</h2>
      <div className="grid games">
        {GAME_TYPES.map((g) => (
          <div key={g.name} className="card game-type">
            <h3>{g.name}</h3>
            <p>{g.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
