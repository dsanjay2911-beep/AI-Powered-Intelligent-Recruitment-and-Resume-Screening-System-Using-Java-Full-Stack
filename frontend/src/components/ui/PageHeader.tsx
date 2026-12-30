import { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeVariant?: 'indigo' | 'purple' | 'cyan' | 'success' | 'warning' | 'danger' | 'neutral';
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, badge, actions }: PageHeaderProps) {
  return (
    <div className="premium-banner relative overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-purple-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-blue-400/15 blur-2xl" />
      <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="max-w-2xl">
          {badge && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> {badge}
            </span>
          )}
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-1 text-xs text-slate-200 sm:text-sm">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
