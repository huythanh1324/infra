import { useEffect, useRef, useState } from 'react';
import { gaGameUrl } from './gaGames';

interface GaMessage {
  source?: string;
  type?: 'finish' | 'height';
  status?: 'won' | 'lost';
  score?: number;
  height?: number;
}

/** Plays a Game-Anything game in an iframe and reports its score to the platform. */
export function GaGameFrame({ moduleId, title, onFinish }: { moduleId: string; title: string; onFinish: (score: number) => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(720);
  const [result, setResult] = useState<{ status: string; score: number } | null>(null);

  useEffect(() => {
    function onMessage(e: MessageEvent<GaMessage>) {
      if (!ref.current || e.source !== ref.current.contentWindow) return;
      const m = e.data;
      if (!m || m.source !== 'ga-game') return;
      if (m.type === 'height' && typeof m.height === 'number') {
        setHeight(Math.max(480, Math.min(1600, Math.ceil(m.height))));
      } else if (m.type === 'finish' && typeof m.score === 'number') {
        setResult({ status: m.status ?? 'lost', score: m.score });
        // a lost run still counts towards the best score, like the older games
        onFinish(Math.max(0, Math.round(m.score)));
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onFinish]);

  return (
    <div className="ga-frame-wrap">
      <iframe
        ref={ref}
        className="ga-frame"
        title={title}
        src={gaGameUrl(moduleId)}
        style={{ height }}
        sandbox="allow-scripts"
        loading="lazy"
      />
      {result && (
        <p className="muted small" role="status">
          Last run: {result.status === 'won' ? 'won' : 'lost'} with {result.score} pts. Use “Play again” inside the game to retry.
        </p>
      )}
      <p className="muted small">
        Made with Game-Anything.{' '}
        <a href={gaGameUrl(moduleId)} target="_blank" rel="noreferrer">Open full screen</a>
      </p>
    </div>
  );
}
