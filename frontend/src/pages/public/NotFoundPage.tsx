import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-brand">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-5 text-sm font-bold text-indigo-brand">404 ERROR</p>
      <h1 className="mt-1 text-3xl font-extrabold text-navy">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/">
          <Button>Go Home</Button>
        </Link>
        <Link to="/jobs">
          <Button variant="secondary">Browse Jobs</Button>
        </Link>
      </div>
    </div>
  );
}
