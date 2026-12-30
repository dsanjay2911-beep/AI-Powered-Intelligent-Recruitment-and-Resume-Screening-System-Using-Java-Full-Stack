import { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrainCircuit, Globe, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

interface DashboardEntryLayoutProps {
  title: string;
  subtitle: string;
  roleLabel: string;
  children: ReactNode;
}

export function DashboardEntryLayout({
  title,
  subtitle,
  roleLabel,
  children,
}: DashboardEntryLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <span className="text-base font-extrabold text-navy">TalentIQ AI</span>
            </Link>
            <Badge variant="indigo">{roleLabel}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <Globe className="h-4 w-4" />
                Public Site
              </Button>
            </Link>
            <Button variant="secondary" size="sm" onClick={() => void handleLogout()}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          {user && (
            <p className="mt-1 text-xs text-slate-500">
              Signed in as <span className="font-semibold text-navy">{user.email}</span>
            </p>
          )}
        </div>
        {children}
      </main>
    </div>
  );
}
