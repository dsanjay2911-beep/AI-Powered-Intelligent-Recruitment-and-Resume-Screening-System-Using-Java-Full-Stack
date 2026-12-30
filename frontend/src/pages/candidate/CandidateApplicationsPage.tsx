import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, CheckCircle2, Clock, FileText, Search, Star, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import {
  fetchApplicationHistory,
  fetchMyApplications,
  withdrawApplication,
} from '../../services/applicationService';
import { ApplicationHistoryItem, ApplicationItem } from '../../types/portal';
import { formatShortDate } from '../../utils/formatters';

const STAGE_PROGRESS: Record<string, number> = {
  APPLIED: 20,
  UNDER_REVIEW: 40,
  SHORTLISTED: 60,
  INTERVIEW_SCHEDULED: 75,
  INTERVIEW_COMPLETED: 88,
  SELECTED: 100,
  REJECTED: 100,
  WITHDRAWN: 100,
};

export function CandidateApplicationsPage() {
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState<ApplicationItem | null>(null);
  const [history, setHistory] = useState<ApplicationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchMyApplications().then(setApps).catch((err) => setError(getApiErrorMessage(err))).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openDetails = async (app: ApplicationItem) => {
    setSelected(app);
    fetchApplicationHistory(app.id).then(setHistory).catch(() => setHistory([]));
  };

  const handleWithdraw = async (app: ApplicationItem) => {
    if (!window.confirm(`Withdraw your application for "${app.jobTitle}"?`)) return;
    try {
      await withdrawApplication(app.id, 'Withdrawn by candidate');
      setSelected(null);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const filtered = filter === 'ALL' ? apps : apps.filter((a) => a.status === filter);
  const reviewCount = apps.filter((a) => a.status === 'UNDER_REVIEW').length;
  const shortlistCount = apps.filter((a) => a.status === 'SHORTLISTED' || a.status === 'INTERVIEW_SCHEDULED').length;
  const selectedCount = apps.filter((a) => a.status === 'SELECTED').length;

  return (
    <div className="space-y-6">
      {/* Premium Hero Banner */}
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-purple-500/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              <Briefcase className="h-3.5 w-3.5" /> Application Tracker
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">My Applications</h1>
            <p className="mt-1 text-sm text-slate-200">
              Track every submitted application, recruitment stage progress, and complete status history.
            </p>
          </div>
          <Link to="/candidate/jobs">
            <Button variant="secondary" size="md">
              <Search className="h-4 w-4" /> Find More Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Applied', value: apps.length, icon: Briefcase, bar: 'bg-blue-500', tile: 'bg-blue-50 text-enterprise-blue' },
          { label: 'Under Review', value: reviewCount, icon: FileText, bar: 'bg-amber-500', tile: 'bg-amber-50 text-amber-600' },
          { label: 'Shortlisted / Interview', value: shortlistCount, icon: Star, bar: 'bg-purple-500', tile: 'bg-purple-50 text-ai-purple' },
          { label: 'Selected', value: selectedCount, icon: CheckCircle2, bar: 'bg-emerald-500', tile: 'bg-emerald-50 text-emerald-600' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="relative overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-4 shadow-sm">
              <div className={`absolute inset-x-0 top-0 h-1 ${k.bar}`} />
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{k.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${k.tile}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-ink">{k.value}</p>
            </div>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{filtered.length} application(s)</p>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium shadow-sm">
          <option value="ALL">All Statuses</option>
          <option value="APPLIED">Applied</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
          <option value="INTERVIEW_COMPLETED">Interview Completed</option>
          <option value="SELECTED">Selected</option>
          <option value="REJECTED">Rejected</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading applications..." />
      ) : filtered.length === 0 ? (
        <EmptyState title="No applications found" description="Applications matching this filter will appear here." />
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const pct = STAGE_PROGRESS[app.status] ?? 20;
            const initials = (app.companyName || 'TQ').slice(0, 2).toUpperCase();
            return (
              <div
                key={app.id}
                className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm transition hover:border-enterprise-blue/40 hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 text-sm font-extrabold text-enterprise-blue ring-1 ring-blue-100">
                      {initials}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-ink">{app.jobTitle}</h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span>{app.companyName}</span>
                        <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> Applied {formatShortDate(app.appliedAt)}</span>
                        <span className="inline-flex items-center gap-1"><FileText className="h-3 w-3" /> {app.submittedResumeFileName}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={app.status === 'SELECTED' || app.status === 'SHORTLISTED' ? 'success' : app.status === 'REJECTED' ? 'danger' : 'indigo'}>
                      {app.status.replace(/_/g, ' ')}
                    </Badge>
                    <Button variant="secondary" size="sm" onClick={() => void openDetails(app)}>
                      <Clock className="h-3.5 w-3.5" /> Timeline
                    </Button>
                    {['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED'].includes(app.status) && (
                      <button
                        type="button"
                        onClick={() => void handleWithdraw(app)}
                        className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>

                {/* Stage Progress Bar */}
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-[11px] font-medium text-muted">
                    <span>Hiring Journey Progress</span>
                    <span>{app.status.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        app.status === 'REJECTED' || app.status === 'WITHDRAWN'
                          ? 'bg-red-400'
                          : app.status === 'SELECTED'
                          ? 'bg-emerald-500'
                          : 'bg-gradient-to-r from-[#3659E3] to-[#7C3AED]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <Card className="max-h-[85vh] overflow-y-auto space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold text-ink">{selected.jobTitle}</h2>
                  <p className="text-xs text-muted">{selected.companyName}</p>
                </div>
                <button type="button" onClick={() => setSelected(null)}><X className="h-5 w-5 text-slate-400" /></button>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-ink">Recruitment Journey Timeline</h3>
                {history.length === 0 ? (
                  <p className="text-xs text-muted">No status updates logged yet.</p>
                ) : (
                  history.map((h) => (
                    <div key={h.id} className="flex items-start gap-2.5 border-l-2 border-enterprise-blue pl-3">
                      <Clock className="mt-0.5 h-4 w-4 text-enterprise-blue" />
                      <div>
                        <p className="text-sm font-semibold text-ink">{h.newStatus.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-muted">{h.reason || 'Status updated'} · {new Date(h.changedAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

