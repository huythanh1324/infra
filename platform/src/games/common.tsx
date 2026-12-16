import { useEffect, useRef, useState } from 'react';

export interface GameProps<S> {
  spec: S;
  onFinish: (score: number) => void;
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Seconds elapsed since mount, stopping when `running` turns false. */
export function useStopwatch(running: boolean) {
  const [secs, setSecs] = useState(0);
  const ref = useRef<number>();
  useEffect(() => {
    if (!running) return;
    ref.current = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(ref.current);
  }, [running]);
  return secs;
}

export function WinBanner({ score, text, onReplay }: { score: number; text: string; onReplay: () => void }) {
  return (
    <div className="win" role="status">
      <div className="win-score">{score} pts</div>
      <p>{text}</p>
      <button className="btn" onClick={onReplay}>Play again</button>
    </div>
  );
}
