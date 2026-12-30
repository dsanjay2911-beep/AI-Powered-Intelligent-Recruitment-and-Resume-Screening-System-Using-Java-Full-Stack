import { ReactNode, useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';

interface DetailModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function DetailModal({
  open,
  title,
  subtitle,
  badge,
  icon,
  onClose,
  children,
  footer,
}: DetailModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/20 bg-white shadow-[0_24px_60px_rgba(16,24,40,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Premium Gradient Header */}
        <div className="premium-banner relative flex items-start justify-between gap-4 px-6 py-5 text-white">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-purple-400/20 blur-2xl" />
          <div className="relative flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
              {icon || <Sparkles className="h-5 w-5 text-blue-100" />}
            </div>
            <div>
              {badge && (
                <span className="mb-1 inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-blue-100">
                  {badge}
                </span>
              )}
              <h3 className="text-lg font-extrabold tracking-tight">{title}</h3>
              {subtitle && <p className="mt-0.5 text-xs text-slate-200">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25"
            aria-label="Close popup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[68vh] overflow-y-auto p-6 text-sm">{children}</div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/80 px-6 py-3.5">
          {footer}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-ink shadow-sm transition hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
