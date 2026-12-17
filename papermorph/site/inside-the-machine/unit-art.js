// Chalk sketches for the unit headers on the contents page, one per unit, drawn in the unit's colour.
'use strict';
(() => {
  let k = 0;
  const P = (d, cls = '', extra = '') => `<path class="d ${cls}" pathLength="1" style="--k:${k++}" d="${d}" ${extra}/>`;
  const Tx = (x, y, s, size = 24, cls = '', anchor = 'start') => `<text class="t ${cls}" style="--k:${k++}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
  const R = (x, y, w, h, cls = '') => P(`M${x} ${y}h${w}v${h}h${-w}z`, cls);
  const reset = s => { k = 0; return s; };
  window.UNIT_ART = [
    // 1 Programs and data: a file becoming bits
    reset(R(240, 60, 90, 60) + Tx(285, 98, '.c', 24, '', 'middle') + P('M340 90H400') + P('M392 82l10 8-10 8') +
      [...'01000001'].map((b, i) => Tx(420 + i * 20, 98, b, 22, i % 2 ? 'a' : '')).join('')),
    // 2 The hardware: a chip with pins
    reset(R(300, 40, 100, 100) + R(325, 65, 50, 50, 'a') + Array.from({ length: 4 }, (_, i) => P(`M${315 + i * 23} 40v-16M${315 + i * 23} 140v16`, 'a')).join('') +
      Tx(450, 100, 'L1 · L2 · RAM', 22)),
    // 3 The operating system: two processes and a kernel line
    reset(R(250, 40, 90, 50) + R(370, 40, 90, 50) + Tx(295, 72, 'A', 22, '', 'middle') + Tx(415, 72, 'B', 22, '', 'middle') +
      P('M230 120H520', 'a') + Tx(375, 150, 'kernel', 20, 'a', 'middle')),
    // 4 The network: client and server with a link
    reset(R(240, 60, 80, 60) + R(480, 60, 80, 60) + P('M330 90C380 50 420 130 470 90') + Tx(280, 150, 'client', 20, 'a', 'middle') + Tx(520, 150, 'server', 20, 'a', 'middle')),
  ];
})();
