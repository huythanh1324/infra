// Lesson 5, Processes, system calls and signals.
import { useEffect, useState } from 'react';
import { Arrow, Box, Btn, Controls, K, Packet, Readout, Slider, Stage, Txt, useTicker } from './kit';
import type { ChapterLab } from './types';

const PROCS = [{ n: 'A · browser', c: K.proc }, { n: 'B · editor', c: K.mem }, { n: 'C · music', c: K.net }];
function Proc() {
  const [slice, setSlice] = useState(10);
  const [t, setT] = useState(0);
  const span = 120; // ms shown
  useTicker(true, 60, () => setT((x) => (x + 1) % span));
  const sw = 0.05; // ms per context switch
  const n = Math.ceil(span / slice);
  const scale = 620 / span;
  const running = Math.floor(t / slice) % 3;
  return (
    <>
      <Stage h={300} label="Context switches">
        <Txt x={400} y={26} size={13} color={K.dim}>one processor core, {span} ms · the kernel switches every {slice} ms</Txt>
        {PROCS.map((p, i) => (
          <g key={p.n}>
            <Txt x={140} y={72 + i * 54} anchor="end" size={14} weight={running === i ? 800 : 500}>{p.n}</Txt>
            <rect x={150} y={52 + i * 54} width={620} height={30} rx={5} fill={K.card} stroke={K.line} />
            {Array.from({ length: n }, (_, k) => (k % 3 === i ? (
              <rect key={k} x={150 + k * slice * scale} y={54 + i * 54} width={Math.max(1, Math.min(slice, span - k * slice) * scale - 1)} height={26} rx={3} fill={p.c} opacity={0.7} />
            ) : null))}
          </g>
        ))}
        <line x1={150 + t * scale} y1={44} x2={150 + t * scale} y2={214} stroke={K.task} strokeWidth={2} />
        <Txt x={150 + t * scale} y={232} size={12} color={K.task}>now</Txt>
        <Box x={400} y={268} w={380} h={46} color={PROCS[running].c} on label={`running: ${PROCS[running].n} · others wait, registers saved`} size={14} />
      </Stage>
      <Controls>
        <Slider label="time slice" value={slice} min={1} max={40} onChange={setSlice} fmt={(v) => `${v} ms`} />
        <Readout items={[
          ['switches per second', Math.round(1000 / slice)],
          ['longest wait', `${slice * 2} ms`, slice * 2 <= 40],
          ['time lost to switching', `${((sw / slice) * 100).toFixed(1)}%`, sw / slice < 0.02],
        ]} />
      </Controls>
    </>
  );
}

const EXC = [
  { k: 'read()', kind: 'trap', from: 'program', text: 'a system call: a deliberate request; the kernel reads the file and returns', back: true, color: K.os },
  { k: 'timer tick', kind: 'interrupt', from: 'device', text: 'from a device: the kernel may switch to another process, then returns', back: true, color: K.net },
  { k: 'touch a page on disk', kind: 'fault', from: 'program', text: 'an error the kernel can fix: it loads the page and runs the instruction again', back: true, color: K.cpu },
  { k: 'memory hardware error', kind: 'abort', from: 'hardware', text: 'an error it cannot recover from: the process is ended', back: false, color: K.bad },
];
function Kernel() {
  const [e, setE] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const fire = (i: number) => { setE(i); setTick(tick + 1); setLog([`${EXC[i].kind}: ${EXC[i].k}`, ...log].slice(0, 4)); };
  const x = e === null ? 400 : 180 + e * 150;
  return (
    <>
      <Stage h={320} label="User mode and kernel mode">
        <rect x={20} y={30} width={760} height={110} rx={12} fill={K.proc + '18'} stroke={K.proc} />
        <Txt x={36} y={54} anchor="start" size={14} weight={700} color={K.proc}>user mode · cannot touch hardware</Txt>
        <rect x={20} y={170} width={760} height={110} rx={12} fill={K.os + '18'} stroke={K.os} />
        <Txt x={36} y={194} anchor="start" size={14} weight={700} color={K.os}>kernel mode · full access</Txt>
        <Box x={400} y={96} w={200} h={50} label="your program" color={K.proc} />
        {e !== null && (
          <>
            <Packet run={tick} x1={x} y1={110} x2={x} y2={226} color={EXC[e].color} ms={500} />
            <Box x={x} y={236} w={140} h={44} label={EXC[e].kind} color={EXC[e].color} on />
            {EXC[e].back && <Arrow x1={x + 40} y1={212} x2={x + 40} y2={130} color={EXC[e].color} dash="5 5" />}
            <Txt x={400} y={306} size={14} color={EXC[e].back ? K.ink : K.bad}>{EXC[e].text}</Txt>
          </>
        )}
        {e === null && <Txt x={400} y={306} size={14} color={K.dim}>pick an event below</Txt>}
        {log.map((l, i) => <Txt key={i + l} x={770} y={60 + i * 18} anchor="end" size={11} mono color={K.dim}>{l}</Txt>)}
      </Stage>
      <Controls>
        {EXC.map((x, i) => <Btn key={x.k} on={e === i} onClick={() => fire(i)}>{x.k}</Btn>)}
      </Controls>
    </>
  );
}

type FState = 'start' | 'forked' | 'exec' | 'exited' | 'reaped';
function Fork() {
  const [s, setS] = useState<FState>('start');
  const child = s !== 'start';
  const childProg = s === 'forked' ? 'bash (copy)' : 'ls';
  return (
    <>
      <Stage h={320} label="fork, exec, wait">
        <Box x={200} y={70} w={220} h={70} label="bash · pid 100" sub={s === 'start' ? 'parent' : s === 'reaped' ? 'collected status 0' : s === 'exited' ? 'not waited yet' : 'fork() returned 101'} color={K.proc} on />
        {child && s !== 'reaped' && (
          <>
            <Arrow x1={260} y1={108} x2={500} y2={180} color={K.proc} />
            <Box x={560} y={210} w={240} h={74} label={`${s === 'exited' ? 'zombie' : childProg} · pid 101`} sub={s === 'forked' ? 'fork() returned 0' : s === 'exec' ? 'exec("ls") replaced the program' : 'exited with status 0'} color={s === 'exited' ? K.dim : s === 'exec' ? K.net : K.proc} on={s !== 'exited'} />
          </>
        )}
        {s === 'reaped' && <Txt x={560} y={214} size={14} color={K.good}>pid 101 is gone from the process table</Txt>}
        {s === 'exited' && <Txt x={560} y={272} size={13} color={K.bad}>stays in the table until the parent calls wait()</Txt>}
        <Txt x={200} y={150} size={13} mono color={K.dim}>{s === 'start' ? '$ ls' : s === 'reaped' ? '$ _' : 'wait(&status) …'}</Txt>
      </Stage>
      <Controls>
        <Btn onClick={() => setS('forked')} disabled={s !== 'start'}>fork()</Btn>
        <Btn onClick={() => setS('exec')} disabled={s !== 'forked'}>child: exec("ls")</Btn>
        <Btn onClick={() => setS('exited')} disabled={s !== 'exec'}>child exits</Btn>
        <Btn onClick={() => setS('reaped')} disabled={s !== 'exited'}>parent: wait()</Btn>
        <Btn onClick={() => setS('start')}>Reset</Btn>
      </Controls>
    </>
  );
}

function Fds() {
  const init: (string | null)[] = ['keyboard', 'terminal', 'terminal'];
  const [t, setT] = useState(init);
  const [sel, setSel] = useState<number | null>(null);
  const lowest = () => { const i = t.indexOf(null); return i < 0 ? t.length : i; };
  const put = (name: string) => { const i = lowest(); const n = [...t]; n[i] = name; setT(n); setSel(i); };
  const NAMES = ['standard input', 'standard output', 'standard error'];
  return (
    <>
      <Stage h={320} label="File descriptors">
        <Txt x={180} y={28} size={13} color={K.dim}>the process's descriptor table</Txt>
        {t.map((f, i) => (
          <g key={i} onClick={() => f && setSel(i)} style={{ cursor: f ? 'pointer' : undefined }}>
            <rect x={60} y={40 + i * 40} width={240} height={34} rx={6} fill={sel === i ? K.task + '33' : K.card} stroke={K.os} strokeWidth={sel === i ? 3 : 1.5} />
            <Txt x={80} y={62 + i * 40} anchor="start" size={15} mono weight={700}>{i}</Txt>
            <Txt x={110} y={62 + i * 40} anchor="start" size={13} color={f ? K.ink : K.dim}>{f ?? '(free)'}{i < 3 && f ? ` · ${NAMES[i]}` : ''}</Txt>
            {f && <Arrow x1={302} y1={57 + i * 40} x2={520} y2={57 + i * 40} color={f.includes('socket') ? K.net : f.includes('.txt') ? K.disk : K.dim} />}
            {f && <Txt x={530} y={62 + i * 40} anchor="start" size={14} mono>{f}</Txt>}
          </g>
        ))}
      </Stage>
      <Controls>
        <Btn onClick={() => put('notes.txt')}>open("notes.txt")</Btn>
        <Btn onClick={() => put('socket → 93.184.216.34:443')}>socket()</Btn>
        <Btn onClick={() => { if (sel === null) return; const n = [...t]; n[sel] = null; while (n.length > 3 && n[n.length - 1] === null) n.pop(); setT(n); setSel(null); }} disabled={sel === null}>close({sel ?? '?'})</Btn>
        <Btn onClick={() => { const n = [...t]; n[1] = 'out.txt'; setT(n); setSel(1); }}>shell redirect: &gt; out.txt</Btn>
        <Btn onClick={() => { setT(init); setSel(null); }}>Reset</Btn>
        <Readout items={[['next open gets', lowest()]]} />
      </Controls>
    </>
  );
}

function Signals() {
  const [handles, setHandles] = useState(true);
  const [state, setState] = useState<{ msg: string; alive: boolean; grace: number | null }>({ msg: 'running', alive: true, grace: null });
  useTicker(state.grace !== null && state.grace > 0, 300, () => setState((s) => (s.grace === null ? s : { ...s, grace: s.grace - 1 })));
  useEffect(() => {
    if (state.grace === 0) setState({ msg: 'grace period over → SIGKILL: ended at once, no cleanup', alive: false, grace: null });
  }, [state.grace]);
  const send = (sig: string) => {
    if (!state.alive) return;
    if (sig === 'KILL') return setState({ msg: 'SIGKILL cannot be caught: the kernel ends the process', alive: false, grace: null });
    if (sig === 'INT') return setState({ msg: handles ? 'SIGINT (Ctrl-C) caught: saved work, then exited' : 'SIGINT: default action, the process ends', alive: false, grace: null });
    if (sig === 'TERM') return setState({ msg: handles ? 'SIGTERM caught: closed connections, flushed logs, exited cleanly' : 'SIGTERM: default action, the process ends without cleanup', alive: false, grace: null });
    if (sig === 'STOP') return setState(handles ? { msg: 'docker stop: SIGTERM sent, the app shuts down cleanly', alive: false, grace: null } : { msg: 'docker stop: SIGTERM sent… the app ignores it', alive: true, grace: 10 });
  };
  return (
    <>
      <Stage h={300} label="Signals">
        <Box x={400} y={110} w={300} h={100} label={state.alive ? 'web server · pid 4242' : 'process ended'} sub={handles ? 'has a SIGTERM handler' : 'no handler'} color={state.alive ? K.proc : K.dim} on={state.alive} />
        <Txt x={400} y={210} size={15} color={state.alive ? K.ink : K.bad} weight={600}>{state.msg}</Txt>
        {state.grace !== null && <Txt x={400} y={250} size={18} mono color={K.bad} weight={800}>grace period: {state.grace} s</Txt>}
      </Stage>
      <Controls>
        <Btn on={handles} onClick={() => setHandles(!handles)}>app handles SIGTERM</Btn>
        <Btn onClick={() => send('INT')} disabled={!state.alive}>Ctrl-C (SIGINT)</Btn>
        <Btn onClick={() => send('TERM')} disabled={!state.alive}>kill (SIGTERM)</Btn>
        <Btn onClick={() => send('KILL')} disabled={!state.alive}>kill -9 (SIGKILL)</Btn>
        <Btn onClick={() => send('STOP')} disabled={!state.alive || state.grace !== null}>docker stop</Btn>
        <Btn onClick={() => setState({ msg: 'running', alive: true, grace: null })}>Restart</Btn>
      </Controls>
    </>
  );
}

export const ch05: ChapterLab = {
  beats: ['intro', 'proc', 'kernel', 'q1', 'fork', 'fds', 'signals', 'q2', 'wrap', 'final1', 'final2', 'finish'],
  scenes: {
    proc: { title: 'Context switches', try: 'Change the time slice: short slices feel smoother but cost more switching.', Scene: Proc },
    kernel: { title: 'Exceptions and system calls', try: 'Fire each kind of exception and see which ones return to the program.', Scene: Kernel },
    fork: { title: 'fork, exec, wait', try: 'Start ls the way a shell does, and skip wait() to make a zombie.', Scene: Fork },
    fds: { title: 'File descriptors', try: 'Open, close and redirect, and watch which number each new file gets.', Scene: Fds },
    signals: { title: 'Signals', try: 'Turn off the handler, then stop the container with docker stop.', Scene: Signals },
  },
};
