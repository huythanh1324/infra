import type { ReactNode } from 'react';

export function Badge({ children, tone, title }: { children: ReactNode; tone?: 'accent' | 'success'; title?: string }) {
  return <span className={`badge${tone ? ` badge-${tone}` : ''}`} title={title}>{children}</span>;
}

/** A thin progress bar with a numeric label, so progress is never shown by colour alone. */
export function Progress({ value, label = true, name }: { value: number; label?: boolean; name?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="progress">
      <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={name ?? 'Progress'}>
        <div className="bar-fill" style={{ width: `${pct}%` }} />
      </div>
      {label && <span className="progress-label">{pct}%</span>}
    </div>
  );
}

export function TrackDot({ color, title }: { color: string; title?: string }) {
  return <span className="dot" style={{ background: color }} title={title} aria-hidden={title ? undefined : true} />;
}
