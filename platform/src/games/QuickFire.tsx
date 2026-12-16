import { useMemo, useState } from 'react';
import type { QuickFireGame } from '../data/types';
import { GameProps, shuffle, useStopwatch, WinBanner } from './common';

export function QuickFire({ spec, onFinish }: GameProps<QuickFireGame>) {
  const [round, setRound] = useState(0);
  const terms = useMemo(() => shuffle(spec.pairs.map((p) => p.term)), [spec, round]);
  const meanings = useMemo(() => shuffle(spec.pairs.map((p) => p.meaning)), [spec, round]);
  const [picked, setPicked] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [points, setPoints] = useState(0);
  const done = matched.length === spec.pairs.length;
  const secs = useStopwatch(!done);
  const [final, setFinal] = useState<number | null>(null);

  function choose(meaning: string) {
    if (!picked) return;
    const pair = spec.pairs.find((p) => p.term === picked)!;
    if (pair.meaning === meaning) {
      const gain = 50 + streak * 10;
      const nextMatched = [...matched, picked];
      setMatched(nextMatched);
      setPoints(points + gain);
      setStreak(streak + 1);
      setPicked(null);
      if (nextMatched.length === spec.pairs.length) {
        const score = Math.max(50, points + gain + Math.max(0, 60 - secs) * 2);
        setFinal(score);
        onFinish(score);
      }
    } else {
      setWrong(meaning);
      setStreak(0);
      setTimeout(() => setWrong(null), 500);
    }
  }

  function replay() {
    setRound(round + 1);
    setMatched([]);
    setPicked(null);
    setStreak(0);
    setPoints(0);
    setFinal(null);
  }

  if (final !== null) return <WinBanner score={final} text={`All ${spec.pairs.length} matched in ${secs}s.`} onReplay={replay} />;

  return (
    <div>
      <div className="hud">
        <span>Time {secs}s</span>
        <span>Streak {streak}</span>
        <span>{points} pts</span>
      </div>
      <p className="muted">Pick a term, then its meaning.</p>
      <div className="qf-grid">
        <div className="qf-col">
          {terms.map((t) => (
            <button
              key={t}
              className={`chip ${picked === t ? 'chip-on' : ''} ${matched.includes(t) ? 'chip-done' : ''}`}
              disabled={matched.includes(t)}
              onClick={() => setPicked(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="qf-col">
          {meanings.map((m) => {
            const isDone = matched.some((t) => spec.pairs.find((p) => p.term === t)!.meaning === m);
            return (
              <button
                key={m}
                className={`chip chip-wide ${isDone ? 'chip-done' : ''} ${wrong === m ? 'chip-wrong' : ''}`}
                disabled={isDone || !picked}
                onClick={() => choose(m)}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
