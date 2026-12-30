import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconClassName?: string;
  to?: string;
  hint?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconClassName = 'bg-blue-50 text-enterprise-blue',
  to,
  hint,
}: StatCardProps) {
  const content = (
    <div className="group rounded-2xl border border-slate-200/85 bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_4px_12px_rgba(16,24,40,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-enterprise-blue/40 hover:shadow-[0_8px_20px_rgba(54,89,227,0.09)]">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold uppercase tracking-wider text-muted">{label}</span>
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ring-black/5 ${iconClassName}`}>
          {icon}
        </div>
      </div>
      <p className="mt-2.5 text-2xl font-extrabold tabular-nums tracking-tight text-ink group-hover:text-enterprise-blue">{value}</p>
      {hint && <p className="mt-1 truncate text-[11px] text-muted">{hint}</p>}
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}
