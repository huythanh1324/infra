// Lesson 2, Bits, bytes and integers.
import { useState } from 'react';
import { Bit, Box, Btn, Controls, K, Readout, Slider, Stage, Txt, bits8, hex } from './kit';
import type { ChapterLab } from './types';

const W = [128, 64, 32, 16, 8, 4, 2, 1];
const signed8 = (n: number) => (n & 0x80 ? n - 256 : n);

function Binary() {
  const [n, setN] = useState(13);
  const b = bits8(n);
  const parts = W.filter((_, i) => b[i]);
  return (
    <>
      <Stage h={300} label="Place values of a byte">
        <Txt x={400} y={30} color={K.dim}>click bits to turn them on · each place is worth double the one to its right</Txt>
        {b.map((v, i) => <Bit key={i} x={176 + i * 56} y={70} v={v} weight={W[i]} onClick={() => setN(n ^ W[i])} />)}
        <Txt x={400} y={170} size={20} mono>{parts.length ? parts.join(' + ') : '0'} = <tspan fontWeight={800} fill={K.task}>{n}</tspan></Txt>
        <rect x={176} y={196} width={220} height={8} rx={4} fill={K.mem} opacity={0.5} />
        <rect x={400} y={196} width={220} height={8} rx={4} fill={K.mem} opacity={0.5} />
        <Box x={286} y={248} w={120} h={60} label={(n >> 4).toString(16).toUpperCase()} size={30} mono color={K.mem} />
        <Box x={510} y={248} w={120} h={60} label={(n & 15).toString(16).toUpperCase()} size={30} mono color={K.mem} />
        <Txt x={680} y={256} size={22} mono color={K.task} weight={700}>{hex(n)}</Txt>
      </Stage>
      <Controls>
        <Btn onClick={() => setN(13)}>13</Btn>
        <Btn onClick={() => setN(0)}>clear</Btn>
        <Btn onClick={() => setN(Math.floor(Math.random() * 256))}>random</Btn>
        <Readout items={[['decimal', n], ['hex', hex(n)], ['binary', b.join('')]]} />
      </Controls>
    </>
  );
}

function Signed() {
  const [n, setN] = useState(255);
  const [sig, setSig] = useState(true);
  const b = bits8(n);
  const w = W.map((x, i) => (i === 0 && sig ? -128 : x));
  const parts = w.filter((_, i) => b[i]);
  const val = sig ? signed8(n) : n;
  return (
    <>
      <Stage h={300} label="Two's complement">
        <Txt x={400} y={30} color={K.dim}>{sig ? 'signed (two’s complement): the top bit weighs −128' : 'unsigned: every bit counts upward'}</Txt>
        {b.map((v, i) => <Bit key={i} x={176 + i * 56} y={70} v={v} weight={w[i]} color={i === 0 && sig ? K.bad : K.cpu} onClick={() => setN(n ^ W[i])} />)}
        <Txt x={400} y={170} size={18} mono>{parts.length ? parts.join(' + ').replace(/\+ -/g, '− ') : '0'} = <tspan fontWeight={800} fill={K.task}>{val}</tspan></Txt>
        <Box x={260} y={240} w={220} h={70} label={n} sub="as unsigned" color={sig ? K.dim : K.cpu} on={!sig} size={26} mono />
        <Box x={540} y={240} w={220} h={70} label={signed8(n)} sub="as signed" color={sig ? K.bad : K.dim} on={sig} size={26} mono />
      </Stage>
      <Controls>
        <Btn on={!sig} onClick={() => setSig(false)}>uint8</Btn>
        <Btn on={sig} onClick={() => setSig(true)}>int8</Btn>
        <Btn onClick={() => setN(255)}>11111111</Btn>
        <Btn onClick={() => setN(128)}>10000000</Btn>
        <Btn onClick={() => setN(127)}>01111111</Btn>
        <Btn onClick={() => setN((256 - n) & 255)}>negate (flip bits, add 1)</Btn>
      </Controls>
    </>
  );
}

function Wrap() {
  const [n, setN] = useState(250);
  const [flash, setFlash] = useState('');
  const add = (d: number) => {
    const raw = n + d;
    const next = ((raw % 256) + 256) % 256;
    const s0 = signed8(n), s1 = signed8(next);
    setFlash(raw > 255 || raw < 0 ? 'unsigned wrapped' : (d > 0 && s1 < s0) || (d < 0 && s1 > s0) ? 'signed overflow' : '');
    setN(next);
  };
  const b = bits8(n);
  const ang = (n / 256) * Math.PI * 2;
  return (
    <>
      <Stage h={300} label="Overflow wraps around">
        <circle cx={150} cy={150} r={110} fill={K.card} stroke={K.line} strokeWidth={14} />
        {[0, 64, 128, 192].map((v) => {
          const a = (v / 256) * Math.PI * 2;
          return <Txt key={v} x={150 + Math.sin(a) * 82} y={155 - Math.cos(a) * 82} size={13} color={K.dim} mono>{v}</Txt>;
        })}
        <line x1={150} y1={150} x2={150 + Math.sin(ang) * 100} y2={150 - Math.cos(ang) * 100} stroke={K.task} strokeWidth={5} strokeLinecap="round" style={{ transition: 'all .25s' }} />
        <circle cx={150} cy={150} r={7} fill={K.task} />
        {b.map((v, i) => <Bit key={i} x={330 + i * 54} y={60} v={v} w={54} />)}
        <Txt x={330} y={160} anchor="start" size={20} mono>unsigned: <tspan fontWeight={800}>{n}</tspan></Txt>
        <Txt x={330} y={195} anchor="start" size={20} mono>signed: <tspan fontWeight={800}>{signed8(n)}</tspan></Txt>
        {flash && <Txt x={560} y={250} size={20} color={K.bad} weight={800}>⚠ {flash}!</Txt>}
      </Stage>
      <Controls>
        <Btn onClick={() => add(1)}>+1</Btn>
        <Btn onClick={() => add(10)}>+10</Btn>
        <Btn onClick={() => add(-1)}>−1</Btn>
        <Btn onClick={() => { setN(255); setFlash(''); }}>set 255</Btn>
        <Btn onClick={() => { setN(127); setFlash(''); }}>set 127</Btn>
        <Readout items={[['a 32-bit ms counter wraps after', `${(2 ** 32 / 86_400_000).toFixed(1)} days`]]} />
      </Controls>
    </>
  );
}

const PRESETS = [0x12345678, 0x0000002a, 0xdeadbeef, 0x0a000001];
function Endian() {
  const [v, setV] = useState(PRESETS[0]);
  const [net, setNet] = useState(false);
  const bytes = [24, 16, 8, 0].map((s) => (v >>> s) & 255); // most significant first
  const little = [...bytes].reverse();
  const row = (y: number, list: number[], title: string, on: boolean, color: string, low: number) => (
    <g opacity={on ? 1 : 0.45}>
      <Txt x={40} y={y + 34} anchor="start" size={15} weight={700} color={color}>{title}</Txt>
      {list.map((b, i) => (
        <g key={i}>
          <Txt x={330 + i * 110} y={y - 8} size={12} color={K.dim} mono>address {0x100 + i}</Txt>
          <rect x={280 + i * 110} y={y} width={100} height={52} rx={8} fill={i === low ? K.task + '33' : K.card} stroke={color} strokeWidth={2} />
          <Txt x={330 + i * 110} y={y + 34} size={22} mono weight={700}>{b.toString(16).toUpperCase().padStart(2, '0')}</Txt>
        </g>
      ))}
    </g>
  );
  return (
    <>
      <Stage h={300} label="Byte order">
        <Txt x={400} y={36} size={22} mono weight={700}>{'0x' + v.toString(16).toUpperCase().padStart(8, '0')}<tspan fontSize={14} fill={K.dim} fontWeight={400}>  = {v >>> 0}</tspan></Txt>
        {row(90, little, 'little endian (x86, ARM)', !net, K.cpu, 0)}
        {row(200, bytes, 'big endian (network order)', net, K.net, 3)}
        <Txt x={400} y={290} size={13} color={K.dim}>the highlighted cell is the lowest byte</Txt>
      </Stage>
      <Controls>
        {PRESETS.map((p) => <Btn key={p} on={p === v} onClick={() => setV(p)}>{'0x' + p.toString(16).toUpperCase().padStart(8, '0')}</Btn>)}
        <Btn on={net} onClick={() => setNet(!net)}>{net ? 'htonl() done: ready to send' : 'convert for the network: htonl()'}</Btn>
      </Controls>
    </>
  );
}

function Float() {
  const [k, setK] = useState(3);
  const [step, setStep] = useState(0.1);
  let f = 0;
  for (let i = 0; i < k; i++) f += step;
  const cents = Math.round(step * 100) * k;
  const exact = (Math.round(step * 100) * k) / 100;
  const off = Math.abs(f - exact);
  return (
    <>
      <Stage h={300} label="Floating point is not exact">
        <Txt x={400} y={40} color={K.dim}>add {step} to itself {k} times</Txt>
        <Box x={220} y={130} w={330} h={100} color={off > 0 ? K.bad : K.good} label={<tspan fontSize={24}>{f.toPrecision(17).replace(/0+$/, '').replace(/\.$/, '')}</tspan>} sub="as a double (binary fraction)" mono on />
        <Box x={580} y={130} w={330} h={100} color={K.good} label={<tspan fontSize={24}>{cents} cents</tspan>} sub="as an integer number of cents" mono on />
        <Txt x={220} y={222} size={14} color={off > 0 ? K.bad : K.good}>{off > 0 ? `off by ${off.toExponential(2)}` : 'exact this time'}</Txt>
        <Txt x={580} y={222} size={14} color={K.good}>always exact: {exact.toFixed(2)}</Txt>
        <Txt x={400} y={274} size={15} mono color={K.ink}>0.1 + 0.2 == 0.3 → <tspan fill={K.bad} fontWeight={700}>{String(0.1 + 0.2 === 0.3)}</tspan></Txt>
      </Stage>
      <Controls>
        <Slider label="times" value={k} min={1} max={100} onChange={setK} />
        {[0.1, 0.25, 0.7].map((s) => <Btn key={s} on={s === step} onClick={() => setStep(s)}>step {s}</Btn>)}
      </Controls>
    </>
  );
}

export const ch02: ChapterLab = {
  beats: ['intro', 'binary', 'signed', 'q1', 'wrap8', 'endian', 'q2', 'float', 'wrap', 'final1', 'final2', 'finish'],
  scenes: {
    binary: { title: 'Place values', try: 'Turn bits on until the byte reads 13, then watch the two hex digits.', Scene: Binary },
    signed: { title: 'Two’s complement', try: 'Switch between uint8 and int8: the bits stay, the meaning changes.', Scene: Signed },
    wrap8: { title: 'Overflow', try: 'Count past 255, then set 127 and add 1.', Scene: Wrap },
    endian: { title: 'Byte order', try: 'Pick a number and compare where its lowest byte lands.', Scene: Endian },
    float: { title: 'Floating point', try: 'Add 0.1 many times and compare with whole cents.', Scene: Float },
  },
};
