/**
 * Drawing pieces for the lesson labs: small interactive SVG scenes that show the idea the lesson is explaining.
 * They keep the cream look of the 3D labs in both themes. Colours mean the same thing as in the lessons.
 */
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';

export const K = {
  cpu: '#c98a12', mem: '#2f7fa8', disk: '#b4487f', os: '#6e55c2', net: '#23895a', proc: '#cf5a35',
  ink: '#1d1b18', dim: '#7d7265', line: '#e3d4bf', card: '#fffaf2', bg: '#f4ebe0',
  good: '#2f8f4e', bad: '#c8553d', task: '#a8650b',
};
export const MONO = '"JetBrains Mono Variable", "JetBrains Mono", Menlo, Consolas, monospace';

/** The drawing area. Width is always 800 units; the height is set per scene. */
export function Stage({ h = 320, children, label }: { h?: number; children: ReactNode; label: string }) {
  return (
    <svg className="ll-stage" viewBox={`0 0 800 ${h}`} role="img" aria-label={label}>
      <defs>
        {/* isometric grid paper, and the soft shadow every raised piece casts on it */}
        <pattern id="ll-dots" width="56" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 0L56 32M56 0L0 32" stroke="#e4d6c2" strokeWidth="1" />
        </pattern>
        <radialGradient id="ll-glow" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#fbf5ec" stopOpacity="0.9" /><stop offset="100%" stopColor="#f4ebe0" stopOpacity="0" />
        </radialGradient>
        <filter id="ll-soft" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#7a5a32" floodOpacity="0.18" />
        </filter>
      </defs>
      <rect className="ll-bg" x={0} y={0} width={800} height={h} fill="url(#ll-dots)" />
      <rect className="ll-bg" x={0} y={0} width={800} height={h} fill="url(#ll-glow)" />
      {children}
    </svg>
  );
}

export function Txt({
  x, y, children, size = 15, color = K.ink, anchor = 'middle', weight = 500, mono = false, style,
}: {
  x: number; y: number; children: ReactNode; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end';
  weight?: number; mono?: boolean; style?: CSSProperties;
}) {
  return (
    <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} fontWeight={weight} fontFamily={mono ? MONO : undefined} style={style}>
      {children}
    </text>
  );
}

/** Mix a #rrggbb colour toward another: t = 0 keeps a, t = 1 gives b. */
export function mix(a: string, b: string, t: number) {
  const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/**
 * A raised tile, the look of the 3D labs flattened to a drawing: a light top face standing on a darker edge,
 * with a soft shadow on the dot paper. (x, y) is the top-left corner; `on` lifts it and fills it with colour.
 */
export function Slab({ x, y, w, h, color, on = false, r = 10, depth = 7 }: { x: number; y: number; w: number; h: number; color: string; on?: boolean; r?: number; depth?: number }) {
  const lift = on ? 2 : 0;
  // pastel faces with a thick ink outline, like hand-inked isometric blocks
  const face = on ? mix(color, '#ffffff', 0.62) : mix(color, '#fffaf2', 0.82);
  const side = on ? mix(color, '#ffffff', 0.35) : mix(color, '#e9dccb', 0.62);
  return (
    <g transform={`translate(0 ${-lift})`} style={{ transition: 'transform .2s' }}>
      <rect className="ll-solid" x={x} y={y + depth} width={w} height={h} rx={r} fill={side} stroke={K.ink} strokeWidth={2.5} filter="url(#ll-soft)" />
      <rect className="ll-face" x={x} y={y} width={w} height={h} rx={r} fill={face} stroke={K.ink} strokeWidth={2.5} style={{ transition: 'fill .25s' }} />
    </g>
  );
}

/** A raised box centred on (x, y). */
export function Box({
  x, y, w, h, label, sub, color = K.ink, on = false, dim = false, onClick, mono = false, size = 15, title,
}: {
  x: number; y: number; w: number; h: number; label?: ReactNode; sub?: ReactNode; color?: string; on?: boolean; dim?: boolean;
  onClick?: () => void; mono?: boolean; size?: number; title?: string;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      opacity={dim ? 0.35 : 1}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : undefined, transition: 'opacity .3s' }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      {title && <title>{title}</title>}
      <Slab x={-w / 2} y={-h / 2 - 3} w={w} h={h} color={color} on={on} />
      {label != null && <Txt x={0} y={sub != null ? -3 : size * 0.35} size={size} weight={600} mono={mono}>{label}</Txt>}
      {sub != null && <Txt x={0} y={size * 0.35 + 14} size={Math.round(size * 0.78)} color={K.dim} mono={mono}>{sub}</Txt>}
    </g>
  );
}

export function Arrow({ x1, y1, x2, y2, color: _color, dash, w = 2.5, on = true }: { x1: number; y1: number; x2: number; y2: number; color?: string; dash?: string; w?: number; on?: boolean }) {
  const id = `ll-arrow${useId().replace(/:/g, '')}`;
  return (
    <g opacity={on ? 1 : 0.18} style={{ transition: 'opacity .3s' }}>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={K.ink} />
        </marker>
      </defs>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={K.ink} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" markerEnd={`url(#${id})`} />
    </g>
  );
}

/** A dot that slides from (x1,y1) to (x2,y2) each time `run` changes. */
export function Packet({ x1, y1, x2, y2, run, color = K.task, ms = 700 }: { x1: number; y1: number; x2: number; y2: number; run: number; color?: string; ms?: number }) {
  if (!run) return null;
  return (
    <circle key={run} r={7} fill={mix(color, '#ffffff', 0.25)} stroke={K.ink} strokeWidth={2.5}>
      <animate attributeName="cx" from={x1} to={x2} dur={`${ms}ms`} fill="freeze" />
      <animate attributeName="cy" from={y1} to={y2} dur={`${ms}ms`} fill="freeze" />
      <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.85;1" dur={`${ms}ms`} fill="freeze" />
    </circle>
  );
}

/** One clickable bit cell. */
export function Bit({ x, y, v, onClick, color = K.cpu, w = 56, h = 56, weight }: { x: number; y: number; v: 0 | 1; onClick?: () => void; color?: string; w?: number; h?: number; weight?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : undefined }} role={onClick ? 'button' : undefined}
      aria-label={onClick ? `bit ${v}, click to flip` : undefined}>
      {weight != null && <Txt x={w / 2} y={-10} size={13} color={K.dim} mono>{weight}</Txt>}
      <Slab x={3} y={v ? -2 : 0} w={w - 6} h={h - 6} color={color} on={!!v} r={8} depth={v ? 4 : 7} />
      <Txt x={w / 2} y={h * 0.6 + (v ? -2 : 0)} size={24} weight={700} mono>{v}</Txt>
    </g>
  );
}

/** Buttons and readouts under the drawing. */
export function Controls({ children }: { children: ReactNode }) {
  return <div className="ll-controls">{children}</div>;
}
export function Btn({ children, onClick, on, disabled, title }: { children: ReactNode; onClick: () => void; on?: boolean; disabled?: boolean; title?: string }) {
  return (
    <button type="button" className={`ll-btn${on ? ' on' : ''}`} onClick={onClick} disabled={disabled} aria-pressed={on} title={title}>
      {children}
    </button>
  );
}
export function Slider({ label, value, min, max, step = 1, onChange, fmt }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return (
    <label className="ll-slider">
      <span>{label}: <b>{fmt ? fmt(value) : value}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
export function Readout({ items }: { items: [string, ReactNode, boolean?][] }) {
  return (
    <div className="ll-readout">
      {items.map(([k, v, good]) => (
        <span key={k} className={good === undefined ? '' : good ? 'good' : 'bad'}>{k}: <b>{v}</b></span>
      ))}
    </div>
  );
}

/** Calls fn every `ms` while `on` is true. */
export function useTicker(on: boolean, ms: number, fn: () => void) {
  const f = useRef(fn);
  f.current = fn;
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => f.current(), ms);
    return () => clearInterval(t);
  }, [on, ms]);
}

export const bits8 = (n: number) => Array.from({ length: 8 }, (_, i) => ((n >> (7 - i)) & 1) as 0 | 1);
export const hex = (n: number, digits = 2) => '0x' + n.toString(16).toUpperCase().padStart(digits, '0');
