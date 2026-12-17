import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, CircleDot, RouteOff } from 'lucide-react';
import { findModule, PATHS } from '../data/curriculum';
import { topicMinutes } from '../data/categories';
import { LearningPathCard, pathProgress } from '../components/learning/LearningPathCard';
import { EmptyState } from '../components/common/EmptyState';
import { BookmarkButton } from '../components/learning/BookmarkButton';
import { Progress, TrackDot } from '../components/ui';
import { moduleProgress, useProgress } from '../progress';

export function PathsPage() {
  const p = useProgress();
  const started = PATHS.filter((path) => pathProgress(p, path) > 0);
  return (
    <div className="page">
      <div className="page-head">
        <h1>Learning paths</h1>
        <p className="lead">A path picks topics across tracks in an order that builds on itself. Each topic runs from Beginner to Advanced.</p>
      </div>
      {started.length > 0 && (
        <>
          <div className="section-head" style={{ marginTop: 0 }}><h2>In progress</h2></div>
          <div className="grid grid-3">{started.map((path) => <LearningPathCard key={path.slug} path={path} />)}</div>
          <div className="section-head"><h2>All paths</h2></div>
        </>
      )}
      <div className="grid grid-3">
        {PATHS.map((path) => <LearningPathCard key={path.slug} path={path} />)}
      </div>
    </div>
  );
}

export function PathPage() {
  const { slug } = useParams();
  const p = useProgress();
  const path = PATHS.find((x) => x.slug === slug);
  if (!path)
    return (
      <div className="page">
        <EmptyState icon={RouteOff} title="Path not found" action={<Link to="/paths" className="btn btn-secondary">All learning paths</Link>}>This path may have been renamed.</EmptyState>
      </div>
    );
  const steps = path.modules.map((id) => ({ id, found: findModule(id)!, pct: moduleProgress(p, id) }));
  const nextIdx = steps.findIndex((s) => s.pct < 1);
  const next = nextIdx >= 0 ? steps[nextIdx] : undefined;
  const done = steps.filter((s) => s.pct >= 1).length;
  return (
    <div className="page">
      <div className="page-head">
        <h1>{path.title}</h1>
        <p className="lead">{path.forWho}. Work through these topics in order.</p>
      </div>
      <div className="path-summary card">
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="meta-row" style={{ marginBottom: 6 }}>{done} of {steps.length} topics completed</div>
          <Progress value={pathProgress(p, path)} name="Path progress" />
        </div>
        {next ? (
          <Link to={`/module/${next.id}`} className="btn btn-flat">Next: {next.found.module.title} <ArrowRight size={14} /></Link>
        ) : (
          <span className="done-mark"><CheckCircle2 size={14} /> Path completed</span>
        )}
      </div>

      <ol className="roadmap" aria-label="Path roadmap">
        {steps.map((s, i) => {
          const state = s.pct >= 1 ? 'done' : i === nextIdx ? 'next' : s.pct > 0 ? 'doing' : 'todo';
          const Icon = state === 'done' ? CheckCircle2 : state === 'next' || state === 'doing' ? CircleDot : Circle;
          const stateLabel = { done: 'Completed', next: 'Up next', doing: 'In progress', todo: 'Not started' }[state];
          const { module, track } = s.found;
          return (
            <li key={s.id} className={`roadmap-step roadmap-${state}`}>
              <span className="roadmap-node" aria-hidden><Icon size={18} /></span>
              <Link to={`/module/${s.id}`} className="card card-link roadmap-card">
                <div className="topic-card-top">
                  <span className="muted small">Step {i + 1}</span>
                  <span>·</span>
                  <TrackDot color={track.color} />
                  <span className="topic-id">{module.id}</span>
                  <span>·</span>
                  <span>{track.title}</span>
                </div>
                <BookmarkButton id={module.id} title={module.title} />
                <h3>{module.title}</h3>
                <p className="muted small" style={{ margin: 0 }}>{module.summary}</p>
                <div className="meta-row" style={{ marginTop: 8 }}>
                  <span className={`badge${state === 'done' ? ' badge-success' : state === 'next' ? ' badge-accent' : ''}`}>{stateLabel}</span>
                  {i > 0 && <span>Builds on step {i}</span>}
                  <span>~{topicMinutes(module, p.level)} min</span>
                  {s.pct > 0 && s.pct < 1 && <span>{Math.round(s.pct * 100)}% done</span>}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
