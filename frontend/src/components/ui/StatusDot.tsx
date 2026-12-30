interface StatusDotProps {
  status: 'UP' | 'DOWN' | 'DEGRADED' | 'PENDING' | string;
}

export function StatusDot({ status }: StatusDotProps) {
  const color =
    status === 'UP'
      ? 'bg-success'
      : status === 'DEGRADED' || status === 'PENDING'
        ? 'bg-amber-500'
        : 'bg-danger';

  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />;
}
