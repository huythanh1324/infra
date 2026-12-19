// Lesson 1, From source code to a running program.
import { useState } from 'react';
import { Arrow, Bit, Box, Btn, Controls, K, MONO, Packet, Readout, Stage, Txt, bits8, hex } from './kit';
import type { ChapterLab } from './types';

function Bits() {
  const [n, setN] = useState(65);
  const b = bits8(n);
  const ch = n >= 32 && n < 127 ? String.fromCharCode(n) : '·';
  const flip = (i: number) => setN(n ^ (1 << (7 - i)));
  return (
    <>
      <Stage h={300} label="One byte read three ways">
        <Txt x={400} y={34} color={K.dim}>one byte in memory · click a bit to flip it</Txt>
        {b.map((v, i) => <Bit key={i} x={176 + i * 56} y={56} v={v} onClick={() => flip(i)} />)}
        <Arrow x1={400} y1={124} x2={150} y2={176} />
        <Arrow x1={400} y1={124} x2={400} y2={176} />
        <Arrow x1={400} y1={124} x2={650} y2={176} />
        <Box x={150} y={230} w={200} h={90} color={K.proc} label={<tspan fontSize={36} fontFamily={MONO}>{ch}</tspan>} />
        <Txt x={150} y={296} color={K.dim} size={14}>read as text</Txt>
        <Box x={400} y={230} w={200} h={90} color={K.cpu} label={<tspan fontSize={36} fontFamily={MONO}>{n}</tspan>} />
        <Txt x={400} y={296} color={K.dim} size={14}>read as a number</Txt>
        <rect x={600} y={185} width={100} height={90} rx={10} fill={`rgb(${n},${n},${n})`} stroke={K.mem} strokeWidth={2} />
        <Txt x={650} y={296} color={K.dim} size={14}>read as a pixel</Txt>
      </Stage>
      <Controls>
        <Btn onClick={() => setN(65)}>A</Btn>
        <Btn onClick={() => setN(97)}>a</Btn>
        <Btn onClick={() => setN(48)}>0 (the character)</Btn>
        <Btn onClick={() => setN(255)}>all ones</Btn>
        <Readout items={[['hex', hex(n)]]} />
      </Controls>
    </>
  );
}

const STAGES = [
  { file: 'greet.c', tool: null, kind: 'C source (text)', body: '#include <stdio.h>\n\nint main(void) {\n  printf("hello\\n");\n  return 0;\n}' },
  { file: 'greet.i', tool: 'preprocessor', kind: 'C with headers pasted in', body: '/* ...hundreds of lines from stdio.h... */\nint printf(const char *fmt, ...);\n\nint main(void) {\n  printf("hello\\n");\n  return 0;\n}' },
  { file: 'greet.s', tool: 'compiler', kind: 'assembly (text)', body: 'main:\n  sub   rsp, 8\n  lea   rdi, [msg]\n  call  printf\n  xor   eax, eax\n  add   rsp, 8\n  ret' },
  { file: 'greet.o', tool: 'assembler', kind: 'object file (binary)', body: '48 83 ec 08 48 8d 3d 00 00 00 00\ne8 00 00 00 00 31 c0 48 83 c4 08 c3\n\nsymbols: defines main · uses printf\n(printf\'s address is still blank: 00 00 00 00)' },
  { file: 'greet', tool: 'linker', kind: 'executable (binary)', body: '48 83 ec 08 48 8d 3d 1d 0e 00 00\ne8 4b 0f 00 00 31 c0 48 83 c4 08 c3\n\nprintf joined in from the C library\n(every address is now filled in)' },
];

function Pipe() {
  const [k, setK] = useState(0);
  const s = STAGES[k];
  return (
    <>
      <Stage h={330} label="The build pipeline">
        {STAGES.map((st, i) => (
          <g key={st.file}>
            <Box x={80 + i * 160} y={50} w={120} h={46} label={st.file} mono size={14} color={i <= k ? K.proc : K.dim} on={i === k} onClick={() => setK(i)} />
            {i > 0 && (
              <>
                <Arrow x1={80 + (i - 1) * 160 + 62} y1={50} x2={80 + i * 160 - 64} y2={50} color={i <= k ? K.ink : K.line} />
                <Txt x={80 + i * 160 - 80} y={96} size={12} color={i <= k ? K.ink : K.dim}>{st.tool}</Txt>
              </>
            )}
          </g>
        ))}
        <rect x={40} y={118} width={720} height={196} rx={10} fill="#1d2b27" />
        <Txt x={60} y={142} anchor="start" size={13} color="#f0b45a" mono>{s.file} · {s.kind}</Txt>
        {s.body.split('\n').map((line, i) => (
          <Txt key={i} x={60} y={168 + i * 20} anchor="start" size={14} color="#e9e4d8" mono style={{ whiteSpace: 'pre' }}>{line}</Txt>
        ))}
      </Stage>
      <Controls>
        <Btn onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0}>← Back</Btn>
        <Btn onClick={() => setK(Math.min(STAGES.length - 1, k + 1))} disabled={k === STAGES.length - 1}>
          Run {STAGES[Math.min(k + 1, STAGES.length - 1)].tool ?? ''} →
        </Btn>
        <Readout items={[['step', `${k + 1} of ${STAGES.length}`]]} />
      </Controls>
    </>
  );
}

function Link() {
  const [libc, setLibc] = useState(true);
  const [util, setUtil] = useState(false);
  const [dup, setDup] = useState(false);
  const objs = [
    { name: 'greet.o', x: 150, defs: ['main'], uses: util ? ['printf', 'shout'] : ['printf'], on: true },
    { name: 'util.o', x: 400, defs: dup ? ['shout', 'main'] : ['shout'], uses: ['puts'], on: util },
    { name: 'libc.so', x: 650, defs: ['printf', 'puts', 'malloc'], uses: [], on: libc },
  ].filter((o) => o.on);
  const defs: Record<string, number> = {};
  for (const o of objs) for (const d of o.defs) defs[d] = (defs[d] ?? 0) + 1;
  const errors = [
    ...[...new Set(objs.flatMap((o) => o.uses))].filter((u) => !defs[u]).map((u) => `undefined reference to '${u}'`),
    ...Object.entries(defs).filter(([, c]) => c > 1).map(([d]) => `multiple definition of '${d}'`),
  ];
  const where = (name: string) => objs.find((o) => o.defs.includes(name));
  return (
    <>
      <Stage h={320} label="The linker matches every use to one definition">
        {objs.map((o) => (
          <g key={o.name}>
            <rect x={o.x - 100} y={30} width={200} height={170} rx={12} fill={K.card} stroke={o.name.endsWith('.so') ? K.os : K.proc} strokeWidth={2} />
            <Txt x={o.x} y={56} weight={700} mono>{o.name}</Txt>
            <Txt x={o.x - 88} y={84} anchor="start" size={12} color={K.dim}>defines</Txt>
            {o.defs.map((d, i) => <Txt key={d} x={o.x - 88} y={104 + i * 20} anchor="start" size={14} mono color={defs[d] > 1 ? K.bad : K.good}>{d}</Txt>)}
            <Txt x={o.x + 10} y={84} anchor="start" size={12} color={K.dim}>uses</Txt>
            {o.uses.map((u, i) => {
              const d = where(u);
              return <Txt key={u} x={o.x + 10} y={104 + i * 20} anchor="start" size={14} mono color={d ? K.good : K.bad}>{u} {d ? '✓' : '✗'}</Txt>;
            })}
          </g>
        ))}
        <rect x={40} y={222} width={720} height={82} rx={10} fill={errors.length ? K.bad + '22' : K.good + '22'} stroke={errors.length ? K.bad : K.good} />
        {errors.length ? (
          errors.slice(0, 3).map((e, i) => <Txt key={e} x={60} y={250 + i * 22} anchor="start" size={14} mono color={K.bad}>ld: error: {e}</Txt>)
        ) : (
          <Txt x={400} y={270} color={K.good} weight={700}>every use matched to exactly one definition → ./greet written</Txt>
        )}
      </Stage>
      <Controls>
        <Btn on={libc} onClick={() => setLibc(!libc)}>link the C library</Btn>
        <Btn on={util} onClick={() => setUtil(!util)}>add util.o (greet calls shout)</Btn>
        <Btn on={dup} onClick={() => setDup(!dup)} disabled={!util}>util.o also defines main</Btn>
      </Controls>
    </>
  );
}

const RUN_STEPS = [
  { from: 'disk', to: 'mem', text: 'the loader copies code and data from disk into memory', ns: 5_000_000 },
  { from: 'mem', to: 'cpu', text: 'the processor fetches the instructions, one after another', ns: 2_000 },
  { from: 'cpu', to: 'cpu', text: 'it runs them (a few thousand instructions)', ns: 1_000 },
  { from: 'cpu', to: 'screen', text: 'the greeting travels to the display', ns: 50_000 },
];
const POS: Record<string, [number, number]> = { disk: [110, 130], mem: [330, 130], cpu: [550, 130], screen: [710, 130] };

function Run() {
  const [k, setK] = useState(-1);
  const [tick, setTick] = useState(0);
  const step = () => { setK((k + 1) % RUN_STEPS.length); setTick(tick + 1); };
  const done = RUN_STEPS.slice(0, k + 1);
  const total = done.reduce((s, x) => s + x.ns, 0);
  const cur = RUN_STEPS[k];
  return (
    <>
      <Stage h={320} label="Loading and running a program">
        <Box x={110} y={130} w={150} h={80} label="disk" sub="./greet" color={K.disk} on={cur?.from === 'disk'} />
        <Box x={330} y={130} w={150} h={80} label="main memory" color={K.mem} on={cur?.to === 'mem' || cur?.from === 'mem'} />
        <Box x={550} y={130} w={150} h={80} label="processor" color={K.cpu} on={cur?.to === 'cpu' || cur?.from === 'cpu'} />
        <Box x={710} y={130} w={110} h={80} label="display" sub={k >= 3 ? 'hello' : ''} color={K.net} on={cur?.to === 'screen'} />
        <Arrow x1={188} y1={130} x2={252} y2={130} /><Arrow x1={408} y1={130} x2={472} y2={130} /><Arrow x1={628} y1={130} x2={652} y2={130} />
        {cur && cur.from !== cur.to && <Packet run={tick} x1={POS[cur.from][0]} y1={92} x2={POS[cur.to][0]} y2={92} ms={600} />}
        <Txt x={400} y={44} color={K.ink} weight={600}>{cur ? cur.text : 'type ./greet in a shell, then press Next step'}</Txt>
        <Txt x={60} y={222} anchor="start" size={13} color={K.dim}>where the time went</Txt>
        {RUN_STEPS.map((s, i) => {
          const w = i <= k ? Math.max(3, (s.ns / 5_053_000) * 680) : 0;
          return (
            <g key={i}>
              <rect x={60} y={236 + i * 18} width={w} height={13} rx={3} fill={[K.disk, K.mem, K.cpu, K.net][i]} style={{ transition: 'width .4s' }} />
              {i <= k && <Txt x={66 + w} y={247 + i * 18} anchor="start" size={12} color={K.dim}>{(s.ns / 1e6).toFixed(3)} ms</Txt>}
            </g>
          );
        })}
      </Stage>
      <Controls>
        <Btn onClick={step}>{k === RUN_STEPS.length - 1 ? 'Run again' : 'Next step'}</Btn>
        <Readout items={[['total', `${(total / 1e6).toFixed(2)} ms`], ['copying from disk', total ? `${Math.round((done[0]?.ns ?? 0) / total * 100)} %` : '-']]} />
      </Controls>
    </>
  );
}

export const ch01: ChapterLab = {
  beats: ['greet', 'intro', 'bits', 'pipe', 'q1', 'link', 'run', 'q2', 'wrap', 'final1', 'final2', 'finish'],
  scenes: {
    bits: { title: 'Bits plus context', try: 'Flip bits and watch the same byte change as a letter, a number and a pixel.', Scene: Bits },
    pipe: { title: 'The build pipeline', try: 'Step greet.c through each tool and look at what comes out.', Scene: Pipe },
    link: { title: 'Symbols and linking', try: 'Unlink the C library, or define main twice, and read the linker error.', Scene: Link },
    run: { title: 'Loading and running', try: 'Step through a run and see which part takes the time.', Scene: Run },
  },
};
