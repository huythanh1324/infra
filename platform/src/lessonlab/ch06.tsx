// Lesson 6, Virtual memory.
import { useState } from 'react';
import { Arrow, Box, Btn, Controls, K, Readout, Slider, Stage, Txt } from './kit';
import type { ChapterLab } from './types';

function Illusion() {
  const [a, setA] = useState(7);
  const [b, setB] = useState(42);
  const [who, setWho] = useState<'A' | 'B' | null>(null);
  const frames = Array.from({ length: 8 }, (_, i) => (i === 2 ? a : i === 5 ? b : null));
  return (
    <>
      <Stage h={320} label="Private address spaces">
        <Box x={130} y={80} w={200} h={70} label="process A" sub={`*0x4000 = ${a}`} color={K.proc} on={who === 'A'} mono />
        <Box x={130} y={230} w={200} h={70} label="process B" sub={`*0x4000 = ${b}`} color={K.mem} on={who === 'B'} mono />
        <Box x={360} y={80} w={120} h={50} label="A's table" size={13} color={K.os} />
        <Box x={360} y={230} w={120} h={50} label="B's table" size={13} color={K.os} />
        <Arrow x1={232} y1={80} x2={298} y2={80} color={K.proc} /><Arrow x1={232} y1={230} x2={298} y2={230} color={K.mem} />
        <Txt x={360} y={122} size={11} mono color={K.dim}>0x4000 → frame 2</Txt>
        <Txt x={360} y={272} size={11} mono color={K.dim}>0x4000 → frame 5</Txt>
        <Txt x={660} y={26} size={13} color={K.dim}>physical memory</Txt>
        {frames.map((v, i) => (
          <g key={i}>
            <rect x={580} y={36 + i * 34} width={160} height={30} rx={5} fill={v === null ? K.card : (i === 2 ? K.proc : K.mem) + '33'} stroke={K.dim} strokeWidth={1} />
            <Txt x={590} y={56 + i * 34} anchor="start" size={12} mono color={K.dim}>frame {i}</Txt>
            {v !== null && <Txt x={725} y={56 + i * 34} anchor="end" size={14} mono weight={700}>{v}</Txt>}
          </g>
        ))}
        <Arrow x1={422} y1={80} x2={576} y2={51 + 2 * 34} color={K.proc} on={who !== 'B'} />
        <Arrow x1={422} y1={230} x2={576} y2={51 + 5 * 34} color={K.mem} on={who !== 'A'} />
      </Stage>
      <Controls>
        <Btn onClick={() => { setA(a + 1); setWho('A'); }}>A writes *0x4000 += 1</Btn>
        <Btn onClick={() => { setB(b + 1); setWho('B'); }}>B writes *0x4000 += 1</Btn>
        <Readout items={[['same virtual address', '0x4000'], ['different frames', '2 and 5']]} />
      </Controls>
    </>
  );
}

const PT: { valid: boolean; frame: number; perm: string }[] = [
  { valid: true, frame: 5, perm: 'r-x' }, { valid: true, frame: 2, perm: 'rw-' }, { valid: false, frame: 0, perm: '---' },
  { valid: true, frame: 7, perm: 'rw-' }, { valid: true, frame: 1, perm: 'r--' }, { valid: false, frame: 0, perm: '---' },
  { valid: true, frame: 3, perm: 'rw-' }, { valid: true, frame: 6, perm: 'rw-' },
];
function Pages() {
  const [va, setVa] = useState(0x1a2c);
  const [tlb, setTlb] = useState<number[]>([]);
  const [stats, setStats] = useState({ hit: 0, miss: 0, last: '' });
  const vpn = va >> 12, off = va & 0xfff, e = PT[vpn];
  const pa = e.valid ? (e.frame << 12) | off : null;
  const translate = (addr: number) => {
    setVa(addr);
    const p = addr >> 12;
    const hit = tlb.includes(p);
    setTlb(hit ? tlb : [p, ...tlb].slice(0, 2));
    setStats({ hit: stats.hit + (hit ? 1 : 0), miss: stats.miss + (hit ? 0 : 1), last: hit ? 'TLB hit: no table lookup' : 'TLB miss: walked the page table' });
  };
  const h4 = (n: number) => '0x' + n.toString(16).toUpperCase().padStart(4, '0');
  return (
    <>
      <Stage h={320} label="Page tables">
        <Txt x={140} y={30} size={13} color={K.dim}>virtual address</Txt>
        <rect x={40} y={40} width={90} height={44} rx={6} fill={K.os + '33'} stroke={K.os} strokeWidth={2} />
        <rect x={132} y={40} width={130} height={44} rx={6} fill={K.cpu + '33'} stroke={K.cpu} strokeWidth={2} />
        <Txt x={85} y={68} size={18} mono weight={700}>{vpn}</Txt>
        <Txt x={197} y={68} size={18} mono weight={700}>{off.toString(16).toUpperCase().padStart(3, '0')}</Txt>
        <Txt x={85} y={102} size={12} color={K.os}>page number</Txt>
        <Txt x={197} y={102} size={12} color={K.cpu}>offset (4 KB page)</Txt>
        <Txt x={420} y={30} size={13} color={K.dim}>page table</Txt>
        {PT.map((p, i) => (
          <g key={i}>
            <rect x={320} y={38 + i * 30} width={220} height={26} rx={4} fill={i === vpn ? (p.valid ? K.os + '33' : K.bad + '33') : K.card} stroke={K.os} strokeWidth={i === vpn ? 2.5 : 1} />
            <Txt x={330} y={56 + i * 30} anchor="start" size={12} mono color={K.dim}>{i}</Txt>
            <Txt x={352} y={56 + i * 30} anchor="start" size={12} mono>{p.valid ? `valid · frame ${p.frame} · ${p.perm}` : 'not valid'}</Txt>
          </g>
        ))}
        <Arrow x1={85} y1={108} x2={316} y2={51 + vpn * 30} color={K.os} />
        <Txt x={660} y={30} size={13} color={K.dim}>physical address</Txt>
        {pa !== null ? (
          <>
            <Arrow x1={542} y1={51 + vpn * 30} x2={580} y2={62} color={K.os} />
            <rect x={584} y={40} width={70} height={44} rx={6} fill={K.os + '33'} stroke={K.os} strokeWidth={2} />
            <rect x={656} y={40} width={100} height={44} rx={6} fill={K.cpu + '33'} stroke={K.cpu} strokeWidth={2} />
            <Txt x={619} y={68} size={18} mono weight={700}>{e.frame}</Txt>
            <Txt x={706} y={68} size={18} mono weight={700}>{off.toString(16).toUpperCase().padStart(3, '0')}</Txt>
            <Txt x={670} y={110} size={14} mono color={K.good}>{h4(va)} → {h4(pa)}</Txt>
          </>
        ) : <Txt x={670} y={70} size={15} weight={700} color={K.bad}>page fault!</Txt>}
        <rect x={570} y={170} width={190} height={100} rx={10} fill={K.card} stroke={K.cpu} strokeWidth={2} />
        <Txt x={665} y={192} size={13} weight={700} color={K.cpu}>TLB (2 recent pages)</Txt>
        {tlb.map((p, i) => <Txt key={p} x={665} y={220 + i * 24} size={13} mono>page {p} → frame {PT[p].valid ? PT[p].frame : '-'}</Txt>)}
        <Txt x={420} y={300} size={13} color={K.dim}>{stats.last || 'pick an address'}</Txt>
      </Stage>
      <Controls>
        {[0x1a2c, 0x1a30, 0x3ff0, 0x0040, 0x2000].map((a) => <Btn key={a} on={a === va} onClick={() => translate(a)}>{h4(a)}</Btn>)}
        <Readout items={[['TLB hits', stats.hit], ['misses', stats.miss]]} />
      </Controls>
    </>
  );
}

function Fault() {
  const [ram, setRam] = useState<number[]>([]);
  const [log, setLog] = useState<{ p: number; fault: boolean; evicted?: number }[]>([]);
  const [frames, setFrames] = useState(3);
  const touch = (p: number) => {
    if (ram.includes(p)) { setRam([p, ...ram.filter((x) => x !== p)]); setLog([{ p, fault: false }, ...log].slice(0, 6)); return; }
    const next = [p, ...ram];
    const evicted = next.length > frames ? next.pop() : undefined;
    setRam(next);
    setLog([{ p, fault: true, evicted }, ...log].slice(0, 6));
  };
  const faults = log.filter((l) => l.fault).length;
  return (
    <>
      <Stage h={320} label="Page faults and demand paging">
        <Txt x={140} y={28} size={13} color={K.dim}>the program's pages (click to touch one)</Txt>
        {Array.from({ length: 6 }, (_, p) => (
          <Box key={p} x={70 + (p % 3) * 70} y={70 + Math.floor(p / 3) * 70} w={60} h={56} label={`p${p}`} mono color={ram.includes(p) ? K.good : K.dim} on={ram.includes(p)} onClick={() => touch(p)} />
        ))}
        <Txt x={140} y={190} size={12} color={K.dim}>green = in RAM · grey = only on disk</Txt>
        <Txt x={430} y={28} size={13} color={K.dim}>RAM: {frames} frames</Txt>
        {Array.from({ length: frames }, (_, i) => (
          <g key={i}>
            <rect x={360} y={40 + i * 44} width={140} height={38} rx={6} fill={ram[i] !== undefined ? K.mem + '33' : K.card} stroke={K.mem} strokeWidth={1.5} />
            <Txt x={430} y={64 + i * 44} size={14} mono>{ram[i] !== undefined ? `p${ram[i]}` : 'free'}</Txt>
          </g>
        ))}
        <Txt x={650} y={28} size={13} color={K.dim}>what happened</Txt>
        {log.map((l, i) => (
          <Txt key={i} x={540} y={58 + i * 26} anchor="start" size={13} mono color={l.fault ? K.bad : K.good}>
            {l.fault ? `p${l.p}: fault → read from disk${l.evicted !== undefined ? `, evict p${l.evicted}` : ''}` : `p${l.p}: in RAM, no fault`}
          </Txt>
        ))}
      </Stage>
      <Controls>
        <Slider label="RAM frames" value={frames} min={2} max={6} onChange={(v) => { setFrames(v); setRam([]); setLog([]); }} />
        <Btn onClick={() => { setRam([]); setLog([]); }}>Reset</Btn>
        <Readout items={[['page faults', faults], ['each one costs', '≈ 0.1 ms (SSD) instead of 100 ns']]} />
      </Controls>
    </>
  );
}

function Share() {
  // after fork both processes map the same frames read-only; a write copies that page
  const [copied, setCopied] = useState<Record<string, boolean>>({});
  const [segv, setSegv] = useState(false);
  const pages = ['code', 'libc', 'heap', 'stack'];
  const write = (p: string) => setCopied({ ...copied, [p]: true });
  const frames = pages.length + Object.keys(copied).length;
  return (
    <>
      <Stage h={320} label="Copy on write">
        <Txt x={120} y={28} size={14} weight={700} color={K.proc}>parent</Txt>
        <Txt x={680} y={28} size={14} weight={700} color={K.mem}>child (after fork)</Txt>
        {pages.map((p, i) => {
          const y = 50 + i * 56;
          const cp = copied[p];
          const ro = p === 'code' || p === 'libc';
          return (
            <g key={p}>
              <Box x={120} y={y + 18} w={140} h={40} label={p} size={14} color={K.proc} />
              <Box x={680} y={y + 18} w={140} h={40} label={p} size={14} color={K.mem} />
              <rect x={310} y={y + 2} width={180} height={34} rx={6} fill={K.card} stroke={K.dim} />
              <Txt x={400} y={y + 24} size={12} mono>frame {i}{ro ? ' (r-x)' : cp ? '' : ' (shared, r/o)'}</Txt>
              {cp && (
                <>
                  <rect x={310} y={y + 38} width={180} height={14} rx={4} fill={K.mem + '55'} stroke={K.mem} />
                  <Txt x={400} y={y + 49} size={10} mono>frame {pages.length + Object.keys(copied).indexOf(p)} (child's copy)</Txt>
                </>
              )}
              <Arrow x1={192} y1={y + 18} x2={306} y2={y + 19} color={K.proc} />
              <Arrow x1={608} y1={y + 18} x2={494} y2={cp ? y + 45 : y + 19} color={K.mem} />
            </g>
          );
        })}
        {segv && <Txt x={400} y={305} size={15} color={K.bad} weight={700}>Segmentation fault: address 0x0 has no valid mapping</Txt>}
      </Stage>
      <Controls>
        <Btn onClick={() => write('heap')} disabled={!!copied.heap}>child writes to heap</Btn>
        <Btn onClick={() => write('stack')} disabled={!!copied.stack}>child writes to stack</Btn>
        <Btn onClick={() => setSegv(true)}>read a NULL pointer</Btn>
        <Btn onClick={() => { setCopied({}); setSegv(false); }}>Reset</Btn>
        <Readout items={[['physical frames used', `${frames} (not ${pages.length * 2})`, true]]} />
      </Controls>
    </>
  );
}

function Vm() {
  const [n, setN] = useState(4);
  const [mode, setMode] = useState<'vm' | 'ctr'>('vm');
  const app = 300, kernel = 600; // MB
  const mem = mode === 'vm' ? n * (app + kernel) + kernel : n * app + kernel;
  return (
    <>
      <Stage h={320} label="Virtual machines and containers">
        {mode === 'vm' ? (
          <>
            <Txt x={400} y={26} size={13} color={K.dim}>two translations, both walked in hardware (nested paging)</Txt>
            {['guest virtual', 'guest physical', 'host physical'].map((s, i) => (
              <g key={s}>
                <Box x={150 + i * 250} y={70} w={180} h={50} label={s} size={14} color={[K.proc, K.os, K.mem][i]} on />
                {i > 0 && <Arrow x1={150 + (i - 1) * 250 + 92} y1={70} x2={150 + i * 250 - 94} y2={70} />}
                {i > 0 && <Txt x={150 + i * 250 - 125} y={56} size={11} color={K.dim}>{i === 1 ? "guest OS's table" : "hypervisor's table"}</Txt>}
              </g>
            ))}
          </>
        ) : <Txt x={400} y={70} size={14} color={K.dim}>one kernel, one translation; each container is a group of processes with a memory limit</Txt>}
        {Array.from({ length: n }, (_, i) => {
          const x = 60 + i * (680 / n), w = 680 / n - 10;
          return (
            <g key={i}>
              <rect x={x} y={130} width={w} height={60} rx={6} fill={K.proc + '33'} stroke={K.proc} />
              <Txt x={x + w / 2} y={165} size={12}>app {i + 1}</Txt>
              {mode === 'vm' && (
                <>
                  <rect x={x} y={194} width={w} height={36} rx={6} fill={K.os + '33'} stroke={K.os} />
                  <Txt x={x + w / 2} y={217} size={11}>guest kernel</Txt>
                </>
              )}
            </g>
          );
        })}
        <rect x={60} y={238} width={670} height={36} rx={6} fill={K.os + '55'} stroke={K.os} />
        <Txt x={395} y={261} size={13} weight={700}>{mode === 'vm' ? 'hypervisor + host kernel' : 'one shared host kernel'}</Txt>
      </Stage>
      <Controls>
        <Btn on={mode === 'vm'} onClick={() => setMode('vm')}>virtual machines</Btn>
        <Btn on={mode === 'ctr'} onClick={() => setMode('ctr')}>containers</Btn>
        <Slider label="instances" value={n} min={1} max={8} onChange={setN} />
        <Readout items={[['memory used', `${(mem / 1000).toFixed(1)} GB`], ['per instance', `${mode === 'vm' ? app + kernel : app} MB`]]} />
      </Controls>
    </>
  );
}

export const ch06: ChapterLab = {
  beats: ['intro', 'illusion', 'pages', 'q1', 'fault', 'share', 'vm', 'q2', 'wrap', 'final1', 'final2', 'finish'],
  scenes: {
    illusion: { title: 'Private address spaces', try: 'Write to 0x4000 in A and in B: same address, different memory.', Scene: Illusion },
    pages: { title: 'Page tables', try: 'Translate a few addresses: same page twice is a TLB hit, page 2 faults.', Scene: Pages },
    fault: { title: 'Page faults', try: 'Touch more pages than RAM has frames and watch the evictions.', Scene: Fault },
    share: { title: 'Sharing and protection', try: 'Let the child write: only the page it writes gets copied.', Scene: Share },
    vm: { title: 'Virtual machines', try: 'Compare the memory of 8 virtual machines with 8 containers.', Scene: Vm },
  },
};
