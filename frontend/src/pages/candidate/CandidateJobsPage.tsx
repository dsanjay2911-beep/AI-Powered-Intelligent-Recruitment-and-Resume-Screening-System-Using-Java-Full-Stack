import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { analyzeResume, getJobRecommendations, JobRecommendationItem } from '../../services/aiService';
import { getApiErrorMessage } from '../../services/api';
import { submitApplication } from '../../services/applicationService';
import { searchPublicJobs } from '../../services/publicService';
import { fetchMyResumes } from '../../services/resumeService';
import { saveJob } from '../../services/savedJobService';
import { JobCardItem } from '../../types/job';
import { ResumeItem } from '../../types/portal';
import { formatEmploymentType } from '../../utils/formatters';

const EMP_TYPES = [
  { key: '', label: 'All Types' },
  { key: 'FULL_TIME', label: 'Full-Time' },
  { key: 'INTERNSHIP', label: 'Internship' },
  { key: 'PART_TIME', label: 'Part-Time' },
  { key: 'CONTRACT', label: 'Contract' },
  { key: 'REMOTE', label: 'Remote' },
];

export function CandidateJobsPage() {
  const [tab, setTab] = useState<'all' | 'matched'>('all');
  const [jobs, setJobs] = useState<JobCardItem[]>([]);
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [matchedJobs, setMatchedJobs] = useState<JobRecommendationItem[]>([]);
  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [empType, setEmpType] = useState('');
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [applyJob, setApplyJob] = useState<{ id: string; title: string; companyName: string } | null>(null);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadJobs = useCallback(async (q?: string, loc?: string, type?: string) => {
    setLoading(true);
    try {
      const res = await searchPublicJobs({
        q: q || undefined,
        location: loc || undefined,
        employmentType: type || undefined,
        size: 30,
      });
      setJobs(res.items);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
    fetchMyResumes().then((list) => {
      setResumes(list);
      const def = list.find((r) => r.default) || list[0];
      if (def) setSelectedResume(def.id);
    }).catch(() => {});
  }, [loadJobs]);

  const handleMatchResume = async () => {
    if (!selectedResume) {
      setError('Upload a resume first to see matched jobs.');
      return;
    }
    setMatching(true);
    setError(null);
    setNotice(null);
    setTab('matched');
    try {
      await analyzeResume(selectedResume);
      const recs = await getJobRecommendations();
      setMatchedJobs(recs?.data || []);
      setNotice('Resume analyzed! Jobs ranked live by skill and semantic similarity.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to match jobs. Ensure FastAPI is running on port 8000.'));
    } finally {
      setMatching(false);
    }
  };

  const handleSave = async (jobId: string) => {
    setError(null);
    setNotice(null);
    try {
      await saveJob(jobId);
      setNotice('Job saved to your Saved Jobs list.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleApplySubmit = async () => {
    if (!applyJob || !selectedResume) {
      setError('Please select a resume before applying.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await submitApplication({ jobId: applyJob.id, resumeId: selectedResume, coverLetter });
      setNotice(`Application submitted successfully for ${applyJob.title}!`);
      setApplyJob(null);
      setCoverLetter('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Premium Hero Search Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#101828] via-[#1e2d5a] to-[#4c2889] p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              <Briefcase className="h-3.5 w-3.5" /> {jobs.length} Active Published Openings
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Find Your Next Opportunity</h1>
            <p className="text-sm text-slate-200">
              Browse all published jobs or let TalentIQ AI analyze your uploaded resume to rank your best matches live.
            </p>
          </div>
          <Link
            to="/candidate/resumes"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
          >
            Upload / Manage Resumes
          </Link>
        </div>

        {/* Integrated Search Bar */}
        <form
          onSubmit={(e) => { e.preventDefault(); setTab('all'); void loadJobs(query, locationFilter, empType); }}
          className="mt-5 grid gap-2.5 rounded-xl bg-white p-2 shadow-lg md:grid-cols-[1fr_220px_auto]"
        >
          <div className="flex items-center gap-2 rounded-lg px-3 py-1.5">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, skill (e.g. Java, React), or company..."
              className="w-full text-sm text-ink focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-1.5 md:border-l md:border-t-0">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Location (e.g. Chennai)"
              className="w-full text-sm text-ink focus:outline-none"
            />
          </div>
          <Button type="submit" className="w-full md:w-auto">Search Jobs</Button>
        </form>
      </div>

      {/* Mode Switch Tabs + Resume Match Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 rounded-xl bg-white p-1 shadow-sm border border-line">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === 'all' ? 'bg-enterprise-blue text-white shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            All Published Jobs ({jobs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('matched')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === 'matched' ? 'bg-ai-purple text-white shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" /> Matched to My Resume ({matchedJobs.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedResume}
            onChange={(e) => setSelectedResume(e.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-ink"
          >
            {resumes.length === 0 && <option value="">No resume uploaded</option>}
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>{r.title || r.originalFileName}</option>
            ))}
          </select>
          <Button size="sm" onClick={() => void handleMatchResume()} disabled={matching || !selectedResume}>
            {matching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {matching ? 'Matching...' : 'Match with Resume'}
          </Button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Employment Type Filter Pills (All Jobs tab) */}
      {tab === 'all' && (
        <div className="flex flex-wrap gap-2">
          {EMP_TYPES.map((t) => (
            <button
              key={t.key || 'ALL'}
              type="button"
              onClick={() => { setEmpType(t.key); void loadJobs(query, locationFilter, t.key); }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                empType === t.key
                  ? 'bg-enterprise-blue text-white shadow-sm'
                  : 'border border-line bg-white text-muted hover:bg-slate-50 hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* ALL JOBS TAB */}
      {tab === 'all' && (
        loading ? (
          <LoadingSpinner label="Loading published jobs..." />
        ) : jobs.length === 0 ? (
          <EmptyState title="No published jobs found" description="Try clearing filters or using a broader search keyword." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => {
              const initials = (job.companyName || 'TQ').slice(0, 2).toUpperCase();
              return (
                <Card key={job.id} className="group flex flex-col justify-between gap-4 border-line transition hover:-translate-y-0.5 hover:border-enterprise-blue/40 hover:shadow-md">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 text-sm font-extrabold text-enterprise-blue ring-1 ring-blue-100">
                          {initials}
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-ink group-hover:text-enterprise-blue">{job.title}</h3>
                          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                            <span className="inline-flex items-center gap-1"><Building2 className="h-3 w-3" /> {job.companyName}</span>
                            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location}</span>
                          </p>
                        </div>
                      </div>
                      <Badge variant="indigo">{formatEmploymentType(job.employmentType)}</Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {job.requiredSkills.slice(0, 5).map((s) => (
                        <span key={s} className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setApplyJob({ id: job.id, title: job.title, companyName: job.companyName })}>
                        <Send className="h-3.5 w-3.5" /> Apply Now
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => void handleSave(job.id)}>
                        <Bookmark className="h-3.5 w-3.5" /> Save
                      </Button>
                    </div>
                    <Link
                      to={`/jobs/${job.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-enterprise-blue hover:underline"
                    >
                      Details <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      )}

      {/* MATCHED TO MY RESUME TAB */}
      {tab === 'matched' && (
        matching ? (
          <LoadingSpinner label="Analyzing resume & ranking matching jobs live via FastAPI..." />
        ) : matchedJobs.length === 0 ? (
          <Card className="space-y-3 py-12 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-ai-purple" />
            <h3 className="text-lg font-bold text-ink">See Jobs Matched to Your Resume</h3>
            <p className="mx-auto max-w-md text-sm text-muted">
              Click <strong>Match with Resume</strong> above to analyze your selected PDF/DOCX resume and rank every active job by skill match %.
            </p>
            <div>
              <Button onClick={() => void handleMatchResume()} disabled={!selectedResume}>
                <Sparkles className="h-4 w-4" /> Match My Resume Now
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {matchedJobs.map((job) => {
              const score = Math.round(job.relevance_estimate);
              return (
                <Card key={job.job_id} className="flex flex-col justify-between gap-4 border-line transition hover:border-ai-purple/40 hover:shadow-md">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-ink">{job.title}</h3>
                        <p className="text-xs text-muted">{job.company_name} · {job.location}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                        score >= 70 ? 'bg-emerald-50 text-emerald-700' : score >= 40 ? 'bg-blue-50 text-enterprise-blue' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {score}% match
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${score >= 70 ? 'bg-emerald-500' : score >= 40 ? 'bg-enterprise-blue' : 'bg-amber-500'}`}
                        style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {job.matched_skills.slice(0, 4).map((s) => <Badge key={s} variant="success">{s}</Badge>)}
                      {job.missing_or_unverified_skills.slice(0, 3).map((s) => <Badge key={s} variant="warning">{s}</Badge>)}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setApplyJob({ id: job.job_id, title: job.title, companyName: job.company_name })}>
                        <Send className="h-3.5 w-3.5" /> Apply Now
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => void handleSave(job.job_id)}>
                        <Bookmark className="h-3.5 w-3.5" /> Save
                      </Button>
                    </div>
                    <Link to={`/jobs/${job.job_id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-enterprise-blue hover:underline">
                      Details <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      )}

      {/* Application Modal */}
      {applyJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setApplyJob(null)}>
          <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
          <Card className="w-full space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-ink">Apply for {applyJob.title}</h2>
                <p className="text-xs text-muted">{applyJob.companyName}</p>
              </div>
              <button type="button" onClick={() => setApplyJob(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Select Resume</label>
              <select
                value={selectedResume}
                onChange={(e) => setSelectedResume(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {resumes.length === 0 && <option value="">Upload a resume first</option>}
                {resumes.map((r) => <option key={r.id} value={r.id}>{r.title} ({r.originalFileName})</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Cover Letter (Optional)</label>
              <textarea
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Briefly explain why you are a good fit..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setApplyJob(null)}>Cancel</Button>
              <Button onClick={() => void handleApplySubmit()} disabled={submitting || resumes.length === 0}>
                {submitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </Card>
          </div>
        </div>
      )}
    </div>
  );
}
