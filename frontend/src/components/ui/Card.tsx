import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-surface p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04),0_12px_28px_rgba(15,23,42,0.03)] transition-all duration-200 hover:border-indigo-200/80 hover:shadow-[0_6px_18px_rgba(54,89,227,0.07),0_16px_36px_rgba(15,23,42,0.05)] ${className}`}
    >
      {children}
    </div>
  );
}
