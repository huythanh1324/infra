import { useState } from 'react';
import type { FixGame } from '../data/types';
import { GameProps, useStopwatch, WinBanner } from './common';

export function Fix({ spec, onFinish }: GameProps<FixGame>) {
  const [round, setRound] = useState(0);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [final, setFinal] = useState<number | null>(null);
  const secs = useStopwatch(final === null);

  function guess(i: number) {
    if (i === spec.answer) {
      const score = Math.max(30, 150 - wrong.length * 35 - Math.max(0, secs - 30));
      setFinal(score);
      onFinish(score);
    } else if (!wrong.includes(i)) {
      setWrong([...wrong, i]);
    }
  }
  function replay() {
    setRound(round + 1);
    setRevealed([]);
    setWrong([]);
    setFinal(null);
  }

  if (final !== null) return <WinBanner key={round} score={final} text={spec.explain} onReplay={replay} />;

  return (
    <div>
      <div className="hud">
        <span className="alert-dot">INCIDENT</span>
        <span>Time {secs}s</span>
        <span>Clues {revealed.length}/{spec.clues.length}</span>
      </div>
      <p className="incident">{spec.intro}</p>
      <h4>Investigate</h4>
      <div className="clues">
        {spec.clues.map((c, i) => (
          <div key={c.label} className="clue">
            <button className="chip" disabled={revealed.includes(i)} onClick={() => setRevealed([...revealed, i])}>
              {c.label}
            </button>
            {revealed.includes(i) && <pre className="clue-detail">{c.detail}</pre>}
          </div>
        ))}
      </div>
      <h4>What is the root cause?</h4>
      <div className="causes">
        {spec.causes.map((c, i) => (
          <button key={c} className={`chip chip-wide ${wrong.includes(i) ? 'chip-wrong' : ''}`} disabled={wrong.includes(i)} onClick={() => guess(i)}>
            {c}
          </button>
        ))}
      </div>
      {wrong.length > 0 && <p className="muted">Not that one. Check more clues.</p>}
    </div>
  );
}
