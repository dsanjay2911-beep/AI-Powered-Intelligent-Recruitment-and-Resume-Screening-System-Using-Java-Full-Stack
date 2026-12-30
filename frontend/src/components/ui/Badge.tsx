import { ReactNode } from 'react';

type BadgeVariant = 'indigo' | 'purple' | 'cyan' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  indigo: 'bg-blue-50/90 text-[#2c4bd1] ring-1 ring-inset ring-blue-200/80',
  purple: 'bg-purple-50/90 text-ai-purple ring-1 ring-inset ring-purple-200/80',
  cyan: 'bg-cyan-50/90 text-cyan-700 ring-1 ring-inset ring-cyan-200/80',
  success: 'bg-emerald-50/90 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
  warning: 'bg-amber-50/90 text-amber-700 ring-1 ring-inset ring-amber-200/80',
  danger: 'bg-red-50/90 text-red-700 ring-1 ring-inset ring-red-200/80',
  neutral: 'bg-slate-100/90 text-slate-600 ring-1 ring-inset ring-slate-200/80',
};

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}
