import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  FileSearch,
  FileText,
  Kanban,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchRecruiterApplications } from '../../services/applicationService';
import { fetchRecruiterInterviews } from '../../services/interviewService';
import { fetchRecruiterDashboard } from '../../services/recruiterService';
import { fetchRecruitmentReport, RecruitmentReport } from '../../services/reportService';
import { ApplicationItem, InterviewItem } from '../../types/portal';
import { formatShortDate } from '../../utils/formatters';

const CHART_COLORS = ['#3659E3', '#7C3AED', '#0D9488', '#16A34A', '#F59E0B', '#DC2626'];

export function RecruiterDashboardPage() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [report, setReport] = useState<RecruitmentReport | null>(null);
  const [recentApps, setRecentApps] = useState<ApplicationItem[]>([]);
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, r, apps, ivs] = await Promise.all([
        fetchRecruiterDashboard(),
        fetchRecruitmentReport(),
        fetchRecruiterApplications(),
        fetchRecruiterInterviews(),
      ]);
      setStats(s);
      setReport(r);
      setRecentApps(apps.slice(0, 6));
      setInterviews(ivs.filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED').slice(0, 5));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (loading) return <LoadingSpinner label="Loading ATS dashboard..." />;
  if (error || !stats) return <ErrorState message={error || 'Unable to load dashboard.'} onRetry={() => void load()} />;

  const statusData = report
    ? Object.entries(report.statusDistribution)
        .filter(([, count]) => count > 0)
        .map(([name, value]) => ({ name: name.replace('_', ' '), value }))
    : [];

  const totalApps = stats.totalApplications ?? 0;
  const shortlistRate = totalApps > 0 ? Math.round(((stats.shortlisted ?? 0) * 100) / totalApps) : 0;
  const interviewRate = totalApps > 0 ? Math.round(((stats.upcomingInterviews ?? 0) * 100) / totalApps) : 0;
  const funnelSteps = [
    { label: 'Total Apps', count: totalApps, color: 'bg-blue-500', width: '100%' },
    { label: 'Under Review', count: stats.underReview ?? 0, color: 'bg-amber-500', width: totalApps > 0 ? `${Math.max(10, Math.round(((stats.underReview ?? 0) * 100) / totalApps))}%` : '8%' },
    { label: 'Shortlisted', count: stats.shortlisted ?? 0, color: 'bg-purple-500', width: totalApps > 0 ? `${Math.max(10, Math.round(((stats.shortlisted ?? 0) * 100) / totalApps))}%` : '8%' },
    { label: 'Interviews', count: stats.upcomingInterviews ?? 0, color: 'bg-teal-500', width: totalApps > 0 ? `${Math.max(10, Math.round(((stats.upcomingInterviews ?? 0) * 100) / totalApps))}%` : '8%' },
    { label: 'Selected', count: stats.selected ?? 0, color: 'bg-emerald-500', width: totalApps > 0 ? `${Math.max(10, Math.round(((stats.selected ?? 0) * 100) / totalApps))}%` : '8%' },
  ];

  return (
    <div className="space-y-6">
      {/* Bold Premium Hero Header */}
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-purple-500/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Live MongoDB ATS Workspace
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Recruitment Dashboard</h1>
            <p className="mt-1 text-sm text-slate-200">
              Monitor active jobs, applicant pipeline velocity, interviews, and AI screening insights in real time.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
            <Link to="/recruiter/pipeline">
              <Button variant="secondary" size="sm"><Kanban className="h-3.5 w-3.5" /> Pipeline</Button>
            </Link>
            <Link to="/recruiter/jobs">
              <Button size="sm" className="bg-white/20 text-white hover:bg-white/30">
                <Plus className="h-3.5 w-3.5" /> Create Job
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Vibrant Top-Accented KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {[
          { label: 'Active Jobs', value: stats.activeJobs ?? 0, to: '/recruiter/jobs', icon: Briefcase, bar: 'bg-emerald-500', tile: 'bg-emerald-50 text-emerald-600' },
          { label: 'Applications', value: stats.totalApplications ?? 0, to: '/recruiter/candidates', icon: Users, bar: 'bg-blue-500', tile: 'bg-blue-50 text-enterprise-blue' },
          { label: 'Under Review', value: stats.underReview ?? 0, to: '/recruiter/pipeline', icon: FileText, bar: 'bg-amber-500', tile: 'bg-amber-50 text-amber-600' },
          { label: 'Shortlisted', value: stats.shortlisted ?? 0, to: '/recruiter/shortlist', icon: Star, bar: 'bg-purple-500', tile: 'bg-purple-50 text-ai-purple' },
          { label: 'Interviews', value: stats.upcomingInterviews ?? 0, to: '/recruiter/interviews', icon: Calendar, bar: 'bg-teal-500', tile: 'bg-teal-50 text-teal-600' },
          { label: 'Selected', value: stats.selected ?? 0, to: '/recruiter/pipeline', icon: CheckCircle2, bar: 'bg-emerald-600', tile: 'bg-emerald-50 text-emerald-700' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              to={k.to}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`absolute inset-x-0 top-0 h-1 ${k.bar}`} />
              <div className="flex items-center justify-between">
                <span className="truncate text-[10.5px] font-bold uppercase tracking-wider text-muted">{k.label}</span>
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${k.tile}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2.5 text-2xl font-extrabold tabular-nums text-ink group-hover:text-enterprise-blue">{k.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Horizontal Hiring Funnel & Quick Actions */}
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-ink">Live Recruitment Funnel</h2>
              <p className="text-xs text-muted">Shortlist Rate: <strong className="text-ai-purple">{shortlistRate}%</strong> · Active Interview Rate: <strong className="text-teal-600">{interviewRate}%</strong></p>
            </div>
            <Link to="/recruiter/pipeline" className="text-xs font-semibold text-enterprise-blue hover:underline">Open Pipeline →</Link>
          </div>
          <div className="space-y-2.5">
            {funnelSteps.map((step) => (
              <div key={step.label} className="grid grid-cols-[110px_1fr_42px] items-center gap-3 text-xs">
                <span className="font-semibold text-slate-600">{step.label}</span>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full transition-all ${step.color}`} style={{ width: step.width }} />
                </div>
                <span className="text-right font-extrabold tabular-nums text-ink">{step.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-extrabold text-ink">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { to: '/recruiter/jobs', label: 'Post Job', icon: Plus, cls: 'bg-blue-50 text-enterprise-blue hover:bg-blue-100' },
              { to: '/recruiter/screening', label: 'AI Screen', icon: FileSearch, cls: 'bg-purple-50 text-ai-purple hover:bg-purple-100' },
              { to: '/recruiter/comparison', label: 'Compare', icon: Users, cls: 'bg-teal-50 text-teal-700 hover:bg-teal-100' },
              { to: '/recruiter/reports', label: 'Reports', icon: FileText, cls: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <Link key={q.to} to={q.to} className={`flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 text-xs font-bold transition ${q.cls}`}>
                  <Icon className="h-5 w-5" />
                  <span>{q.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">Job-wise Applications</h2>
            <Link to="/recruiter/reports" className="text-xs font-semibold text-enterprise-blue hover:underline">Full Report →</Link>
          </div>
          <div className="h-64">
            {(report?.jobWiseApplications || []).length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted">No job data available yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report?.jobWiseApplications || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="title" tick={{ fontSize: 10, fill: '#667085' }} interval={0} angle={-15} textAnchor="end" height={55} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} />
                  <Tooltip />
                  <Bar dataKey="applications" fill="#3659E3" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-extrabold text-ink">Application Status Distribution</h2>
          <div className="h-64">
            {statusData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted">No applications submitted yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={86} paddingAngle={3} label>
                    {statusData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Operational Row: Rich Candidate Cards + Interviews + AI Card */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">Recent Candidate Applications</h2>
            <Link to="/recruiter/candidates" className="text-xs font-semibold text-enterprise-blue hover:underline">Manage All →</Link>
          </div>
          {recentApps.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">No applications received yet.</p>
          ) : (
            <div className="space-y-3">
              {recentApps.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/30">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3659E3] to-[#7C3AED] text-xs font-bold text-white shadow-sm">
                      {(a.candidateName || 'C').slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-ink">{a.candidateName || 'Candidate'}</p>
                      <p className="text-xs text-muted">{a.jobTitle} · Applied {formatShortDate(a.appliedAt)}</p>
                    </div>
                  </div>
                  <Badge variant={a.status === 'SHORTLISTED' || a.status === 'SELECTED' ? 'success' : 'indigo'}>
                    {a.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink">Upcoming Interviews</h2>
              <Link to="/recruiter/interviews" className="text-xs font-semibold text-enterprise-blue hover:underline">Manage →</Link>
            </div>
            {interviews.length === 0 ? (
              <p className="py-4 text-xs text-muted">No upcoming interviews scheduled.</p>
            ) : (
              <div className="space-y-2.5">
                {interviews.map((i) => (
                  <div key={i.id} className="rounded-xl border border-purple-100 bg-purple-50/40 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-ink">{i.candidateName || 'Candidate'}</p>
                      <Badge variant="purple">{i.mode}</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted">{i.jobTitle}</p>
                    <p className="mt-1 text-[11px] text-slate-600">{new Date(i.scheduledAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/recruiter/screening"
            className="block rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ai-purple text-white shadow-sm">
                <FileSearch className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-ink">AI Resume Screening</p>
                <p className="mt-1 text-xs text-slate-600">Run live FastAPI matching to review skills and evidence before shortlisting.</p>
                <span className="mt-2 inline-block text-xs font-bold text-ai-purple">Open AI Screening →</span>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
