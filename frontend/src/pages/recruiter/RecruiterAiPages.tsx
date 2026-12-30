import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  FileText,
  GitCompare,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { getApiErrorMessage } from '../../services/api';
import { JobMatchResult, matchResumeToJob } from '../../services/aiService';
import { fetchRecruiterApplications, updateApplicationStatus } from '../../services/applicationService';
import { fetchComparison } from '../../services/recruiterService';
import { ApplicationItem, ApplicationStatus, CandidateProfile } from '../../types/portal';

const ALL_STATUSES: ApplicationStatus[] = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'INTERVIEW_COMPLETED',
  'SELECTED',
  'REJECTED',
];

export function RecruiterScreeningPage() {
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [selectedAppId, setSelectedAppId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [result, setResult] = useState<JobMatchResult | null>(null);

  const loadApps = () => {
    fetchRecruiterApplications()
      .then((list) => {
        setApps(list);
        setSelectedAppId((prev) => prev || (list[0]?.id ?? ''));
      })
      .catch(() => {});
  };

  useEffect(() => { loadApps(); }, []);

  const selectedApp = apps.find((a) => a.id === selectedAppId) || null;

  const handleScreen = async () => {
    if (!selectedApp) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const comp = await fetchComparison([selectedApp.id]);
      const skills = comp[0]?.selfReportedProfile?.skills || [];
      const summary = `${comp[0]?.selfReportedProfile?.headline || ''} ${comp[0]?.selfReportedProfile?.summary || ''} ${skills.join(' ')}`;
      const match = await matchResumeToJob(selectedApp.jobId, summary, skills);
      setResult(match);
    } catch (err) {
      setError(getApiErrorMessage(err, 'AI screening failed. Ensure FastAPI is running on port 8000.'));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (next: ApplicationStatus) => {
    if (!selectedApp) return;
    await updateApplicationStatus(selectedApp.id, next, `Updated after AI screening review (${next})`);
    setToast(`Updated ${selectedApp.candidateName || 'Candidate'} status to ${next.replace(/_/g, ' ')}.`);
    window.setTimeout(() => setToast(null), 3000);
    loadApps();
  };

  const info = result?.data;
  const score = Math.round(info?.relevance_estimate ?? 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#101828] via-[#1e2d5a] to-[#4c2889] p-6 text-white shadow-sm">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
            <Sparkles className="h-3.5 w-3.5" /> Live Python FastAPI AI Assistance
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight">AI Resume Screening</h1>
          <p className="text-sm text-slate-200">
            Compare any applicant&apos;s resume and skills against the job requirements in seconds. See matched skills, missing skill gaps, and a relevance score — <strong>you always make the final hiring decision.</strong>
          </p>
        </div>
        <div className="hidden rounded-2xl bg-white/10 p-4 sm:flex sm:items-center sm:gap-3">
          <ShieldCheck className="h-8 w-8 text-emerald-300" />
          <div className="text-xs">
            <p className="font-bold">Human-in-the-Loop</p>
            <p className="text-slate-300">No auto-rejections</p>
          </div>
        </div>
      </div>

      {/* 3-Step Visual Guide */}
      <div className="grid gap-3 md:grid-cols-3">
        {[
          { step: '1', title: 'Select an Applicant', desc: 'Choose any candidate who applied to a job below.', icon: UserCheck, color: 'text-enterprise-blue bg-blue-50' },
          { step: '2', title: 'Run AI Skill Match', desc: 'FastAPI compares candidate skills against job requirements.', icon: Sparkles, color: 'text-ai-purple bg-purple-50' },
          { step: '3', title: 'Review & Update Status', desc: 'Inspect gaps & evidence, then shortlist or update status.', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="flex items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-sm">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-ink">Step {item.step}: {item.title}</p>
                <p className="mt-0.5 text-xs text-muted">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {toast && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{toast}</div>}

      {/* Selector + Preview Card */}
      <Card className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">Choose Applicant &amp; Job to Screen</label>
            <select
              value={selectedAppId}
              onChange={(e) => { setSelectedAppId(e.target.value); setResult(null); setError(null); }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:border-enterprise-blue focus:outline-none"
            >
              {apps.length === 0 && <option value="">No applications available</option>}
              {apps.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.candidateName || 'Candidate'} — {a.jobTitle} ({a.status.replace(/_/g, ' ')})
                </option>
              ))}
            </select>
          </div>
          <Button onClick={() => void handleScreen()} disabled={loading || !selectedAppId}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSearch className="h-4 w-4" />}
            {loading ? 'Analyzing Resume...' : 'Run AI Screening'}
          </Button>
        </div>

        {selectedApp && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-slate-50 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <UserCheck className="h-4 w-4 text-enterprise-blue" /> {selectedApp.candidateName || 'Candidate'}
              </span>
              <span className="text-muted">Job: <strong className="text-ink">{selectedApp.jobTitle}</strong></span>
              <span className="flex items-center gap-1 text-muted">
                <FileText className="h-3.5 w-3.5" /> {selectedApp.submittedResumeFileName || 'Resume attached'}
              </span>
            </div>
            <Badge variant="indigo">{selectedApp.status.replace(/_/g, ' ')}</Badge>
          </div>
        )}
      </Card>

      {error && <ErrorState message={error} onRetry={() => void handleScreen()} />}

      {/* Friendly Preview Empty State */}
      {!info && !loading && !error && (
        <div className="grid gap-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 md:grid-cols-3">
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-ink">Match Score (%)</p>
            <p className="text-xs text-muted">See how closely the applicant&apos;s skills and summary align with the selected job description using cosine similarity.</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-emerald-700">Matched Skills</p>
            <p className="text-xs text-muted">Required job skills that were clearly found in the candidate&apos;s profile or resume.</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-amber-700">Missing / Unverified Gaps</p>
            <p className="text-xs text-muted">Skills you may want to ask about during the interview before making a hiring decision.</p>
          </div>
        </div>
      )}

      {/* Rich Split-Screen Results */}
      {info && selectedApp && (
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Score & Decision Card */}
          <Card className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Job Relevance Estimate</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-enterprise-blue">{score}%</span>
                <span className="text-xs font-medium text-muted">
                  {score >= 70 ? 'Strong match' : score >= 40 ? 'Moderate match' : 'Partial match'}
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    score >= 70 ? 'bg-emerald-500' : score >= 40 ? 'bg-enterprise-blue' : 'bg-amber-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted">Engine: {info.similarity_backend}</p>
            </div>

            <div className="space-y-2 border-t border-line pt-4">
              <label className="block text-xs font-semibold text-ink">Take Action — Update Status</label>
              <select
                value={selectedApp.status}
                onChange={(e) => void handleStatusUpdate(e.target.value as ApplicationStatus)}
                className="w-full rounded-lg border border-enterprise-blue/40 bg-blue-50/40 px-3 py-2 text-xs font-semibold text-enterprise-blue"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          </Card>

          {/* Skills & Explanation */}
          <Card className="space-y-4 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> Matched Skills ({info.skill_gap.matched_required_skills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {info.skill_gap.matched_required_skills.length > 0 ? (
                    info.skill_gap.matched_required_skills.map((s) => <Badge key={s} variant="success">{s}</Badge>)
                  ) : (
                    <span className="text-xs text-muted">No exact required skill matches found.</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-800">
                  <AlertCircle className="h-4 w-4" /> Missing / Unverified ({info.skill_gap.missing_or_unverified_required_skills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {info.skill_gap.missing_or_unverified_required_skills.length > 0 ? (
                    info.skill_gap.missing_or_unverified_required_skills.map((s) => <Badge key={s} variant="warning">{s}</Badge>)
                  ) : (
                    <span className="text-xs text-emerald-700">All required skills matched!</span>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-slate-50 p-4">
              <p className="mb-1 text-xs font-bold text-ink">AI Explanation &amp; Limitations</p>
              <p className="text-xs leading-relaxed text-slate-600">{info.explanation}</p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export function RecruiterComparisonPage() {
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compared, setCompared] = useState<Array<{
    applicationId: string;
    status: string;
    resumeFileName: string;
    selfReportedProfile: CandidateProfile | null;
    aiStatus: string;
  }>>([]);

  useEffect(() => {
    fetchRecruiterApplications().then(setApps).catch(() => {});
  }, []);

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const runCompare = async () => {
    if (selectedIds.length < 2) return;
    const data = await fetchComparison(selectedIds);
    setCompared(data);
  };

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              <GitCompare className="h-3.5 w-3.5" /> Side-by-Side Comparison
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Candidate Comparison</h1>
            <p className="mt-1 text-sm text-slate-200">Select 2 or 3 applicants to compare job-relevant skills and profiles side by side.</p>
          </div>
        </div>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {apps.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => toggle(a.id)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                selectedIds.includes(a.id)
                  ? 'border-enterprise-blue bg-blue-50 text-enterprise-blue'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {a.candidateName || 'Candidate'} — {a.jobTitle}
            </button>
          ))}
        </div>
        <Button size="sm" disabled={selectedIds.length < 2} onClick={() => void runCompare()}>
          Compare Selected ({selectedIds.length}/3)
        </Button>
      </Card>

      {compared.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {compared.map((c) => (
            <Card key={c.applicationId} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-ink">{c.selfReportedProfile?.headline || 'Applicant Profile'}</h3>
                <Badge variant="indigo">{c.status.replace('_', ' ')}</Badge>
              </div>
              <p className="text-xs text-slate-500">Self-reported skills:</p>
              <div className="flex flex-wrap gap-1.5">
                {(c.selfReportedProfile?.skills || []).map((s) => (
                  <Badge key={s} variant="neutral">{s}</Badge>
                ))}
              </div>
              <p className="text-xs text-slate-500">Resume: {c.resumeFileName}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
