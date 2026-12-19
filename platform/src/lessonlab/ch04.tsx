// Lesson 4, Caches and the memory hierarchy.
import { useState } from 'react';
import { Arrow, Box, Btn, Controls, K, Readout, Slider, Stage, Txt, useTicker } from './kit';
import type { ChapterLab } from './types';

const LEVELS: [string, string, number, string, string][] = [
  ['registers', '0.3 ns', 0.3, 'under 1 second', K.cpu],
  ['L1 cache', '1 ns', 1, '1 second', K.cpu],
  ['L2 cache', '4 ns', 4, '4 seconds', K.cpu],
  ['main memory', '100 ns', 100, '≈ 1.5 minutes', K.mem],
  ['SSD', '100 µs', 1e5, '≈ 1 day', K.disk],
  ['hard disk', '10 ms', 1e7, '≈ 4 months', K.disk],
];
function Ladder() {
  const [human, setHuman] = useState(false);
  const [log, setLog] = useState(true);
  const [pick, setPick] = useState(3);
  return (
    <>
      <Stage h={320} label="The latency ladder">
        <Txt x={400} y={26} size={13} color={K.dim}>{log ? 'each step right is 10× slower (log scale)' : 'true scale: everything but the disk is too small to see'}</Txt>
        {LEVELS.map(([name, t, ns, h, c], i) => {
          const w = log ? 30 + (Math.log10(ns) + 1) * 52 : Math.max(2, (ns / 1e7) * 440);
          const y = 46 + i * 44;
          return (
            <g key={name} onClick={() => setPick(i)} style={{ cursor: 'pointer' }}>
              <Txt x={150} y={y + 23} anchor="end" size={15} weight={i === pick ? 800 : 600}>{name}</Txt>
              <rect x={162} y={y} width={w} height={32} rx={6} fill={c + (i === pick ? '88' : '44')} stroke={c} strokeWidth={2} style={{ transition: 'width .5s' }} />
              <Txt x={170 + w} y={y + 22} anchor="start" size={14} mono color={human ? K.task : K.ink} weight={human ? 700 : 500}>{human ? h : t}</Txt>
            </g>
          );
        })}
      </Stage>
      <Controls>
        <Btn on={human} onClick={() => setHuman(!human)}>if 1 ns took 1 second</Btn>
        <Btn on={!log} onClick={() => setLog(!log)}>true scale</Btn>
        <Readout items={[[`${LEVELS[pick][0]} vs L1`, `${(LEVELS[pick][2] / 1).toLocaleString()}× slower`]]} />
      </Controls>
    </>
  );
}

// a cache with 2 lines of 8 values in front of a memory of 32 values; least recently used line is evicted
function Cache() {
  const [lines, setLines] = useState<number[]>([]);
  const [last, setLast] = useState<{ i: number; hit: boolean } | null>(null);
  const [stats, setStats] = useState({ hit: 0, miss: 0 });
  const read = (i: number) => {
    const l = i >> 3;
    const hit = lines.includes(l);
    setLines(hit ? [l, ...lines.filter((x) => x !== l)] : [l, ...lines].slice(0, 2));
    setLast({ i, hit });
    setStats({ hit: stats.hit + (hit ? 1 : 0), miss: stats.miss + (hit ? 0 : 1) });
  };
  const n = stats.hit + stats.miss;
  const amat = n ? 1 + (stats.miss / n) * 100 : 0;
  return (
    <>
      <Stage h={320} label="Cache hits and misses">
        <Box x={90} y={60} w={130} h={56} label="processor" color={K.cpu} on={!!last} />
        <Txt x={90} y={116} size={14} mono weight={700} color={last ? (last.hit ? K.good : K.bad) : K.dim}>{last ? `x[${last.i}]? ${last.hit ? '✓ hit' : '✗ miss'}` : 'click a value'}</Txt>
        <Txt x={480} y={30} size={13} color={K.dim}>L1 cache: 2 lines of 8 values (1 ns)</Txt>
        {[0, 1].map((k) => (
          <g key={k}>
            <rect x={230} y={42 + k * 40} width={500} height={34} rx={6} fill={K.card} stroke={K.cpu} strokeWidth={2} />
            {lines[k] !== undefined && Array.from({ length: 8 }, (_, j) => {
              const idx = lines[k] * 8 + j;
              return (
                <g key={j}>
                  <rect x={236 + j * 61} y={46 + k * 40} width={56} height={26} rx={4} fill={last?.i === idx ? K.good + '55' : K.cpu + '33'} />
                  <Txt x={264 + j * 61} y={64 + k * 40} size={13} mono>x{idx}</Txt>
                </g>
              );
            })}
          </g>
        ))}
        <Arrow x1={480} y1={180} x2={480} y2={128} color={last && !last.hit ? K.bad : K.line} />
        <Txt x={490} y={160} anchor="start" size={12} color={K.dim}>on a miss, the whole 64-byte line is copied up</Txt>
        <Txt x={400} y={196} size={13} color={K.dim}>main memory (100 ns) · click any value to read it</Txt>
        {Array.from({ length: 32 }, (_, i) => {
          const inCache = lines.includes(i >> 3);
          return (
            <g key={i} onClick={() => read(i)} style={{ cursor: 'pointer' }}>
              <rect x={40 + i * 23 + (i >> 3) * 6} y={208} width={20} height={44} rx={4} fill={inCache ? K.cpu + '44' : K.card} stroke={K.mem} strokeWidth={last?.i === i ? 3 : 1.5} />
              <Txt x={50 + i * 23 + (i >> 3) * 6} y={235} size={10} mono>{i}</Txt>
            </g>
          );
        })}
        {[0, 1, 2, 3].map((l) => <Txt key={l} x={40 + l * 190 + 92} y={274} size={12} color={K.dim}>line {l}</Txt>)}
      </Stage>
      <Controls>
        <Btn onClick={() => read(((last?.i ?? -1) + 1) % 32)}>read the next value</Btn>
        <Btn onClick={() => { setLines([]); setLast(null); setStats({ hit: 0, miss: 0 }); }}>empty the cache</Btn>
        <Readout items={[['hits', stats.hit], ['misses', stats.miss], ['average', n ? `${amat.toFixed(1)} ns` : '-', n ? amat < 20 : undefined]]} />
      </Controls>
    </>
  );
}

function Locality() {
  const [mode, setMode] = useState<'rows' | 'cols'>('rows');
  const [k, setK] = useState(0);
  const [run, setRun] = useState(false);
  // the table is 8×8, stored row by row, one row per cache line; the cache holds 4 lines, oldest evicted
  const order = Array.from({ length: 64 }, (_, i) => (mode === 'rows' ? i : (i % 8) * 8 + Math.floor(i / 8)));
  const res: boolean[] = [];
  const cache: number[] = [];
  for (const cell of order) {
    const line = cell >> 3;
    const hit = cache.includes(line);
    if (!hit) { cache.unshift(line); if (cache.length > 4) cache.pop(); }
    res.push(hit);
  }
  // for the column walk the table is "large": a row is far longer than the cache, so every step misses
  const hitAt = (i: number) => (mode === 'cols' ? false : res[i]);
  useTicker(run && k < 64, 70, () => setK((x) => x + 1));
  const done = order.slice(0, k);
  const misses = done.filter((_, i) => !hitAt(i)).length;
  const state = new Map(done.map((c, i) => [c, hitAt(i)]));
  return (
    <>
      <Stage h={320} label="Locality">
        <Txt x={190} y={26} size={13} color={K.dim}>a table stored row by row in memory</Txt>
        {Array.from({ length: 64 }, (_, c) => {
          const s = state.get(c);
          return <rect key={c} x={50 + (c % 8) * 34} y={40 + Math.floor(c / 8) * 34} width={30} height={30} rx={4} fill={s === undefined ? K.card : s ? K.good : K.bad} opacity={s === undefined ? 1 : 0.75} stroke={K.mem} strokeWidth={order[k - 1] === c ? 3 : 1} />;
        })}
        <Txt x={560} y={80} size={18} weight={700} color={mode === 'rows' ? K.good : K.bad}>{mode === 'rows' ? 'row by row' : 'column by column'}</Txt>
        <Txt x={560} y={110} size={14} color={K.dim}>{mode === 'rows' ? 'one miss, then 7 hits from the same line' : 'every step jumps to a different line'}</Txt>
        <rect x={420} y={140} width={280} height={18} rx={4} fill={K.line} />
        <rect x={420} y={140} width={(misses / 64) * 280} height={18} rx={4} fill={K.bad} style={{ transition: 'width .1s' }} />
        <Txt x={560} y={182} size={14} mono>{misses} misses · {k - misses} hits</Txt>
        <Txt x={560} y={220} size={14} mono>time ≈ {(k - misses) * 1 + misses * 100} ns</Txt>
        <Txt x={560} y={252} size={13} color={K.dim}>(1 ns per hit, 100 ns per miss)</Txt>
      </Stage>
      <Controls>
        <Btn on={mode === 'rows'} onClick={() => { setMode('rows'); setK(0); setRun(true); }}>walk row by row</Btn>
        <Btn on={mode === 'cols'} onClick={() => { setMode('cols'); setK(0); setRun(true); }}>walk column by column</Btn>
        <Btn onClick={() => { setK(0); setRun(true); }}>Replay</Btn>
        <Readout items={[['row walk', '8 misses / 64'], ['column walk (large table)', '64 misses / 64']]} />
      </Controls>
    </>
  );
}

const TIERS = [
  { key: 'cdn', a: 'users', b: 'CDN edge', c: 'origin server', near: 10, far: 120, unit: 'ms', color: K.net },
  { key: 'redis', a: 'service', b: 'Redis', c: 'database', near: 0.2, far: 2, unit: 'ms', color: K.os },
  { key: 'page', a: 'program', b: 'page cache (RAM)', c: 'disk', near: 0.0001, far: 0.1, unit: 'ms', color: K.disk },
];
function Infra() {
  const [on, setOn] = useState<Record<string, boolean>>({ cdn: true, redis: true, page: true });
  const [rate, setRate] = useState(90);
  const h = rate / 100;
  return (
    <>
      <Stage h={320} label="Caching in infrastructure">
        {TIERS.map((t, i) => {
          const y = 50 + i * 88;
          const avg = on[t.key] ? t.near + (1 - h) * t.far : t.far;
          return (
            <g key={t.key}>
              <Box x={90} y={y} w={130} h={50} label={t.a} />
              <Box x={330} y={y} w={190} h={50} label={t.b} color={t.color} on={on[t.key]} dim={!on[t.key]} onClick={() => setOn({ ...on, [t.key]: !on[t.key] })} title="click to turn the cache on or off" />
              <Box x={570} y={y} w={150} h={50} label={t.c} color={K.dim} />
              <Arrow x1={156} y1={y} x2={232} y2={y} color={t.color} on={on[t.key]} />
              <Arrow x1={427} y1={y} x2={492} y2={y} color={K.dim} dash="6 6" on />
              <Txt x={460} y={y - 32} size={11} color={K.dim}>{on[t.key] ? `only on a miss (${100 - rate}%)` : 'every request'}</Txt>
              <Txt x={720} y={y + 6} size={15} mono weight={700} color={on[t.key] ? K.good : K.bad}>{avg < 0.01 ? (avg * 1000).toFixed(1) + ' µs' : avg.toFixed(2) + ' ms'}</Txt>
            </g>
          );
        })}
        <Txt x={400} y={302} size={14} mono color={K.task}>average = hit time + miss rate × miss penalty</Txt>
      </Stage>
      <Controls>
        <Slider label="hit rate" value={rate} min={0} max={99} onChange={setRate} fmt={(v) => `${v}%`} />
        <Readout items={[['database reads', `${on.redis ? 100 - rate : 100}% of requests`, on.redis && rate >= 80]]} />
        <span className="muted small">Click a cache box to turn it off.</span>
      </Controls>
    </>
  );
}

export const ch04: ChapterLab = {
  beats: ['registers', 'intro', 'ladder', 'cache', 'q1', 'locality', 'infra', 'q2', 'wrap', 'final1', 'final2', 'finish'],
  scenes: {
    ladder: { title: 'From fast to slow', try: 'Stretch time so 1 ns is 1 second, then try the true scale.', Scene: Ladder },
    cache: { title: 'Hits and misses', try: 'Read x[3], then x[4]: the second read is a hit because the whole line came up.', Scene: Cache },
    locality: { title: 'Locality', try: 'Walk the table row by row, then column by column, and compare the misses.', Scene: Locality },
    infra: { title: 'Caching everywhere', try: 'Move the hit rate and turn caches off to see the average time change.', Scene: Infra },
  },
};
