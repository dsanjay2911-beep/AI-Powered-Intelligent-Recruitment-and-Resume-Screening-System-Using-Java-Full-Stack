import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  Download,
  FileText,
  Layers,
  Mail,
  RefreshCw,
  Server,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchAdminDashboard } from '../../services/adminService';

interface AdminDashboardData {
  totalUsers?: number;
  totalCandidates?: number;
  activeCandidates?: number;
  totalRecruiters?: number;
  publishedJobs?: number;
  openPositions?: number;
  totalJobs?: number;
  totalApplications?: number;
  pendingReviewApps?: number;
  shortlistedCount?: number;
  scheduledInterviews?: number;
  totalAnalyses?: number;
  totalEnquiries?: number;
  pendingEnquiryCount?: number;
  pipelineCounts?: Record<string, number>;
  jobsByCategory?: Array<{ name: string; count: number }>;
  applicationTrends?: Array<{ date: string; applications: number }>;
  jobWiseApplications?: Array<{ title: string; applications: number }>;
  aiStats?: { completed: number; pending: number; processing: number; failed: number; notAnalyzed: number };
  upcomingInterviews?: Array<{
    id: string;
    title: string;
    candidateName: string;
    jobTitle: string;
    mode: string;
    status: string;
    scheduledAt: string;
  }>;
  recentApplications?: Array<{
    id: string;
    candidateName: string;
    jobTitle: string;
    companyName: string;
    status: string;
    appliedAt: string;
  }>;
  recentJobs?: Array<{
    id: string;
    title: string;
    companyName: string;
    location: string;
    status: string;
    applications: number;
  }>;
  pendingEnquiries?: Array<{
    id: string;
    fullName: string;
    subject: string;
    status: string;
  }>;
  recentActivity?: Array<{
    id: string;
    action: string;
    actorRole: string;
    details: string;
    createdAt: string;
  }>;
  health?: {
    status: string;
    components?: Record<string, { status: string; details: string }>;
  };
}

const CHART_COLORS = ['#3659E3', '#7C3AED', '#0891B2', '#0D9488', '#16A34A', '#F59E0B', '#DC2626'];

const STATUS_BADGE_MAP: Record<string, 'indigo' | 'purple' | 'success' | 'warning' | 'danger' | 'neutral'> = {
  APPLIED: 'indigo',
  UNDER_REVIEW: 'warning',
  SHORTLISTED: 'purple',
  INTERVIEW_SCHEDULED: 'indigo',
  INTERVIEW_COMPLETED: 'purple',
  SELECTED: 'success',
  REJECTED: 'danger',
  WITHDRAWN: 'neutral',
  PUBLISHED: 'success',
  DRAFT: 'warning',
  CLOSED: 'danger',
};

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const resp = await fetchAdminDashboard();
      setData(resp as unknown as AdminDashboardData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const handleExportSnapshot = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Users', data.totalUsers ?? 0],
      ['Total Candidates', data.totalCandidates ?? 0],
      ['Active Candidates', data.activeCandidates ?? 0],
      ['Recruiters', data.totalRecruiters ?? 0],
      ['Published Jobs', data.publishedJobs ?? 0],
      ['Open Positions', data.openPositions ?? 0],
      ['Total Applications', data.totalApplications ?? 0],
      ['Pending Review', data.pendingReviewApps ?? 0],
      ['Shortlisted', data.shortlistedCount ?? 0],
      ['Scheduled Interviews', data.scheduledInterviews ?? 0],
      ['Completed AI Analyses', data.totalAnalyses ?? 0],
      ['Pending Enquiries', data.pendingEnquiryCount ?? 0],
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `talentiq-admin-report-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Loading Executive Control Center..." />;
  if (error || !data) return <ErrorState message={error || 'Unable to load admin dashboard.'} onRetry={() => void load(false)} />;

  // Section B: 12 Compact Colorful KPI Cards
  const kpis = [
    { label: 'Total Users', value: data.totalUsers ?? 0, icon: Users, to: '/admin/users', accent: 'bg-blue-50 text-enterprise-blue', border: 'border-t-enterprise-blue' },
    { label: 'Total Candidates', value: data.totalCandidates ?? 0, icon: UserCheck, to: '/admin/users', accent: 'bg-cyan-50 text-cyan-700', border: 'border-t-cyan-600' },
    { label: 'Recruiters', value: data.totalRecruiters ?? 0, icon: Users, to: '/admin/users', accent: 'bg-purple-50 text-ai-purple', border: 'border-t-ai-purple' },
    { label: 'Published Jobs', value: data.publishedJobs ?? 0, icon: Briefcase, to: '/admin/categories', accent: 'bg-emerald-50 text-success', border: 'border-t-success' },
    { label: 'Open Positions', value: data.openPositions ?? 0, icon: Layers, to: '/admin/categories', accent: 'bg-teal-50 text-teal-brand', border: 'border-t-teal-brand' },
    { label: 'Applications', value: data.totalApplications ?? 0, icon: FileText, to: '/admin/activity-logs', accent: 'bg-blue-50 text-enterprise-blue', border: 'border-t-enterprise-blue' },
    { label: 'Pending Review', value: data.pendingReviewApps ?? 0, icon: Clock, to: '/admin/activity-logs', accent: 'bg-amber-50 text-warning', border: 'border-t-warning' },
    { label: 'Shortlisted', value: data.shortlistedCount ?? 0, icon: Star, to: '/admin/activity-logs', accent: 'bg-purple-50 text-ai-purple', border: 'border-t-ai-purple' },
    { label: 'Interviews', value: data.scheduledInterviews ?? 0, icon: Calendar, to: '/admin/activity-logs', accent: 'bg-cyan-50 text-cyan-700', border: 'border-t-cyan-600' },
    { label: 'AI Analyses', value: data.totalAnalyses ?? 0, icon: Sparkles, to: '/admin/ai-monitoring', accent: 'bg-purple-50 text-ai-purple', border: 'border-t-ai-purple' },
    { label: 'Pending Enquiries', value: data.pendingEnquiryCount ?? 0, icon: Mail, to: '/admin/enquiries', accent: 'bg-amber-50 text-warning', border: 'border-t-warning' },
    { label: 'System Status', value: data.health?.status || 'UNKNOWN', icon: Activity, to: '/admin/ai-monitoring', accent: 'bg-emerald-50 text-success', border: 'border-t-success' },
  ];

  // Section D: Pipeline Stages
  const pipelineStages = [
    { key: 'APPLIED', label: 'Applied', count: data.pipelineCounts?.APPLIED ?? 0, color: 'bg-enterprise-blue' },
    { key: 'UNDER_REVIEW', label: 'Under Review', count: data.pipelineCounts?.UNDER_REVIEW ?? 0, color: 'bg-warning' },
    { key: 'SHORTLISTED', label: 'Shortlisted', count: data.pipelineCounts?.SHORTLISTED ?? 0, color: 'bg-ai-purple' },
    { key: 'INTERVIEW', label: 'Interview', count: (data.pipelineCounts?.INTERVIEW_SCHEDULED ?? 0) + (data.pipelineCounts?.INTERVIEW_COMPLETED ?? 0), color: 'bg-cyan-600' },
    { key: 'SELECTED', label: 'Hired', count: data.pipelineCounts?.SELECTED ?? 0, color: 'bg-success' },
    { key: 'REJECTED', label: 'Rejected', count: data.pipelineCounts?.REJECTED ?? 0, color: 'bg-danger' },
  ];

  const statusChartData = Object.entries(data.pipelineCounts || {})
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({ name: status.replace('_', ' '), value: count }));

  const aiStats = data.aiStats || { completed: 0, pending: 0, processing: 0, failed: 0, notAnalyzed: 0 };

  const healthComponents = data.health?.components || {};
  const serviceChecks = [
    { name: 'Spring Boot API', status: data.health?.status === 'UP' || data.health?.status === 'DEGRADED' ? 'UP' : 'DOWN', detail: 'Port 8080 • REST + JWT', icon: Server },
    { name: 'MongoDB Database', status: healthComponents.mongodb?.status || 'UNKNOWN', detail: healthComponents.mongodb?.details || 'talentiq_ai', icon: Database },
    { name: 'FastAPI AI Service', status: healthComponents.aiService?.status || 'UNKNOWN', detail: healthComponents.aiService?.details || 'Port 8000 • ML/NLP', icon: Activity },
  ];

  const pendingActions = [
    { label: 'Unresolved Support Enquiries', count: data.pendingEnquiryCount ?? 0, to: '/admin/enquiries', variant: 'warning' as const },
    { label: 'Failed AI Resume Analyses', count: aiStats.failed, to: '/admin/ai-monitoring', variant: 'danger' as const },
    { label: 'Applications Pending Review', count: data.pendingReviewApps ?? 0, to: '/admin/activity-logs', variant: 'indigo' as const },
  ];

  return (
    <div className="space-y-6">
      {/* Section A: Dashboard Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">Executive Control Center</h1>
            <Badge variant="indigo">{range === '7d' ? 'Last 7 Days' : range === '30d' ? 'Last 30 Days' : 'All Time'}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted">
            Live MongoDB recruitment analytics, AI pipeline health, and operational activity.
            {lastUpdated && ` • Last updated ${lastUpdated.toLocaleTimeString()}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as '7d' | '30d' | 'all')}
            aria-label="Reporting period"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-ink focus:border-enterprise-blue focus:outline-none"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="all">All time</option>
          </select>
          <Button variant="secondary" size="sm" onClick={() => void load(true)} disabled={refreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button size="sm" onClick={handleExportSnapshot}>
            <Download className="h-3.5 w-3.5" /> Export Report
          </Button>
        </div>
      </div>

      {/* Section B: 12 Compact KPI Cards */}
      <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              to={k.to}
              className={`group rounded-xl border border-line border-t-2 ${k.border} bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[10px] font-bold uppercase tracking-wider text-muted">{k.label}</span>
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${k.accent}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold tabular-nums text-ink group-hover:text-enterprise-blue">
                {k.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Section D: Recruitment Pipeline */}
      <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-ink">Recruitment Pipeline Overview</h2>
            <p className="text-xs text-muted">Synchronized live counts across every hiring stage.</p>
          </div>
          <Link to="/admin/activity-logs" className="text-xs font-semibold text-enterprise-blue hover:underline">
            View Audit Trail →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {pipelineStages.map((stage) => (
            <Link key={stage.key} to="/admin/activity-logs" className="rounded-xl border border-slate-100 bg-canvas p-3.5 transition hover:border-enterprise-blue/40 hover:bg-white">
              <div className={`mb-2 h-1.5 w-10 rounded-full ${stage.color}`} />
              <p className="text-[11px] font-medium text-muted">{stage.label}</p>
              <p className="mt-0.5 text-xl font-extrabold tabular-nums text-ink">{stage.count}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Section C: 4 Real Analytics Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Application Trends (MongoDB)</h2>
            <Badge variant="indigo">Live</Badge>
          </div>
          <div className="h-60">
            {(data.applicationTrends || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted">No dated applications yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.applicationTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#667085' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="applications" stroke="#3659E3" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-ink">Application Status Distribution</h2>
          <div className="h-60">
            {statusChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted">No application records yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusChartData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={82} paddingAngle={2} label>
                    {statusChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Jobs by Department / Category</h2>
            <Link to="/admin/categories" className="text-xs font-semibold text-enterprise-blue hover:underline">Manage</Link>
          </div>
          <div className="h-60">
            {(data.jobsByCategory || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted">No category data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.jobsByCategory} layout="vertical" margin={{ left: 30, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 10, fill: '#667085' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#7C3AED" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-ink">Top Job-wise Application Comparison</h2>
          <div className="h-60">
            {(data.jobWiseApplications || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted">No jobs yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.jobWiseApplications} margin={{ bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="title" tick={{ fontSize: 10, fill: '#667085' }} interval={0} angle={-18} textAnchor="end" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} />
                  <Tooltip />
                  <Bar dataKey="applications" fill="#0D9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Sections E, H, I, J: Operational Control Row */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Section E: Recent Applications Table */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Recent Applications</h2>
            <span className="text-xs text-muted">Latest 6 records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line text-[11px] font-semibold uppercase text-muted">
                <tr>
                  <th className="py-2 pr-3">Candidate</th>
                  <th className="py-2 pr-3">Applied Job</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Applied Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data.recentApplications || []).length === 0 ? (
                  <tr><td colSpan={4} className="py-6 text-center text-muted">No recent applications.</td></tr>
                ) : (
                  (data.recentApplications || []).map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-semibold text-ink">{app.candidateName}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{app.jobTitle}</td>
                      <td className="py-2.5 pr-3">
                        <Badge variant={STATUS_BADGE_MAP[app.status] || 'neutral'}>{app.status.replace('_', ' ')}</Badge>
                      </td>
                      <td className="py-2.5 text-muted">{app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section J + I: System Health & Pending Actions */}
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink">System &amp; AI Health</h2>
              <Badge variant={data.health?.status === 'UP' ? 'success' : 'warning'}>{data.health?.status || 'UNKNOWN'}</Badge>
            </div>
            <div className="space-y-2">
              {serviceChecks.map((svc) => {
                const Icon = svc.icon;
                const isUp = svc.status === 'UP';
                return (
                  <div key={svc.name} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-canvas p-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-enterprise-blue" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink">{svc.name}</p>
                        <p className="truncate text-[10px] text-muted">{svc.detail}</p>
                      </div>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${isUp ? 'bg-green-50 text-success' : 'bg-red-50 text-danger'}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${isUp ? 'bg-success' : 'bg-danger'}`} />
                      {svc.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-ink">
              <AlertTriangle className="h-4 w-4 text-warning" /> Pending Admin Actions
            </h2>
            <div className="space-y-2">
              {pendingActions.map((act) => (
                <Link key={act.label} to={act.to} className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2 text-xs transition hover:bg-slate-100">
                  <span className="font-medium text-ink">{act.label}</span>
                  <Badge variant={act.count > 0 ? act.variant : 'success'}>{act.count}</Badge>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sections F, G, H, K: Jobs, Interview Calendar, AI Screening Analytics, Activity Timeline */}
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
        {/* Section F: Recent Jobs */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-ink">Recent Jobs</h2>
          <div className="space-y-2.5">
            {(data.recentJobs || []).map((j) => (
              <div key={j.id} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">{j.title}</p>
                  <p className="truncate text-[11px] text-muted">{j.companyName} • {j.applications} apps</p>
                </div>
                <Badge variant={STATUS_BADGE_MAP[j.status] || 'neutral'}>{j.status}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Section G: Upcoming Interviews */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-ink">
            <Calendar className="h-4 w-4 text-cyan-700" /> Upcoming Interviews
          </h2>
          {(data.upcomingInterviews || []).length === 0 ? (
            <p className="py-4 text-xs text-muted">No upcoming interviews scheduled.</p>
          ) : (
            <div className="space-y-2.5">
              {(data.upcomingInterviews || []).map((iv) => (
                <div key={iv.id} className="rounded-lg border border-slate-100 bg-canvas p-2.5">
                  <p className="truncate text-xs font-bold text-ink">{iv.candidateName}</p>
                  <p className="truncate text-[11px] text-muted">{iv.jobTitle} • {iv.mode}</p>
                  <p className="mt-0.5 text-[10px] font-medium text-enterprise-blue">{new Date(iv.scheduledAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section H: AI Screening Analytics */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">AI Screening Status</h2>
            <Sparkles className="h-4 w-4 text-ai-purple" />
          </div>
          <div className="space-y-2 text-xs">
            {[
              { label: 'Completed', value: aiStats.completed, cls: 'text-success bg-green-50' },
              { label: 'Processing', value: aiStats.processing, cls: 'text-enterprise-blue bg-blue-50' },
              { label: 'Pending', value: aiStats.pending, cls: 'text-warning bg-amber-50' },
              { label: 'Failed', value: aiStats.failed, cls: 'text-danger bg-red-50' },
              { label: 'Not Analyzed', value: aiStats.notAnalyzed, cls: 'text-muted bg-slate-100' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between rounded-lg px-3 py-1.5 bg-canvas">
                <span className="font-medium text-ink">{row.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${row.cls}`}>{row.value}</span>
              </div>
            ))}
          </div>
          <Link to="/admin/ai-monitoring" className="mt-3 inline-block text-xs font-semibold text-ai-purple hover:underline">
            View Model Evaluation →
          </Link>
        </div>

        {/* Section K: Recent Administrative Activity */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Audit Activity Timeline</h2>
            <ClipboardList className="h-4 w-4 text-muted" />
          </div>
          {(data.recentActivity || []).length === 0 ? (
            <div className="flex items-center gap-2 py-4 text-xs text-muted">
              <CheckCircle2 className="h-4 w-4 text-success" /> No recent logs.
            </div>
          ) : (
            <div className="space-y-2.5">
              {(data.recentActivity || []).map((log) => (
                <div key={log.id} className="border-l-2 border-enterprise-blue/50 pl-3">
                  <p className="text-xs font-semibold text-ink">{log.action.replace(/_/g, ' ')}</p>
                  <p className="truncate text-[11px] text-muted">{log.actorRole} • {log.details}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
