import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AppSidebar } from './AppSidebar';

/** Slide-in navigation drawer for small screens. */
export function MobileNavigation({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    ref.current?.querySelector<HTMLElement>('a, button')?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer" ref={ref} role="dialog" aria-modal="true" aria-label="Navigation">
        <AppSidebar onNavigate={onClose} onClose={onClose} />
      </div>
    </>,
    document.body,
  );
}
