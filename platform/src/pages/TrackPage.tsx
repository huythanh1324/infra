import { Link, useParams } from 'react-router-dom';
import { findTrack, TRACKS } from '../data/curriculum';
import { ModuleCard } from '../components/bits';

export function TrackPage() {
  const { slug = '' } = useParams();
  const track = findTrack(slug);
  if (!track) return <div className="page"><p>Track not found. <Link to="/">Back to all tracks</Link></p></div>;
  const idx = TRACKS.indexOf(track);
  const next = TRACKS[idx + 1];
  return (
    <div className="page">
      <Link to="/" className="crumb">← All tracks</Link>
      <h1 style={{ color: track.color }}>Track {track.id}: {track.title}</h1>
      <p className="lead">{track.tagline}</p>
      {track.exam && (
        <div className="exam-box" style={{ borderLeftColor: track.color }}>
          <p>
            <strong>Follows the {track.exam.code} study guide</strong> ({track.exam.name}), skills measured as of{' '}
            {track.exam.asOf}. <a href={track.exam.url} target="_blank" rel="noreferrer">Read the official study guide</a>.
          </p>
          {track.exam.note && <p className="small">{track.exam.note}</p>}
          <p className="muted small">
            Stackwise is not affiliated with Microsoft. Exams change, so check the official guide before you book.
          </p>
        </div>
      )}
      <div className="grid modules">
        {track.modules.map((m) => <ModuleCard key={m.id} module={m} track={track} />)}
      </div>
      {next && (
        <p className="next-link">
          Next track: <Link to={`/track/${next.slug}`}>{next.title} →</Link>
        </p>
      )}
    </div>
  );
}
