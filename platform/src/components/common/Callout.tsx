import type { ReactNode } from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, Lightbulb } from 'lucide-react';

const ICON = { tip: Lightbulb, warning: AlertTriangle, definition: BookOpen, takeaway: CheckCircle2 };

export function Callout({ kind, title, children }: { kind: keyof typeof ICON; title?: string; children: ReactNode }) {
  const Icon = ICON[kind];
  return (
    <div className={`callout callout-${kind}`} role="note">
      <Icon size={16} aria-hidden />
      <div style={{ minWidth: 0, flex: 1 }}>
        {title && <p className="callout-title">{title}</p>}
        {children}
      </div>
    </div>
  );
}
