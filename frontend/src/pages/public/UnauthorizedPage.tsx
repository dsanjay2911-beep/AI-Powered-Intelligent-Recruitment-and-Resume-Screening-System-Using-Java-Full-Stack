import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-danger">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="mt-6 text-2xl font-extrabold text-navy">Access Denied</h1>
      <p className="mt-2 text-sm text-slate-600">
        You do not have permission to view this page with your current account role.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/">
          <Button>Back to Home</Button>
        </Link>
        <Link to="/login">
          <Button variant="secondary">Sign In</Button>
        </Link>
      </div>
    </div>
  );
}
