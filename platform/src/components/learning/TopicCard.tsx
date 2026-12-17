import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Gamepad2 } from 'lucide-react';
import type { Module, Track } from '../../data/types';
import { categoryOf, topicMinutes } from '../../data/categories';
import { moduleProgress, useProgress } from '../../progress';
import { Progress, TrackDot } from '../ui';
import { BookmarkButton } from './BookmarkButton';

export function TopicCard({ module, track, showCategory = true }: { module: Module; track: Track; showCategory?: boolean }) {
  const p = useProgress();
  const pct = moduleProgress(p, module.id);
  const cat = categoryOf(track);
  return (
    <Link to={`/module/${module.id}`} className="card topic-card">
      <div className="topic-card-top">
        <TrackDot color={track.color} />
        <span className="topic-id">{module.id}</span>
        <span>·</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{showCategory && cat ? cat.title : track.title}</span>
      </div>
      <BookmarkButton id={module.id} title={module.title} />
      <h3>{module.title}</h3>
      <p>{module.summary}</p>
      <div className="meta-row">
        <span className="badge">3 levels</span>
        {track.exam && <span className="badge badge-accent">{track.exam.code}</span>}
        <span className="meta-item"><Clock size={12} aria-hidden /> ~{topicMinutes(module, p.level)} min</span>
        <span className="meta-item"><Gamepad2 size={12} aria-hidden /> Lab + game</span>
        {pct >= 1 && <span className="done-mark"><CheckCircle2 size={12} /> Completed</span>}
      </div>
      {pct > 0 && pct < 1 && <Progress value={pct} name={`${module.title} progress`} />}
    </Link>
  );
}
