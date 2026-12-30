import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface EnterpriseTopBarProps {
  portalName: string;
  searchPlaceholder: string;
  searchTargetPath: string;
  notificationsPath: string;
  profilePath: string;
  settingsPath?: string;
  unreadCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
}

export function EnterpriseTopBar({
  portalName,
  searchPlaceholder,
  searchTargetPath,
  notificationsPath,
  profilePath,
  settingsPath,
  unreadCount,
  collapsed,
  onToggleCollapse,
  onOpenMobile,
}: EnterpriseTopBarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const segments = location.pathname.split('/').filter(Boolean);
  const currentLabel = segments[segments.length - 1]
    ? segments[segments.length - 1].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Dashboard';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `${searchTargetPath}?q=${encodeURIComponent(q)}` : searchTargetPath);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/88 px-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-ink lg:inline-flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <div className="min-w-0">
          <p className="truncate text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">{portalName}</p>
          <p className="truncate text-sm font-extrabold tracking-tight text-ink">{currentLabel}</p>
        </div>
      </div>

      {/* Global Search */}
      <form onSubmit={handleSearch} className="hidden max-w-sm flex-1 items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-2 transition focus-within:border-enterprise-blue focus-within:bg-white focus-within:shadow-sm md:flex">
        <Search className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full border-0 bg-transparent p-0 text-xs text-ink placeholder:text-slate-400 focus:shadow-none focus:ring-0"
        />
      </form>

      <div className="flex items-center gap-2">
        <Link
          to={notificationsPath}
          className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 hover:text-ink"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white shadow-sm">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-2.5 py-1.5 text-sm font-medium text-ink shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:bg-slate-50"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#3659E3] to-[#7C3AED] text-xs font-bold text-white">
              {user?.fullName?.[0]?.toUpperCase() || 'U'}
            </span>
            <span className="hidden max-w-28 truncate text-xs font-semibold sm:inline">
              {user?.fullName || 'Account'}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200/90 bg-white py-1.5 shadow-xl">
                <div className="border-b border-slate-100 px-4 py-2.5">
                  <p className="truncate text-xs font-bold text-ink">{user?.fullName}</p>
                  <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
                </div>
                <Link
                  to={profilePath}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-3.5 w-3.5" /> Profile
                </Link>
                {settingsPath && (
                  <Link
                    to={settingsPath}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-3.5 w-3.5" /> Settings
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2 text-xs font-semibold text-danger hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
