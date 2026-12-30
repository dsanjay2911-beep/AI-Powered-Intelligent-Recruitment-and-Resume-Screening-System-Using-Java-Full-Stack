import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  BrainCircuit,
  Briefcase,
  Calendar,
  FileSearch,
  FileText,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Sparkles,
  Target,
  User,
  X,
} from 'lucide-react';
import { AnnouncementsBanner } from '../components/common/AnnouncementsBanner';
import { EnterpriseTopBar } from '../components/common/EnterpriseTopBar';
import { useAuth } from '../context/AuthContext';
import { fetchUnreadCount } from '../services/notificationService';

const candidateNavGroups = [
  {
    label: 'Workspace',
    items: [
      { to: '/candidate/dashboard', label: 'Career Dashboard', icon: LayoutDashboard },
      { to: '/candidate/profile', label: 'My Profile', icon: User },
      { to: '/candidate/resumes', label: 'My Resumes', icon: FileText },
    ],
  },
  {
    label: 'AI Intelligence',
    items: [
      { to: '/candidate/resume-analyzer', label: 'AI Resume Analyzer', icon: FileSearch },
      { to: '/candidate/skill-gap', label: 'Skill Gap & Roadmap', icon: Target },
      { to: '/candidate/recommended-jobs', label: 'Recommended Jobs', icon: Sparkles },
    ],
  },
  {
    label: 'Opportunities',
    items: [
      { to: '/candidate/jobs', label: 'Find Jobs', icon: Search },
      { to: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
      { to: '/candidate/applications', label: 'My Applications', icon: Briefcase },
      { to: '/candidate/interviews', label: 'My Interviews', icon: Calendar },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/candidate/notifications', label: 'Notifications', icon: Bell },
      { to: '/candidate/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function CandidateLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadUnread = () => fetchUnreadCount().then(setUnreadCount).catch(() => {});
    loadUnread();
    const timer = window.setInterval(loadUnread, 30000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-screen bg-canvas">
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen flex-col bg-sidebar text-slate-200 transition-all duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          collapsed ? 'lg:w-[72px]' : 'w-[248px]'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden text-white">
            <div className="brand-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <BrainCircuit className="h-4 w-4" />
            </div>
            {!collapsed && <span className="truncate text-[15px] font-extrabold tracking-tight">TalentIQ AI</span>}
          </Link>
          <button type="button" className="text-slate-400 hover:text-white lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {candidateNavGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                          isActive
                            ? 'bg-enterprise-blue text-white shadow-sm'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 bg-[#0b1220] p-3">
          <button
            type="button"
            title={collapsed ? 'Sign Out' : undefined}
            onClick={() => void logout().then(() => navigate('/login'))}
            className="flex w-full items-center gap-3 rounded-lg bg-white/5 px-3 py-2 text-[13px] font-semibold text-slate-200 transition hover:bg-red-500/20 hover:text-red-200"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <EnterpriseTopBar
          portalName="Candidate Portal"
          searchPlaceholder="Search published jobs..."
          searchTargetPath="/candidate/jobs"
          notificationsPath="/candidate/notifications"
          profilePath="/candidate/profile"
          settingsPath="/candidate/settings"
          unreadCount={unreadCount}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onOpenMobile={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <AnnouncementsBanner />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
