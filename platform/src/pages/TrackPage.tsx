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
