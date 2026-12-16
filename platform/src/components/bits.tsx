import { Link } from 'react-router-dom';
import type { Module, Track } from '../data/types';
import { GAME_TYPE_LABEL } from '../games/GamePlayer';
import { moduleProgress, useProgress } from '../progress';

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  return (
    <div className="bar" aria-label={`${Math.round(value * 100)}% complete`}>
      <div className="bar-fill" style={{ width: `${Math.round(value * 100)}%`, background: color }} />
    </div>
  );
}

export function ModuleCard({ module, track }: { module: Module; track: Track }) {
  const p = useProgress();
  const pct = moduleProgress(p, module.id);
  return (
    <Link to={`/module/${module.id}`} className="card module-card" style={{ borderTopColor: track.color }}>
      <div className="module-id" style={{ color: track.color }}>{module.id}</div>
      <h3>{module.title}</h3>
      <p>{module.summary}</p>
      <div className="game-tag">
        {GAME_TYPE_LABEL[module.game.type]}: {module.game.title}
      </div>
      <ProgressBar value={pct} color={track.color} />
    </Link>
  );
}
