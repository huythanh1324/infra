import { useMemo, useState } from 'react';
import type { BuildGame } from '../data/types';
import { GameProps, shuffle, WinBanner } from './common';

export function Build({ spec, onFinish }: GameProps<BuildGame>) {
  const [round, setRound] = useState(0);
  const pool = useMemo(() => shuffle([...spec.steps, ...spec.distractors]), [spec, round]);
  const [seq, setSeq] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [tries, setTries] = useState(0);
  const [final, setFinal] = useState<number | null>(null);

  function add(piece: string) {
    setChecked(null);
    setSeq([...seq, piece]);
  }
  function remove(i: number) {
    setChecked(null);
    setSeq(seq.filter((_, j) => j !== i));
  }
  function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= seq.length) return;
    const next = [...seq];
    [next[i], next[j]] = [next[j], next[i]];
    setChecked(null);
    setSeq(next);
  }
  function check() {
    const t = tries + 1;
    setTries(t);
    const marks = seq.map((s, i) => spec.steps[i] === s);
    setChecked(marks);
    if (seq.length === spec.steps.length && marks.every(Boolean)) {
      const score = Math.max(40, 120 - (t - 1) * 20);
      setFinal(score);
      onFinish(score);
    }
  }
  function replay() {
    setRound(round + 1);
    setSeq([]);
    setChecked(null);
    setTries(0);
    setFinal(null);
  }

  if (final !== null) return <WinBanner score={final} text={spec.success} onReplay={replay} />;

  const correctCount = checked ? checked.filter(Boolean).length : 0;
  return (
    <div>
      <div className="hud">
        <span>Pieces placed {seq.length}/{spec.steps.length}</span>
        <span>Checks {tries}</span>
      </div>
      <div className="build">
        <div>
          <h4>Pieces</h4>
          {pool.filter((p) => !seq.includes(p)).map((p) => (
            <button key={p} className="chip chip-wide" onClick={() => add(p)}>
              + {p}
            </button>
          ))}
        </div>
        <div>
          <h4>Your system, in order</h4>
          {seq.length === 0 && <p className="muted">Click pieces to add them here.</p>}
          <ol className="seq">
            {seq.map((s, i) => (
              <li key={s} className={checked ? (checked[i] ? 'ok' : 'bad') : ''}>
                <span>{s}</span>
                <span className="seq-tools">
                  <button aria-label="Move up" onClick={() => move(i, -1)}>↑</button>
                  <button aria-label="Move down" onClick={() => move(i, 1)}>↓</button>
                  <button aria-label="Remove" onClick={() => remove(i)}>×</button>
                </span>
              </li>
            ))}
          </ol>
          <button className="btn" disabled={seq.length === 0} onClick={check}>Check</button>
          {checked && (
            <p className="muted">
              {correctCount} of {spec.steps.length} in the right place.
              {seq.length !== spec.steps.length && ` The working system has ${spec.steps.length} pieces.`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
