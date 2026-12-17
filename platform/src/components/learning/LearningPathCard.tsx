import { Link } from 'react-router-dom';
import { Route } from 'lucide-react';
import type { LearningPath } from '../../data/types';
import { moduleProgress, useProgress } from '../../progress';
import { Progress } from '../ui';

export function pathProgress(p: ReturnType<typeof useProgress>, path: LearningPath) {
  return path.modules.reduce((s, id) => s + moduleProgress(p, id), 0) / path.modules.length;
}

export function LearningPathCard({ path }: { path: LearningPath }) {
  const p = useProgress();
  const pct = pathProgress(p, path);
  return (
    <Link to={`/paths/${path.slug}`} className="card topic-card">
      <div className="topic-card-top"><Route size={13} aria-hidden /> <span>{path.modules.length} topics</span></div>
      <h3>{path.title}</h3>
      <p>{path.forWho}</p>
      <Progress value={pct} name={`${path.title} progress`} />
    </Link>
  );
}
