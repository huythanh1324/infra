import { useState } from 'react';
import type { SimulateGame } from '../data/types';
import { GameProps, WinBanner } from './common';

function initial(spec: SimulateGame) {
  return Object.fromEntries(spec.params.map((p) => [p.key, p.start]));
}

function fmt(n: number) {
  return Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 3 });
}

export function Simulate({ spec, onFinish }: GameProps<SimulateGame>) {
  const [vals, setVals] = useState<Record<string, number>>(() => initial(spec));
  const [attempts, setAttempts] = useState(0);
  const [miss, setMiss] = useState(false);
  const [final, setFinal] = useState<number | null>(null);
  const outputs = spec.run(vals);
  const allGood = outputs.every((o) => o.good);

  function lockIn() {
    const a = attempts + 1;
    setAttempts(a);
    if (allGood) {
      const score = Math.max(40, 130 - (a - 1) * 20);
      setFinal(score);
      onFinish(score);
    } else {
      setMiss(true);
    }
  }
  function replay() {
    setVals(initial(spec));
    setAttempts(0);
    setMiss(false);
    setFinal(null);
  }

  if (final !== null) return <WinBanner score={final} text={spec.success} onReplay={replay} />;

  return (
    <div>
      <div className="hud">
        <span>Goal: {spec.goal}</span>
      </div>
      <div className="sim">
        <div className="sim-controls">
          {spec.params.map((p) => {
            const isToggle = p.min === 0 && p.max === 1 && p.step === 1;
            return (
              <label key={p.key} className="sim-param">
                <span>
                  {p.label}: <b>{isToggle ? (vals[p.key] ? 'On' : 'Off') : `${fmt(vals[p.key])}${p.unit ? ' ' + p.unit : ''}`}</b>
                </span>
                <input
                  type="range"
                  min={p.min}
                  max={p.max}
                  step={p.step}
                  value={vals[p.key]}
                  onChange={(e) => {
                    setMiss(false);
                    setVals({ ...vals, [p.key]: Number(e.target.value) });
                  }}
                />
              </label>
            );
          })}
        </div>
        <div className="sim-outputs">
          {outputs.map((o) => (
            <div key={o.label} className={`meter ${o.good ? 'ok' : 'bad'}`}>
              <div className="meter-label">{o.label}</div>
              <div className="meter-value">
                {o.unit === '$' ? '$' : ''}
                {fmt(o.value)}
                {o.unit && o.unit !== '$' ? ' ' + o.unit : ''}
              </div>
            </div>
          ))}
        </div>
      </div>
      <button className="btn" onClick={lockIn}>Lock in this setup</button>
      {miss && <p className="muted">Not yet: the red numbers miss the goal. Adjust and try again.</p>}
    </div>
  );
}
