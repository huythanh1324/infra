// Lesson 3, Inside the CPU.
import { useState } from 'react';
import { Arrow, Box, Btn, Controls, K, Readout, Slider, Stage, Txt, useTicker } from './kit';
import type { ChapterLab } from './types';

type Regs = { r1: number; r2: number };
const PROG: { text: string; run: (r: Regs) => { r: Regs; jump?: number; halt?: boolean } }[] = [
  { text: 'r1 = 0', run: (r) => ({ r: { ...r, r1: 0 } }) },
  { text: 'r2 = 3', run: (r) => ({ r: { ...r, r2: 3 } }) },
  { text: 'r1 = r1 + r2', run: (r) => ({ r: { ...r, r1: r.r1 + r.r2 } }) },
  { text: 'r2 = r2 - 1', run: (r) => ({ r: { ...r, r2: r.r2 - 1 } }) },
  { text: 'if r2 != 0 jump 2', run: (r) => ({ r, jump: r.r2 !== 0 ? 2 : undefined }) },
  { text: 'halt', run: (r) => ({ r, halt: true }) },
];
const PHASES = ['fetch', 'decode', 'execute'] as const;

function Loop() {
  const init = { pc: 0, phase: -1, regs: { r1: 0, r2: 0 }, halted: false, n: 0 };
  const [s, setS] = useState(init);
  const [auto, setAuto] = useState(false);
  const next = () => setS((s) => {
    if (s.halted) return s;
    const phase = (s.phase + 1) % 3;
    if (phase < 2) return { ...s, phase };
    const out = PROG[s.pc].run(s.regs);
    return { ...s, phase, regs: out.r, pc: out.halt ? s.pc : out.jump ?? s.pc + 1, halted: !!out.halt, n: s.n + 1 };
  });
  useTicker(auto && !s.halted, 600, next);
  const ph = s.phase >= 0 ? PHASES[s.phase] : null;
  return (
    <>
      <Stage h={320} label="Fetch, decode, execute">
        <Txt x={150} y={30} size={13} color={K.dim}>memory (instructions)</Txt>
        {PROG.map((p, i) => (
          <g key={i}>
            <rect x={40} y={44 + i * 42} width={230} height={36} rx={6} fill={i === s.pc ? K.mem + '33' : K.card} stroke={K.mem} strokeWidth={i === s.pc ? 3 : 1.5} />
            <Txt x={52} y={67 + i * 42} anchor="start" size={13} color={K.dim} mono>{i}</Txt>
            <Txt x={76} y={67 + i * 42} anchor="start" size={14} mono>{p.text}</Txt>
          </g>
        ))}
        <rect x={360} y={40} width={400} height={250} rx={14} fill={K.card} stroke={K.cpu} strokeWidth={2.5} />
        <Txt x={560} y={64} weight={700} color={K.cpu}>processor</Txt>
        <Box x={450} y={110} w={140} h={54} label={`PC = ${s.pc}`} mono color={K.cpu} on={ph === 'fetch' || ph === 'execute'} />
        <Box x={660} y={110} w={150} h={54} label={ph === 'fetch' || ph === 'decode' || ph === 'execute' ? PROG[s.pc]?.text ?? '' : '—'} size={12} mono color={K.proc} on={ph === 'decode'} sub="instruction" />
        <Box x={450} y={200} w={140} h={54} label={`r1 = ${s.regs.r1}`} mono color={K.cpu} on={ph === 'execute'} />
        <Box x={660} y={200} w={150} h={54} label={`r2 = ${s.regs.r2}`} mono color={K.cpu} on={ph === 'execute'} />
        {PHASES.map((p, i) => (
          <g key={p}>
            <rect x={400 + i * 120} y={250} width={110} height={28} rx={14} fill={ph === p ? K.task : K.bg} />
            <Txt x={455 + i * 120} y={269} size={13} weight={700} color={ph === p ? '#fff' : K.dim}>{p}</Txt>
          </g>
        ))}
        {ph === 'fetch' && <Arrow x1={272} y1={62 + s.pc * 42} x2={380} y2={110} color={K.mem} />}
      </Stage>
      <Controls>
        <Btn onClick={next} disabled={s.halted}>Step ({ph ? PHASES[(s.phase + 1) % 3] : 'fetch'})</Btn>
        <Btn on={auto} onClick={() => setAuto(!auto)} disabled={s.halted}>{auto ? 'Pause' : 'Run'}</Btn>
        <Btn onClick={() => { setS(init); setAuto(false); }}>Reset</Btn>
        <Readout items={[['instructions run', s.n], ['state', s.halted ? `halted · r1 = 3 + 2 + 1 = ${s.regs.r1}` : 'running']]} />
      </Controls>
    </>
  );
}

const FRAMES = [
  { fn: 'main', locals: ['int total'], ret: null },
  { fn: 'area', locals: ['int w', 'int h'], ret: '0x401a2c (in main)' },
  { fn: 'square', locals: ['int x'], ret: '0x4011f0 (in area)' },
  { fn: 'abs', locals: ['int v'], ret: '0x401130 (in square)' },
];
function Regs() {
  const [d, setD] = useState(1);
  const fr = FRAMES.slice(0, d);
  const top = 0x7ff0;
  const H = 54;
  return (
    <>
      <Stage h={320} label="The call stack">
        <Txt x={230} y={24} size={13} color={K.dim}>the stack (grows downward)</Txt>
        {fr.map((f, i) => {
          const y = 36 + i * (H + 10);
          return (
            <g key={f.fn}>
              <rect x={60} y={y} width={340} height={H} rx={8} fill={i === d - 1 ? K.proc + '33' : K.card} stroke={K.proc} strokeWidth={2} />
              <Txt x={74} y={y + 22} anchor="start" size={14} weight={700} mono>{f.fn}()</Txt>
              <Txt x={74} y={y + 42} anchor="start" size={12} color={K.dim} mono>{f.ret ? `return to ${f.ret}` : 'called by the OS'} · {f.locals.join(', ')}</Txt>
              <Txt x={52} y={y + 16} anchor="end" size={11} color={K.dim} mono>{(top - i * 0x30).toString(16)}</Txt>
            </g>
          );
        })}
        <Arrow x1={470} y1={36 + (d - 1) * (H + 10) + H} x2={404} y2={36 + (d - 1) * (H + 10) + H} color={K.cpu} />
        <Txt x={476} y={40 + (d - 1) * (H + 10) + H} anchor="start" size={14} mono color={K.cpu}>rsp = {(top - (d - 1) * 0x30 - 0x30).toString(16)}</Txt>
        <rect x={560} y={50} width={200} height={130} rx={12} fill={K.card} stroke={K.cpu} strokeWidth={2} />
        <Txt x={660} y={74} weight={700} color={K.cpu}>registers</Txt>
        <Txt x={580} y={104} anchor="start" size={14} mono>pc  → {FRAMES[d - 1].fn}()</Txt>
        <Txt x={580} y={130} anchor="start" size={14} mono>rsp → frame {d}</Txt>
        <Txt x={580} y={156} anchor="start" size={14} mono>rax = result</Txt>
      </Stage>
      <Controls>
        <Btn onClick={() => setD(d + 1)} disabled={d >= FRAMES.length}>call {FRAMES[Math.min(d, FRAMES.length - 1)].fn}()</Btn>
        <Btn onClick={() => setD(d - 1)} disabled={d <= 1}>return</Btn>
        <Readout items={[['depth', d], ['on return', d > 1 ? `pop ${FRAMES[d - 1].ret} into pc` : 'main returns to the OS']]} />
      </Controls>
    </>
  );
}

const ST = ['F', 'D', 'X', 'M', 'W'];
const ST_NAME = 'fetch · decode · execute · memory · write back';
function Pipe() {
  const [n, setN] = useState(5);
  const [piped, setPiped] = useState(true);
  const [c, setC] = useState(0);
  const total = piped ? 5 + n - 1 : 5 * n;
  useTicker(c < total, 350, () => setC((x) => Math.min(total, x + 1)));
  const cw = Math.min(30, 680 / total);
  const done = Array.from({ length: n }, (_, i) => (piped ? i + 5 : (i + 1) * 5)).filter((t) => t <= c).length;
  return (
    <>
      <Stage h={320} label="Pipelining">
        <Txt x={400} y={22} size={13} color={K.dim}>{ST_NAME} · one column = one clock cycle</Txt>
        {Array.from({ length: n }, (_, i) =>
          ST.map((st, s) => {
            const t = piped ? i + s : i * 5 + s;
            const vis = t < c;
            return (
              <g key={`${i}-${s}`} opacity={vis ? 1 : 0.12}>
                <rect x={100 + t * cw} y={40 + i * 32} width={cw - 2} height={28} rx={4} fill={[K.mem, K.proc, K.cpu, K.os, K.net][s] + '55'} stroke={[K.mem, K.proc, K.cpu, K.os, K.net][s]} />
                {cw > 18 && <Txt x={100 + t * cw + cw / 2 - 1} y={59 + i * 32} size={12} weight={700}>{st}</Txt>}
              </g>
            );
          }),
        )}
        {Array.from({ length: n }, (_, i) => <Txt key={i} x={90} y={59 + i * 32} anchor="end" size={13} mono color={K.dim}>i{i + 1}</Txt>)}
        <line x1={100 + c * cw} y1={34} x2={100 + c * cw} y2={44 + n * 32} stroke={K.task} strokeWidth={2} />
      </Stage>
      <Controls>
        <Btn on={piped} onClick={() => { setPiped(true); setC(0); }}>pipelined</Btn>
        <Btn on={!piped} onClick={() => { setPiped(false); setC(0); }}>one at a time</Btn>
        <Slider label="instructions" value={n} min={1} max={8} onChange={(v) => { setN(v); setC(0); }} />
        <Btn onClick={() => setC(0)}>Replay</Btn>
        <Readout items={[['cycle', `${c} / ${total}`], ['finished', done], ['with 5 stages', `${5 + n - 1} vs ${5 * n} cycles`]]} />
      </Controls>
    </>
  );
}

function rand(seed: number) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}
function Branch() {
  const [sorted, setSorted] = useState(false);
  const [seed, setSeed] = useState(7);
  const r = rand(seed);
  const data = Array.from({ length: 48 }, () => Math.floor(r() * 256));
  if (sorted) data.sort((a, b) => a - b);
  // a 2-bit saturating counter: 0-1 predict "not taken", 2-3 predict "taken"
  let ctr = 1;
  const rows = data.map((x) => {
    const taken = x >= 128;
    const pred = ctr >= 2;
    ctr = Math.max(0, Math.min(3, ctr + (taken ? 1 : -1)));
    return { x, taken, ok: pred === taken };
  });
  const miss = rows.filter((x) => !x.ok).length;
  const cycles = data.length * 2 + miss * 15;
  return (
    <>
      <Stage h={300} label="Branch prediction">
        <Txt x={400} y={28} size={15} mono>for x in data: if (x &gt;= 128) sum += x</Txt>
        {rows.map((row, i) => {
          const cx = 52 + (i % 24) * 29, cy = 80 + Math.floor(i / 24) * 96;
          return (
            <g key={i}>
              <rect x={cx - 12} y={cy - 12 - (row.x / 255) * 26} width={24} height={(row.x / 255) * 26 + 2} rx={2} fill={row.taken ? K.cpu : K.mem} opacity={0.7} />
              <circle cx={cx} cy={cy + 12} r={9} fill={row.ok ? K.good : K.bad} />
              <Txt x={cx} y={cy + 16} size={11} color="#fff" weight={800}>{row.ok ? '✓' : '✗'}</Txt>
            </g>
          );
        })}
        <Txt x={40} y={270} anchor="start" size={14} color={K.dim}>bars: the data · dots: did the predictor guess the branch right?</Txt>
      </Stage>
      <Controls>
        <Btn on={!sorted} onClick={() => setSorted(false)}>random data</Btn>
        <Btn on={sorted} onClick={() => setSorted(true)}>sorted data</Btn>
        <Btn onClick={() => setSeed(seed + 1)}>new data</Btn>
        <Readout items={[['mispredicted', `${miss} of ${data.length}`, miss < 8], ['cost', `≈ ${cycles} cycles (15 lost per miss)`]]} />
      </Controls>
    </>
  );
}

export const ch03: ChapterLab = {
  beats: ['intro', 'loop', 'regs', 'q1', 'pipe', 'branch', 'q2', 'wrap', 'final1', 'final2', 'finish'],
  scenes: {
    loop: { title: 'Fetch, decode, execute', try: 'Step the processor and watch the jump send the PC back to 2.', Scene: Loop },
    regs: { title: 'Registers and the stack', try: 'Call functions to grow the stack, then return to pop the frames.', Scene: Regs },
    pipe: { title: 'Pipelining', try: 'Compare pipelined with one at a time for 5 instructions.', Scene: Pipe },
    branch: { title: 'Branch prediction', try: 'Switch from random to sorted data and count the wrong guesses.', Scene: Branch },
  },
};
