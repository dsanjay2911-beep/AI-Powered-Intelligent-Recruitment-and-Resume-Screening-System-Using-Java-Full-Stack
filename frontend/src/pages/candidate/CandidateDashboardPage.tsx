import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  FileSearch,
  FileText,
  Search,
  Sparkles,
  Star,
  Target,
  Upload,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchMyApplications } from '../../services/applicationService';
import { fetchCandidateDashboard } from '../../services/candidateService';
import { fetchMyInterviews } from '../../services/interviewService';
import { fetchNotifications } from '../../services/notificationService';
import { fetchSavedJobs } from '../../services/savedJobService';
import { ApplicationItem, InterviewItem, NotificationItem } from '../../types/portal';
import { formatShortDate } from '../../utils/formatters';

export function CandidateDashboardPage() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [allApps, setAllApps] = useState<ApplicationItem[]>([]);
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetchCandidateDashboard(),
      fetchMyApplications(),
      fetchMyInterviews(),
      fetchNotifications().catch(() => []),
      fetchSavedJobs().catch(() => []),
    ])
      .then(([s, a, i, n, saved]) => {
        setStats(s);
        setAllApps(a);
        setApps(a.slice(0, 5));
        setInterviews(i.filter((item) => item.status === 'SCHEDULED' || item.status === 'RESCHEDULED').slice(0, 4));
        setNotifications(n.slice(0, 4));
        setSavedCount(saved.length);
      })
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your career workspace..." />;
  if (error || !stats) return <ErrorState message={error || 'Unable to load dashboard.'} />;

  const completion = Number(stats.profileCompletion ?? 0);
  const resumeCount = Number(stats.resumeCount ?? 0);
  const stageChartData = [
    { stage: 'Applied', count: allApps.filter((a) => a.status === 'APPLIED').length, color: '#3659E3' },
    { stage: 'Review', count: allApps.filter((a) => a.status === 'UNDER_REVIEW').length, color: '#F59E0B' },
    { stage: 'Shortlist', count: allApps.filter((a) => a.status === 'SHORTLISTED').length, color: '#7C3AED' },
    { stage: 'Interview', count: allApps.filter((a) => a.status === 'INTERVIEW_SCHEDULED' || a.status === 'INTERVIEW_COMPLETED').length, color: '#0D9488' },
    { stage: 'Selected', count: allApps.filter((a) => a.status === 'SELECTED').length, color: '#16A34A' },
  ];
  const checklist = [
    { label: 'Account active & ready', done: true },
    { label: `Profile ${completion}% completed`, done: completion >= 60 },
    { label: `${resumeCount} resume(s) uploaded`, done: resumeCount > 0 },
    { label: `${allApps.length} job application(s) submitted`, done: allApps.length > 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Bold Premium Hero Banner */}
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-purple-500/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-blue-400/15 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Career Command Center
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {String(stats.fullName || 'Candidate')}
            </h1>
            <p className="mt-1.5 text-sm text-slate-200">
              Profile completion is at <strong className="text-white">{completion}%</strong> with{' '}
              <strong className="text-white">{String(stats.resumeCount ?? 0)}</strong> resume(s) ready for live AI matching.
            </p>
            <div className="mt-4 h-2.5 w-72 max-w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/candidate/jobs">
              <Button variant="secondary" size="md">
                <Search className="h-4 w-4" /> Find Jobs
              </Button>
            </Link>
            <Link to="/candidate/resumes">
              <Button size="md" className="bg-white/20 text-white hover:bg-white/30">
                <Upload className="h-4 w-4" /> Upload Resume
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Vibrant Top-Accented KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Applications', value: String(stats.totalApplications ?? 0), to: '/candidate/applications', icon: Briefcase, bar: 'bg-blue-500', tile: 'bg-blue-50 text-enterprise-blue' },
          { label: 'Under Review', value: String(stats.underReviewCount ?? 0), to: '/candidate/applications', icon: FileText, bar: 'bg-amber-500', tile: 'bg-amber-50 text-amber-600' },
          { label: 'Shortlisted', value: String(stats.shortlistedCount ?? 0), to: '/candidate/applications', icon: Star, bar: 'bg-emerald-500', tile: 'bg-emerald-50 text-emerald-600' },
          { label: 'Interviews', value: String(stats.upcomingInterviews ?? 0), to: '/candidate/interviews', icon: Calendar, bar: 'bg-purple-500', tile: 'bg-purple-50 text-ai-purple' },
          { label: 'Saved Jobs', value: String(savedCount), to: '/candidate/saved-jobs', icon: Bookmark, bar: 'bg-teal-500', tile: 'bg-teal-50 text-teal-600' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              to={k.to}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`absolute inset-x-0 top-0 h-1 ${k.bar}`} />
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{k.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${k.tile}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums text-ink group-hover:text-enterprise-blue">{k.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Color-Coded AI Tool Launchpad */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            to: '/candidate/resume-analyzer',
            title: 'AI Resume Analyzer',
            desc: 'Extract technical skills, detect category, and view completeness.',
            icon: FileSearch,
            gradient: 'from-purple-50 to-indigo-50 border-purple-200/80',
            iconBg: 'bg-ai-purple text-white',
          },
          {
            to: '/candidate/skill-gap',
            title: 'Skill Gap & Roadmap',
            desc: 'Compare against target jobs and uncover learning priorities.',
            icon: Target,
            gradient: 'from-teal-50 to-cyan-50 border-teal-200/80',
            iconBg: 'bg-teal-600 text-white',
          },
          {
            to: '/candidate/jobs',
            title: 'Find & Match Jobs',
            desc: 'Browse all published openings or rank jobs to your resume.',
            icon: Sparkles,
            gradient: 'from-blue-50 to-sky-50 border-blue-200/80',
            iconBg: 'bg-enterprise-blue text-white',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`group rounded-2xl border bg-gradient-to-br p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${item.gradient}`}
            >
              <div className="flex items-start justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ${item.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-ink" />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-ink">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </Link>
          );
        })}
      </div>

      {/* Live Application Pipeline Chart + Profile Strength Checklist */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-ink">My Application Stage Overview</h2>
              <p className="text-xs text-muted">Live breakdown of all your submitted applications from MongoDB.</p>
            </div>
            <Link to="/candidate/applications" className="text-xs font-semibold text-enterprise-blue hover:underline">Track All →</Link>
          </div>
          <div className="h-52">
            {allApps.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-muted">
                <p>No applications submitted yet.</p>
                <Link to="/candidate/jobs" className="font-semibold text-enterprise-blue hover:underline">Find Jobs to Apply →</Link>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#667085' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#667085' }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {stageChartData.map((entry) => (
                      <Cell key={entry.stage} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">Career Readiness Checklist</h2>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
              {checklist.filter((c) => c.done).length}/{checklist.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {checklist.map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                  item.done ? 'border-emerald-200 bg-emerald-50/60 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <CheckCircle2 className={`h-4 w-4 shrink-0 ${item.done ? 'text-emerald-600' : 'text-slate-300'}`} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <Link to="/candidate/profile" className="mt-3 block text-center text-xs font-bold text-enterprise-blue hover:underline">
            Boost Profile Completion →
          </Link>
        </div>
      </div>

      {/* Rich Row Cards — Bottom 3 Columns */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">Recent Applications</h2>
            <Link to="/candidate/applications" className="text-xs font-semibold text-enterprise-blue hover:underline">View All →</Link>
          </div>
          {apps.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">No applications yet.</p>
          ) : (
            <div className="space-y-3">
              {apps.map((app) => (
                <div key={app.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-blue-200 hover:bg-blue-50/30">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 text-xs font-extrabold text-enterprise-blue">
                      {(app.companyName || 'TQ').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">{app.jobTitle}</p>
                      <p className="truncate text-[11px] text-muted">{app.companyName} · {formatShortDate(app.appliedAt)}</p>
                    </div>
                  </div>
                  <Badge variant={app.status === 'SHORTLISTED' || app.status === 'SELECTED' ? 'success' : 'indigo'}>
                    {app.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">Upcoming Interviews</h2>
            <Link to="/candidate/interviews" className="text-xs font-semibold text-enterprise-blue hover:underline">View All →</Link>
          </div>
          {interviews.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">No upcoming interviews scheduled.</p>
          ) : (
            <div className="space-y-3">
              {interviews.map((i) => (
                <div key={i.id} className="rounded-xl border border-purple-100 bg-purple-50/40 p-3.5 transition hover:shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-ink">{i.title}</p>
                    <Badge variant="purple">{i.mode}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-muted">{i.companyName} · {new Date(i.scheduledAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">Recent Notifications</h2>
            <Link to="/candidate/notifications" className="text-xs font-semibold text-enterprise-blue hover:underline">View All →</Link>
          </div>
          {notifications.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">You are all caught up.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className="rounded-xl border border-slate-100 border-l-4 border-l-enterprise-blue bg-slate-50/70 p-3">
                  <p className="text-xs font-bold text-ink">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-muted">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
