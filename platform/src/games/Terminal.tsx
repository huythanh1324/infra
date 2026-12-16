import { useEffect, useRef, useState } from 'react';
import type { TerminalGame } from '../data/types';
import { GameProps, WinBanner } from './common';

interface Line {
  kind: 'in' | 'out' | 'err' | 'task';
  text: string;
}

export function Terminal({ spec, onFinish }: GameProps<TerminalGame>) {
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState<Line[]>([{ kind: 'task', text: `Task 1: ${spec.tasks[0].prompt}` }]);
  const [input, setInput] = useState('');
  const [misses, setMisses] = useState(0);
  const [hints, setHints] = useState(0);
  const [final, setFinal] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [lines]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const cmd = input.trim().replace(/\s+/g, ' ');
    if (!cmd) return;
    setInput('');
    const task = spec.tasks[step];
    const next: Line[] = [...lines, { kind: 'in', text: cmd }];
    if (task.accept.test(cmd)) {
      if (task.output) next.push({ kind: 'out', text: task.output });
      if (step + 1 < spec.tasks.length) {
        next.push({ kind: 'task', text: `Task ${step + 2}: ${spec.tasks[step + 1].prompt}` });
        setStep(step + 1);
      } else {
        const score = Math.max(30, 120 - misses * 5 - hints * 12);
        setFinal(score);
        onFinish(score);
      }
    } else {
      next.push({ kind: 'err', text: 'That did not do it. Try again, or ask for a hint.' });
      setMisses(misses + 1);
    }
    setLines(next);
  }

  function hint() {
    setHints(hints + 1);
    setLines([...lines, { kind: 'task', text: `Hint: ${spec.tasks[step].hint}` }]);
  }

  function replay() {
    setStep(0);
    setLines([{ kind: 'task', text: `Task 1: ${spec.tasks[0].prompt}` }]);
    setMisses(0);
    setHints(0);
    setFinal(null);
  }

  if (final !== null) return <WinBanner score={final} text={spec.success} onReplay={replay} />;

  return (
    <div>
      <div className="hud">
        <span>Task {step + 1}/{spec.tasks.length}</span>
        <span>Hints used {hints}</span>
      </div>
      <div className="term" onClick={() => document.getElementById('term-input')?.focus()}>
        {lines.map((l, i) => (
          <div key={i} className={`term-${l.kind}`}>
            {l.kind === 'in' ? `player@server:~$ ${l.text}` : l.text}
          </div>
        ))}
        <form onSubmit={submit} className="term-row">
          <span>player@server:~$&nbsp;</span>
          <input
            id="term-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Terminal input"
          />
        </form>
        <div ref={endRef} />
      </div>
      <button className="btn btn-ghost" onClick={hint}>Hint</button>
    </div>
  );
}
