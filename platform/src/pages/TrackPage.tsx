import { Link, useParams } from 'react-router-dom';
import { ArrowRight, FolderX } from 'lucide-react';
import { findTrack, TRACKS } from '../data/curriculum';
import { categoryOf } from '../data/categories';
import { TopicCard } from '../components/learning/TopicCard';
import { Callout } from '../components/common/Callout';
import { EmptyState } from '../components/common/EmptyState';
import { Progress, TrackDot } from '../components/ui';
import { moduleProgress, useProgress } from '../progress';

export function TrackPage() {
  const { slug = '' } = useParams();
  const p = useProgress();
  const track = findTrack(slug);
  if (!track)
    return (
      <div className="page">
        <EmptyState icon={FolderX} title="Track not found" action={<Link to="/explore" className="btn btn-secondary">Explore all topics</Link>}>This track may have moved.</EmptyState>
      </div>
    );
  const idx = TRACKS.indexOf(track);
  const next = TRACKS[idx + 1];
  const cat = categoryOf(track);
  const pct = track.modules.reduce((s, m) => s + moduleProgress(p, m.id), 0) / track.modules.length;
  return (
    <div className="page">
      <div className="page-head">
        <div className="meta-row" style={{ marginBottom: 8 }}><TrackDot color={track.color} /> Track {track.id}{cat && <> · {cat.title}</>} · {track.modules.length} topics</div>
        <h1>{track.title}</h1>
        <p className="lead">{track.tagline}</p>
        <div style={{ maxWidth: 360, marginTop: 12 }}><Progress value={pct} name="Track progress" /></div>
      </div>
      {track.exam && (
        <Callout kind="definition" title={`Follows the ${track.exam.code} study guide`}>
          <p>
            {track.exam.name}, skills measured as of {track.exam.asOf}.{' '}
            <a href={track.exam.url} target="_blank" rel="noreferrer">Read the official study guide</a>.
          </p>
          {track.exam.note && <p>{track.exam.note}</p>}
          <p className="muted">Stackwise is not affiliated with Microsoft. Exams change, so check the official guide before you book.</p>
        </Callout>
      )}
      <div className="grid grid-3">
        {track.modules.map((m) => <TopicCard key={m.id} module={m} track={track} showCategory={false} />)}
      </div>
      {next && (
        <div style={{ marginTop: 32 }}>
          <Link to={`/track/${next.slug}`} className="card card-link pager-card" style={{ maxWidth: 420, marginLeft: 'auto' }}>
            <span className="muted small">Next track</span>
            <span className="pager-title">{next.title} <ArrowRight size={14} /></span>
          </Link>
        </div>
      )}
    </div>
  );
}
