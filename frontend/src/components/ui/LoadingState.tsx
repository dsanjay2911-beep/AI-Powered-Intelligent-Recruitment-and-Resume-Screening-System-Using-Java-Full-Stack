import { LoadingSpinner } from './LoadingSpinner';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-line bg-white py-12 text-sm text-muted">
      <LoadingSpinner />
      <p>{message}</p>
    </div>
  );
}
