import { useEffect, useMemo, useState } from 'react';
import { LabScene } from './LabScene';
import type { LabSpec } from './types';
import { progress, useProgress } from '../progress';

function startCounts(spec: LabSpec) {
  return Object.fromEntries(spec.parts.map((p) => [p.id, p.start]));
}

function fmt(n: number) {
  return Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export default function LabPanel({ moduleId, spec, color }: { moduleId: string; spec: LabSpec; color: string }) {
  const p = useProgress();
  const [count, setCount] = useState<Record<string, number>>(() => startCounts(spec));
  const result = useMemo(() => spec.evaluate(count), [spec, count]);
  const solved = result.metrics.every((m) => m.good);

  useEffect(() => {
    setCount(startCounts(spec));
  }, [spec]);
  useEffect(() => {
    if (solved) progress.recordLab(moduleId);
  }, [solved, moduleId]);

  const change = (id: string, d: number) => {
    const part = spec.parts.find((x) => x.id === id)!;
    setCount((c) => ({ ...c, [id]: Math.max(0, Math.min(part.max, (c[id] ?? 0) + d)) }));
  };

  return (
    <div className="lab">
      <div className="lab-goal">
        <b>Goal:</b> {spec.goal}
      </div>
      <div className="lab-body">
        <div className="lab-stage">
          <LabScene parts={spec.parts} count={count} result={result} onRemove={(id) => change(id, -1)} />
          <div className={`lab-note ${solved ? 'lab-note-ok' : ''}`} role="status">
            {solved ? spec.success : result.note}
          </div>
        </div>
        <aside className="lab-side">
          <h4>Components</h4>
          <p className="muted small">Add parts here. Click a part in the scene to remove it.</p>
          {spec.parts.map((part) => (
            <div key={part.id} className="lab-part">
              <span className="lab-swatch" style={{ background: part.color }} />
              <div className="lab-part-text">
                <b>{part.label}</b>
                <span className="muted small">{part.note}</span>
              </div>
              {part.fixed ? (
                <span className="lab-count muted small">fixed</span>
              ) : (
                <div className="lab-stepper">
                  <button aria-label={`Remove ${part.label}`} onClick={() => change(part.id, -1)} disabled={(count[part.id] ?? 0) <= 0}>−</button>
                  <span className="lab-count">{count[part.id] ?? 0}</span>
                  <button aria-label={`Add ${part.label}`} onClick={() => change(part.id, 1)} disabled={(count[part.id] ?? 0) >= part.max}>+</button>
                </div>
              )}
            </div>
          ))}
          <h4>Effect</h4>
          <div className="lab-metrics">
            {result.metrics.map((m) => (
              <div key={m.label} className={`meter ${m.good ? 'ok' : 'bad'}`}>
                <div className="meter-label">{m.label}</div>
                <div className="meter-value">
                  {m.unit === 'yes' || m.unit === 'no'
                    ? m.unit === 'yes' ? 'Yes' : 'No'
                    : `${m.unit === '$' ? '$' : ''}${fmt(m.value)}${m.unit && m.unit !== '$' ? ' ' + m.unit : ''}`}
                </div>
              </div>
            ))}
          </div>
          <div className="lab-foot">
            <button className="btn btn-ghost" onClick={() => setCount(startCounts(spec))}>Reset</button>
            {p.labs?.[moduleId] && <span className="muted small" style={{ color }}>Lab solved ✓ (+25 XP)</span>}
          </div>
        </aside>
      </div>
    </div>
  );
}
