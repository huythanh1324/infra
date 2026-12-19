// Inside the Machine: shared drawing pieces for every chapter (boxes, arrows, bits, memory cells, code lines).
// Loaded after engine.js. Names are prefixed or chosen to stay clear of the engine's globals.
'use strict';
// Colours that mean the same thing in every chapter.
const HUE = {
  cpu: '#f3c95c',    // the processor, registers, instructions running
  mem: '#86c9e8',    // main memory, addresses, pages
  disk: '#e8a0c8',   // storage, files on disk
  os: '#bba8ee',     // the kernel, system calls
  net: '#8fd6b0',    // the network, sockets
  proc: '#f4a48c',   // processes, programs, user code
};
const MONO = '"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace';

// A rounded box with a centred label; returns its group, drawn around its own centre so it can pop.
function box(p, x, y, w, h, label, colr = COL.chalk, { size = 28, fill = null, sub = null, o = 0, s = 1, mono = false, weight = 600 } = {}) {
  const g = G(p, { x, y, o, s });
  mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: fill || colr + '22', stroke: colr, 'stroke-width': 3 }, g);
  if (label) T(g, label, { x: 0, y: sub ? -4 : size * .35, size, fill: COL.chalk, anchor: 'middle', weight, font: mono ? MONO : UI });
  if (sub) T(g, sub, { x: 0, y: size * .35 + 26, size: Math.round(size * .7), fill: COL.dim, anchor: 'middle', font: mono ? MONO : UI });
  return g;
}
// An arrow from (x1,y1) to (x2,y2): a line that draws on and a head that follows. Returns { g, line, head }.
function arr(p, x1, y1, x2, y2, colr = COL.dim, { w = 3.5, head = 14, o = 1, dash = null } = {}) {
  const g = G(p, { o });
  const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - Math.cos(a) * 2, hy = y2 - Math.sin(a) * 2;
  const attrs = { stroke: colr, 'stroke-width': w };
  if (dash) attrs['stroke-dasharray'] = dash;
  const line = path(g, `M${x1} ${y1}L${x2 - Math.cos(a) * head * .8} ${y2 - Math.sin(a) * head * .8}`, attrs, dash ? {} : { d: 0 });
  const hd = mk('path', { d: `M${hx} ${hy}L${hx - Math.cos(a - .45) * head} ${hy - Math.sin(a - .45) * head}L${hx - Math.cos(a + .45) * head} ${hy - Math.sin(a + .45) * head}Z`, fill: colr }, g);
  put(hd, { o: dash ? 1 : 0 });
  return { g, line, head: hd };
}
// Draw an arrow made by arr() on the beat clock.
function drawArr(A, t0, dur = .6) { if (A.line._st.d !== undefined) draw(A.line, t0, dur); show(A.head, t0 + dur * .8, .2); }
// Monospace text (code, addresses, bits).
const code = (p, str, x, y, { size = 30, fill = COL.chalk, anchor = 'start', weight = 500, o = 0 } = {}) =>
  T(p, str, { x, y, size, fill, anchor, weight, font: MONO, o });
// Plain text that fades in at t0 (or stays hidden when t0 is null).
function say(p, str, x, y, t0, { size = 30, fill = COL.chalk, anchor = 'middle', weight = 500, mono = false } = {}) {
  const e = T(p, str, { x, y, size, fill, anchor, weight, font: mono ? MONO : UI, o: 0 });
  if (t0 != null) show(e, t0);
  return e;
}
// A row of bit cells; returns { g, cells: [{g, txt}] }. bits is a string like '00101101'.
function bitRow(p, bits, x, y, { cw = 74, ch = 84, colr = HUE.cpu, size = 44, o = 0, weights = null } = {}) {
  const g = G(p, { x, y, o });
  const cells = [...bits].map((b, i) => {
    const c = G(g, { x: i * cw });
    const r = mk('rect', { x: 2, y: 0, width: cw - 4, height: ch, rx: 8, fill: b === '1' ? colr + '44' : 'none', stroke: colr, 'stroke-width': 2.5 }, c);
    const t = T(c, b, { x: cw / 2, y: ch * .66, size, anchor: 'middle', font: MONO, weight: 600 });
    if (weights) T(c, weights[i], { x: cw / 2, y: -16, size: 22, anchor: 'middle', fill: COL.dim, font: MONO });
    return { g: c, r, t };
  });
  return { g, cells };
}
// Set a bit cell's value at once (used inside prog for live counters).
function setBit(cell, b, colr = HUE.cpu) {
  if (cell.t.textContent !== b) { cell.t.textContent = b; cell.r.setAttribute('fill', b === '1' ? colr + '44' : 'none'); }
}
// A vertical stack of memory cells with addresses on the left; returns { g, cells }.
function memCol(p, x, y, rows, { w = 220, ch = 56, colr = HUE.mem, size = 26, addrs = null, o = 0 } = {}) {
  const g = G(p, { x, y, o });
  const cells = rows.map((v, i) => {
    const c = G(g, { y: i * ch });
    const r = mk('rect', { x: 0, y: 0, width: w, height: ch - 4, rx: 6, fill: colr + '18', stroke: colr, 'stroke-width': 2 }, c);
    const t = T(c, v, { x: w / 2, y: ch * .62, size, anchor: 'middle', font: MONO });
    if (addrs) T(c, addrs[i], { x: -14, y: ch * .62, size: 20, anchor: 'end', fill: COL.dim, font: MONO });
    return { g: c, r, t };
  });
  return { g, cells };
}
// Set a text's content (only when it changes, to spare repaints).
const setText = (e, s) => { if (e.textContent !== s) e.textContent = s; };
// A small token that travels along a straight line between t0 and t0 + dur.
function travel(e, from, to, t0, dur = .8, ease = io) { put(e, { x: from[0], y: from[1] }); tw(e, { x: to[0], y: to[1] }, t0, dur, ease); }
// A dot token.
function token(p, colr, r = 12, o = 0) { const g = G(p, { o }); mk('circle', { r, fill: colr, stroke: COL.board, 'stroke-width': 2 }, g); return g; }
// Numbered takeaways for the wrap beat.
function takeaways(p, m, items) {
  items.forEach(([str, mark], i) => {
    const g = G(p, { x: -16, y: 250 + i * 130, o: 0 });
    mk('circle', { cx: 200, cy: -12, r: 26, fill: COL.task }, g);
    T(g, String(i + 1), { x: 200, y: -1, size: 30, fill: COL.board, weight: 700, anchor: 'middle' });
    T(g, str, { x: 260, size: 34, weight: 600 });
    tw(g, { o: 1, x: 0 }, m(mark), .6);
  });
}
// The title card every chapter opens with.
function titleCard(m, D, unit, title, line) {
  const g = G(scene, { o: 0, y: 24 });
  T(g, unit, { x: 800, y: 330, size: 28, fill: COL.dim, anchor: 'middle' });
  T(g, title, { x: 800, y: 430, size: 80, weight: 600, anchor: 'middle' });
  tw(g, { o: 1, y: 0 }, .2, 1.1, out);
  const r = say(scene, line, 800, 560, m('sub'), { size: 34, fill: COL.dim });
  tw(g, { o: 0, y: -24 }, D - .9, .8); hide(r, D - .9, .8);
}
// Credit line on the title card.
function credit(p, t0, D) {
  const e = say(p, 'Concepts from Bryant & O\u2019Hallaron, Computer Systems: A Programmer\u2019s Perspective (3rd ed.). Explanations and drawings are original.', 800, 700, t0, { size: 20, fill: COL.faint });
  if (D != null) hide(e, D - .9, .8);
  return e;
}
// A wide card for multiple-choice quick checks: BAND squeezes the prompt beside four options.
const WIDE = (y = 500) => ({ x: 160, y, w: 1280, cls: 'side' });

// Lesson lab bridge. When a lesson plays inside the platform (in an iframe), tell the page which beat is on screen,
// so the lab beside the player can show the same idea; and let the page jump the lesson to a beat.
// Messages out: { type: 'papermorph:beat', book, chapter, beat, index, playing }. In: { type: 'papermorph:seek', beat } and { type: 'papermorph:pause' }.
(() => {
  if (window.parent === window) return;
  const book = (location.pathname.match(/([^/]+)\/ch\d+\/(index\.html)?$/) || [])[1];
  let last = '';
  const tell = (force) => {
    if (typeof P === 'undefined' || typeof BEATS === 'undefined' || !BEATS[P.i]) return;
    const b = BEATS[P.i], msg = { type: 'papermorph:beat', book, chapter: CHAPTER.number, beat: b.id ?? b[0], index: P.i, playing: !!P.playing, started: !!P.started };
    const key = JSON.stringify(msg);
    if (!force && key === last) return;
    last = key;
    try { window.parent.postMessage(msg, location.origin); } catch {}
  };
  setInterval(() => tell(false), 250);
  setInterval(() => tell(true), 2000);
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent) return;
    if (e.data?.type === 'papermorph:pause') { if (P.playing) setPlaying(false); tell(true); return; }
    if (e.data?.type !== 'papermorph:seek') return;
    const i = BEATS.findIndex((b) => (b.id ?? b[0]) === e.data.beat);
    if (i < 0) return;
    if (!P.started) hideCover();
    seek(i, true);
    tell(true);
  });
})();
