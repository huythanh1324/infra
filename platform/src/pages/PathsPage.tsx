import { Link, useParams } from 'react-router-dom';
import { findModule, PATHS } from '../data/curriculum';
import { ModuleCard, ProgressBar } from '../components/bits';
import { moduleProgress, useProgress } from '../progress';

export function PathsPage() {
  const p = useProgress();
  return (
    <div className="page">
      <h1>Learning paths</h1>
      <p className="lead">A path picks modules across tracks in the order that builds on itself. Each runs from Beginner to Advanced.</p>
      <div className="grid paths">
        {PATHS.map((path) => {
          const pct = path.modules.reduce((s, id) => s + moduleProgress(p, id), 0) / path.modules.length;
          return (
            <Link key={path.slug} to={`/paths/${path.slug}`} className="card">
              <h3>{path.title}</h3>
              <p>{path.forWho}</p>
              <p className="muted small">{path.modules.map((id) => findModule(id)!.module.title).join(' → ')}</p>
              <ProgressBar value={pct} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function PathPage() {
  const { slug } = useParams();
  const path = PATHS.find((x) => x.slug === slug);
  if (!path) return <div className="page"><p>Path not found. <Link to="/paths">All paths</Link></p></div>;
  return (
    <div className="page">
      <Link to="/paths" className="crumb">← All paths</Link>
      <h1>{path.title}</h1>
      <p className="lead">{path.forWho}. Work through these in order.</p>
      <div className="grid modules">
        {path.modules.map((id, i) => {
          const found = findModule(id)!;
          return (
            <div key={id} className="path-step">
              <div className="step-num">{i + 1}</div>
              <ModuleCard module={found.module} track={found.track} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
