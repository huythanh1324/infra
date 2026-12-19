// Lesson 7, Sockets and servers.
import { useState } from 'react';
import { Arrow, Box, Btn, Controls, K, Packet, Readout, Slider, Stage, Txt, useTicker } from './kit';
import type { ChapterLab } from './types';

function Model() {
  const [clients, setClients] = useState(1);
  const [tick, setTick] = useState(0);
  const [back, setBack] = useState(0);
  const send = () => { setTick(tick + 1); setTimeout(() => setBack((b) => b + 1), 750); };
  return (
    <>
      <Stage h={320} label="Client and server">
        <Box x={620} y={150} w={200} h={110} label="server" sub="203.0.113.7 : 443" mono color={K.net} on />
        {Array.from({ length: clients }, (_, i) => {
          const y = 60 + i * (200 / Math.max(1, clients - 1 || 1));
          const port = 51000 + i * 7;
          return (
            <g key={i}>
              <Box x={150} y={clients === 1 ? 150 : y} w={200} h={56} label={`client ${i + 1}`} sub={`192.0.2.10 : ${port}`} mono size={14} color={K.proc} />
              <Arrow x1={252} y1={clients === 1 ? 150 : y} x2={518} y2={150} color={K.dim} />
              <Packet run={tick} x1={252} y1={clients === 1 ? 140 : y - 10} x2={518} y2={140} color={K.proc} />
              <Packet run={back} x1={518} y1={160} x2={252} y2={clients === 1 ? 160 : y + 10} color={K.net} />
            </g>
          );
        })}
        <Txt x={400} y={300} size={13} mono color={K.dim}>
          connection = (192.0.2.10, {51000 + (clients - 1) * 7}, 203.0.113.7, 443)
        </Txt>
      </Stage>
      <Controls>
        <Btn onClick={send}>send a request</Btn>
        <Slider label="clients" value={clients} min={1} max={4} onChange={setClients} />
        <Readout items={[['connections', clients], ['tell them apart by', 'the client port']]} />
      </Controls>
    </>
  );
}

const DNS = [
  { who: 'resolver (your ISP)', says: 'not in my cache, asking around', ms: 2 },
  { who: 'root server', says: 'ask the .com servers', ms: 20 },
  { who: '.com server', says: 'ask example.com’s name servers', ms: 20 },
  { who: 'example.com name server', says: 'example.com = 93.184.216.34', ms: 20 },
];
function Dns() {
  const [cached, setCached] = useState(false);
  const [k, setK] = useState(-1);
  const steps = cached ? [{ who: 'resolver (your ISP)', says: 'cached: 93.184.216.34', ms: 2 }] : DNS;
  useTicker(k >= 0 && k < steps.length - 1, 700, () => setK((x) => x + 1));
  const total = steps.slice(0, k + 1).reduce((s, x) => s + x.ms, 0);
  const ip = [93, 184, 216, 34];
  return (
    <>
      <Stage h={320} label="Names to addresses">
        <Box x={90} y={60} w={140} h={50} label="browser" color={K.proc} on={k >= 0} />
        <Txt x={90} y={104} size={12} mono color={K.dim}>example.com?</Txt>
        {steps.map((s, i) => (
          <g key={s.who} opacity={i <= k ? 1 : 0.25}>
            <Box x={400} y={50 + i * 62} w={240} h={46} label={s.who} size={13} color={K.net} on={i === k} />
            <Txt x={530} y={56 + i * 62} anchor="start" size={13} color={i === steps.length - 1 ? K.good : K.ink}>{s.says}</Txt>
            {i === 0 && <Arrow x1={162} y1={60} x2={276} y2={50} color={K.proc} on={k >= 0} />}
          </g>
        ))}
        {k === steps.length - 1 && (
          <>
            <Txt x={90} y={252} size={13} color={K.dim}>answer, network byte order</Txt>
            {ip.map((b, i) => (
              <g key={i}>
                <rect x={20 + i * 36} y={262} width={32} height={28} rx={4} fill={K.net + '33'} stroke={K.net} />
                <Txt x={36 + i * 36} y={281} size={11} mono>{b.toString(16).padStart(2, '0')}</Txt>
              </g>
            ))}
          </>
        )}
      </Stage>
      <Controls>
        <Btn onClick={() => setK(0)}>look up example.com</Btn>
        <Btn on={cached} onClick={() => { setCached(!cached); setK(-1); }}>resolver already has it cached</Btn>
        <Readout items={[['time', `${total} ms`, k < 0 ? undefined : total < 10], ['steps', k + 1]]} />
      </Controls>
    </>
  );
}

const CALLS = [
  { side: 's', call: 'socket()', note: 'make an endpoint: fd 3' },
  { side: 's', call: 'bind(3, port 80)', note: 'claim port 80' },
  { side: 's', call: 'listen(3)', note: 'accept connections on it' },
  { side: 's', call: 'accept(3)', note: 'waits…' },
  { side: 'c', call: 'socket()', note: 'fd 3 on the client' },
  { side: 'c', call: 'connect(3, server:80)', note: 'the kernels do the handshake' },
  { side: 's', call: 'accept → fd 4', note: 'a new descriptor for this client' },
  { side: 'c', call: 'write(3, "GET /")', note: 'send the request' },
  { side: 's', call: 'read(4) · write(4)', note: 'read it, send a reply' },
  { side: 'c', call: 'read(3) · close(3)', note: 'got the reply, done' },
];
function Calls() {
  const [k, setK] = useState(0);
  return (
    <>
      <Stage h={330} label="The socket calls">
        <Txt x={200} y={24} size={15} weight={700} color={K.net}>server</Txt>
        <Txt x={600} y={24} size={15} weight={700} color={K.proc}>client</Txt>
        <line x1={400} y1={34} x2={400} y2={320} stroke={K.line} strokeWidth={2} strokeDasharray="4 6" />
        {CALLS.map((c, i) => {
          const x = c.side === 's' ? 200 : 600;
          const y = 46 + i * 28;
          return (
            <g key={i} opacity={i < k ? 1 : i === k ? 0.55 : 0.12}>
              <rect x={x - 170} y={y - 4} width={340} height={24} rx={5} fill={i === k - 1 ? (c.side === 's' ? K.net : K.proc) + '33' : K.card} stroke={c.side === 's' ? K.net : K.proc} />
              <Txt x={x - 160} y={y + 13} anchor="start" size={13} mono weight={700}>{c.call}</Txt>
              <Txt x={x + 160} y={y + 13} anchor="end" size={11} color={K.dim}>{c.note}</Txt>
            </g>
          );
        })}
        {k >= 6 && <Arrow x1={430} y1={46 + 5 * 28 + 8} x2={372} y2={46 + 6 * 28 + 8} color={K.task} />}
      </Stage>
      <Controls>
        <Btn onClick={() => setK(Math.min(CALLS.length, k + 1))} disabled={k >= CALLS.length}>next call: {CALLS[k]?.call ?? 'done'}</Btn>
        <Btn onClick={() => setK(0)}>Reset</Btn>
        <Readout items={[['step', `${k} of ${CALLS.length}`]]} />
      </Controls>
    </>
  );
}

const ROUTES: Record<string, { status: string; type: string; body: string; how: string }> = {
  '/index.html': { status: '200 OK', type: 'text/html', body: '<h1>Hello</h1>', how: 'static: read from a file' },
  '/api/time': { status: '200 OK', type: 'application/json', body: `{"time":"${new Date().toISOString().slice(11, 19)}"}`, how: 'dynamic: code ran for this request' },
  '/missing': { status: '404 Not Found', type: 'text/html', body: '<h1>Not found</h1>', how: 'no such file' },
};
function Http() {
  const [path, setPath] = useState('/index.html');
  const [method, setMethod] = useState('GET');
  const r = method === 'POST' && path === '/index.html' ? { status: '405 Method Not Allowed', type: 'text/plain', body: 'use GET', how: 'files can only be read' } : ROUTES[path];
  const req = [`${method} ${path} HTTP/1.1`, 'Host: example.com', 'User-Agent: browser', ''];
  const res = [`HTTP/1.1 ${r.status}`, `Content-Type: ${r.type}`, `Content-Length: ${r.body.length}`, '', r.body];
  const block = (x: number, title: string, lines: string[], color: string) => (
    <g>
      <Txt x={x + 170} y={30} size={14} weight={700} color={color}>{title}</Txt>
      <rect x={x} y={40} width={340} height={190} rx={10} fill="#1d2b27" />
      {lines.map((l, i) => <Txt key={i} x={x + 16} y={68 + i * 26} anchor="start" size={13} mono color={i === 0 ? '#f0b45a' : l === '' ? K.dim : '#e9e4d8'}>{l === '' ? '(blank line)' : l}</Txt>)}
    </g>
  );
  return (
    <>
      <Stage h={290} label="HTTP request and response">
        {block(30, 'browser → server', req, K.proc)}
        {block(430, 'server → browser', res, K.net)}
        <Arrow x1={374} y1={130} x2={426} y2={130} color={K.task} />
        <Txt x={600} y={264} size={14} color={r.status.startsWith('2') ? K.good : K.bad} weight={600}>{r.how}</Txt>
      </Stage>
      <Controls>
        {['GET', 'POST'].map((m) => <Btn key={m} on={m === method} onClick={() => setMethod(m)}>{m}</Btn>)}
        {Object.keys(ROUTES).map((p) => <Btn key={p} on={p === path} onClick={() => setPath(p)}>{p}</Btn>)}
      </Controls>
    </>
  );
}

const MODELS = {
  iter: { name: 'one at a time', mem: 0, max: 1 },
  proc: { name: 'process per connection', mem: 10, max: 1e9 },
  thread: { name: 'thread per connection', mem: 1, max: 1e9 },
  event: { name: 'event loop', mem: 0.01, max: 1e9 },
};
function Conc() {
  const [m, setM] = useState<keyof typeof MODELS>('iter');
  const [n, setN] = useState(10);
  const [lock, setLock] = useState(false);
  const [race, setRace] = useState<number | null>(null);
  const req = 50; // ms of work each, mostly waiting on the database
  const wait = m === 'iter' ? (n - 1) * req : m === 'event' ? 2 : 5;
  const mem = 20 + n * MODELS[m].mem;
  const runRace = () => {
    let c = 0;
    for (let i = 0; i < 2000; i++) { if (!lock && Math.random() < 0.12) continue; c++; }
    setRace(c);
  };
  return (
    <>
      <Stage h={320} label="Concurrent servers">
        <Box x={400} y={60} w={240} h={50} label={MODELS[m].name} color={K.net} on />
        {Array.from({ length: Math.min(n, 12) }, (_, i) => {
          const x = 60 + i * 60;
          const served = m !== 'iter' || i === 0;
          return (
            <g key={i}>
              <Box x={x + 20} y={160} w={46} h={36} label={`c${i + 1}`} size={12} color={served ? K.good : K.bad} on={served} />
              <line x1={x + 20} y1={142} x2={400} y2={86} stroke={served ? K.good : K.line} strokeWidth={1.5} />
            </g>
          );
        })}
        <Txt x={400} y={206} size={13} color={K.dim}>{m === 'iter' ? 'green is being served; red clients wait in line' : 'every client is served at once'}</Txt>
        <rect x={40} y={226} width={720} height={80} rx={10} fill={K.card} stroke={K.line} />
        <Txt x={60} y={252} anchor="start" size={14} weight={700}>shared counter: two threads each add 1, 1,000 times</Txt>
        <Txt x={60} y={284} anchor="start" size={14} mono color={race === null ? K.dim : race === 2000 ? K.good : K.bad}>
          {race === null ? 'press Run the threads' : `counter = ${race} (expected 2000)${race === 2000 ? '' : ' · updates were lost'}`}
        </Txt>
      </Stage>
      <Controls>
        {(Object.keys(MODELS) as (keyof typeof MODELS)[]).map((k) => <Btn key={k} on={k === m} onClick={() => setM(k)}>{MODELS[k].name}</Btn>)}
        <Slider label="clients" value={n} min={1} max={12} onChange={setN} />
        <Readout items={[['last client waits', `${wait} ms`, wait < 100], ['server memory', `${mem.toFixed(0)} MB`, mem < 100]]} />
        <Btn on={lock} onClick={() => { setLock(!lock); setRace(null); }}>use a lock</Btn>
        <Btn onClick={runRace}>Run the threads</Btn>
      </Controls>
    </>
  );
}

export const ch07: ChapterLab = {
  beats: ['intro', 'model', 'dns', 'calls', 'q1', 'http', 'conc', 'q2', 'wrap', 'final1', 'final2', 'finish'],
  scenes: {
    model: { title: 'Client and server', try: 'Add clients and send requests: each connection has its own port.', Scene: Model },
    dns: { title: 'Names to addresses', try: 'Look up a name, then again with the answer already cached.', Scene: Dns },
    calls: { title: 'The socket calls', try: 'Step through the calls in order and see where accept() waits.', Scene: Calls },
    http: { title: 'HTTP on top', try: 'Request a file, an API and a missing page, and read the replies.', Scene: Http },
    conc: { title: 'Concurrency', try: 'Serve 10 clients one at a time, then with an event loop; run the threads with and without a lock.', Scene: Conc },
  },
};
