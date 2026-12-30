import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  BrainCircuit,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock,
  Cpu,
  Download,
  FileSearch,
  FileText,
  Gauge,
  GitBranch,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Tags,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { EnterpriseTopBar } from '../components/common/EnterpriseTopBar';
import { useAuth } from '../context/AuthContext';
import { fetchUnreadCount } from '../services/notificationService';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export const adminNavGroups: NavGroup[] = [
  {
    label: 'OVERVIEW',
    items: [
      { to: '/admin/dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
      { to: '/admin/analytics', label: 'Recruitment Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'USER MANAGEMENT',
    items: [
      { to: '/admin/users', label: 'All Users', icon: Users },
      { to: '/admin/candidates', label: 'Candidate Management', icon: UserCheck },
      { to: '/admin/recruiters', label: 'Recruiter Management', icon: UserCog },
      { to: '/admin/organizations', label: 'Organization Management', icon: Building2 },
      { to: '/admin/roles-permissions', label: 'Roles & Permissions', icon: ShieldCheck },
    ],
  },
  {
    label: 'RECRUITMENT MANAGEMENT',
    items: [
      { to: '/admin/jobs', label: 'Job Management', icon: Briefcase },
      { to: '/admin/applications', label: 'Application Management', icon: FileText },
      { to: '/admin/resumes', label: 'Resume Management', icon: FileSearch },
      { to: '/admin/pipeline', label: 'Recruitment Pipeline', icon: GitBranch },
      { to: '/admin/interviews', label: 'Interview Management', icon: CalendarDays },
      { to: '/admin/interview-feedback', label: 'Interview Feedback', icon: MessageSquare },
      { to: '/admin/offers', label: 'Offer Management', icon: Award },
    ],
  },
  {
    label: 'AI INTELLIGENCE',
    items: [
      { to: '/admin/ai-history', label: 'AI Screening History', icon: Clock },
      { to: '/admin/resume-analysis', label: 'Resume Analysis', icon: Sparkles },
      { to: '/admin/ai-performance', label: 'AI Performance Analytics', icon: Gauge },
      { to: '/admin/ai-monitoring', label: 'AI & Model Health', icon: Cpu },
    ],
  },
  {
    label: 'MASTER DATA',
    items: [
      { to: '/admin/categories', label: 'Categories & Departments', icon: Tags },
      { to: '/admin/employment-types', label: 'Employment Types', icon: Briefcase },
      { to: '/admin/qualifications', label: 'Qualification Management', icon: GraduationCap },
    ],
  },
  {
    label: 'COMMUNICATION & REPORTS',
    items: [
      { to: '/admin/notifications', label: 'Notification Management', icon: Bell },
      { to: '/admin/enquiries', label: 'Support & Enquiries', icon: Mail },
      { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/admin/reports', label: 'Reports & Exports', icon: Download },
    ],
  },
  {
    label: 'SYSTEM ADMINISTRATION',
    items: [
      { to: '/admin/activity-logs', label: 'Audit Logs', icon: ClipboardList },
      { to: '/admin/system-health', label: 'System Health', icon: HeartPulse },
    ],
  },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(adminNavGroups.map((g) => [g.label, true]))
  );
  const [unreadCount, setUnreadCount] = useState(0);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const loadUnread = () => fetchUnreadCount().then(setUnreadCount).catch(() => {});
    loadUnread();
    const timer = window.setInterval(loadUnread, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredGroups = adminNavGroups;

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div className="flex min-h-screen bg-canvas">
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen flex-col bg-sidebar text-slate-200 transition-all duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          collapsed ? 'lg:w-[72px]' : 'w-[248px]'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 overflow-hidden text-white">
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
          {filteredGroups.map((group) => {
            const isOpen = openGroups[group.label] !== false;
            const hasActive = group.items.some((i) => location.pathname === i.to);
            return (
              <div key={group.label}>
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.label)}
                    className={`mb-1 flex w-full items-center justify-between px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                      hasActive ? 'text-blue-300' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{group.label}</span>
                    <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${isOpen ? '' : '-rotate-90'}`} />
                  </button>
                )}
                {(collapsed || isOpen) && (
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
                )}
              </div>
            );
          })}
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
          portalName="Admin Control Center"
          searchPlaceholder="Search users or audit logs..."
          searchTargetPath="/admin/users"
          notificationsPath="/admin/notifications"
          profilePath="/admin/dashboard"
          unreadCount={unreadCount}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onOpenMobile={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
