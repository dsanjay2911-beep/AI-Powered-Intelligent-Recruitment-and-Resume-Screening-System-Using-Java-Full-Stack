import { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-gradient-to-r from-[#3659E3] to-[#4F46E5] text-white shadow-[0_1px_2px_rgba(54,89,227,0.3),0_4px_12px_rgba(54,89,227,0.18)] hover:from-[#2c4bd1] hover:to-[#4338ca]',
  secondary:
    'bg-white text-ink border border-slate-200 shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:border-slate-300 hover:bg-slate-50',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100/90 hover:text-ink',
  danger:
    'bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white shadow-sm hover:from-[#b91c1c] hover:to-[#991b1b]',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-enterprise-blue/35 disabled:cursor-not-allowed disabled:opacity-55 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
