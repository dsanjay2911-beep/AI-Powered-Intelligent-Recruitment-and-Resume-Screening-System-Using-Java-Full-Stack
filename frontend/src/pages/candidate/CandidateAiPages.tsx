import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileSearch,
  Loader2,
  MapPin,
  Printer,
  Sparkles,
  Target,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { getApiErrorMessage } from '../../services/api';
import {
  analyzeResume,
  getJobRecommendations,
  getLatestAnalysis,
  JobMatchResult,
  JobRecommendationItem,
  matchResumeToJob,
  ResumeAnalysisResult,
} from '../../services/aiService';
import { fetchCandidateProfile } from '../../services/candidateService';
import { fetchMyResumes } from '../../services/resumeService';
import { searchPublicJobs } from '../../services/publicService';
import { JobCardItem } from '../../types/job';
import { ResumeItem } from '../../types/portal';

export function CandidateResumeAnalyzerPage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);
  const [matchedJobs, setMatchedJobs] = useState<JobRecommendationItem[]>([]);

  useEffect(() => {
    fetchMyResumes().then((list) => {
      setResumes(list);
      if (list[0]) setSelectedId(list[0].id);
    }).catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!selectedId) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setMatchedJobs([]);
    try {
      const resp = await analyzeResume(selectedId);
      setResult(resp);
      try {
        const recs = await getJobRecommendations();
        setMatchedJobs(recs?.data || []);
      } catch {
        // non-blocking
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'AI analysis failed. Ensure FastAPI is running on port 8000.'));
    } finally {
      setLoading(false);
    }
  };

  const data = result?.data;

  return (
    <div className="space-y-6">
      {/* Premium Hero Banner */}
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-purple-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
              <Sparkles className="h-3.5 w-3.5" /> Live FastAPI + NLP + ML Analysis
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">AI Resume Analyzer</h1>
            <p className="mt-1 text-sm text-slate-200">
              Parse your PDF or DOCX resume, extract confirmed technical skills, check completeness, and discover matching jobs immediately.
            </p>
          </div>
          {data && (
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Report
            </Button>
          )}
        </div>
      </div>

      {/* Selector Card */}
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Select Uploaded Resume</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-ink"
          >
            {resumes.length === 0 && <option value="">No resumes uploaded yet</option>}
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>{r.title} ({r.originalFileName})</option>
            ))}
          </select>
        </div>
        <Button onClick={() => void handleAnalyze()} disabled={loading || !selectedId}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSearch className="h-4 w-4" />}
          {loading ? 'Analyzing...' : 'Analyze Resume'}
        </Button>
      </Card>

      {error && <ErrorState message={error} onRetry={() => void handleAnalyze()} />}

      {!data && !loading && !error && (
        <div className="grid gap-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 md:grid-cols-3">
          <div>
            <p className="text-sm font-bold text-ink">ML Category Detection</p>
            <p className="mt-1 text-xs text-muted">Predicts your best-fit technical domain using the trained TF-IDF + Logistic Regression model.</p>
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-700">Skill Extraction</p>
            <p className="mt-1 text-xs text-muted">Finds confirmed skills and flags negated/absent experience cleanly.</p>
          </div>
          <div>
            <p className="text-sm font-bold text-enterprise-blue">Instant Job Matches</p>
            <p className="mt-1 text-xs text-muted">Automatically ranks active published jobs right after analysis completes.</p>
          </div>
        </div>
      )}

      {data && (
        <div className="space-y-6">
          {data.warning && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{data.warning}</span>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="absolute inset-x-0 top-0 h-1 bg-purple-500" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Predicted Category</p>
              <p className="mt-2 text-xl font-extrabold text-ink">{data.classification?.predicted_category || 'Unavailable'}</p>
              <p className="mt-1 text-xs text-muted">
                Confidence: {data.classification?.confidence != null ? `${(data.classification.confidence * 100).toFixed(1)}%` : 'N/A'}
              </p>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="absolute inset-x-0 top-0 h-1 bg-blue-500" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Resume Completeness</p>
              <p className="mt-2 text-2xl font-extrabold text-enterprise-blue">{data.completeness_pct}%</p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-[#3659E3] to-[#7C3AED]" style={{ width: `${data.completeness_pct}%` }} />
              </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Extracted Skills</p>
              <p className="mt-2 text-2xl font-extrabold text-emerald-600">{data.skills?.skills?.length ?? 0}</p>
              <p className="mt-1 text-xs text-muted">Dictionary: {data.skills?.dictionary_version}</p>
            </div>
          </div>

          <Card className="space-y-4">
            <h2 className="text-base font-extrabold text-ink">Confirmed Skills &amp; Evidence</h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.skills.length === 0 ? (
                <p className="text-sm text-muted">No technical skills detected.</p>
              ) : (
                data.skills.skills.map((s) => <Badge key={s} variant="success">{s}</Badge>)
              )}
            </div>
            {data.skills.negated_skills.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-amber-700">Flagged as negated / absent experience:</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {data.skills.negated_skills.map((s) => <Badge key={s} variant="warning">{s}</Badge>)}
                </div>
              </div>
            )}
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-extrabold text-ink">Improvement Suggestions</h2>
            <ul className="space-y-2 text-sm text-slate-600">
              {data.improvement_suggestions.map((tip) => (
                <li key={tip} className="flex items-start gap-2 rounded-lg bg-emerald-50/50 px-3 py-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-slate-100 pt-3 text-xs text-muted">{data.classification?.explanation}</p>
          </Card>

          {matchedJobs.length > 0 && (
            <div className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50/40 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-ink">Matching Jobs for Your Resume</h2>
                  <p className="text-xs text-muted">Ranked live by FastAPI cosine similarity and skill coverage.</p>
                </div>
                <Link to="/candidate/recommended-jobs" className="text-xs font-bold text-enterprise-blue hover:underline">
                  View All →
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {matchedJobs.slice(0, 6).map((job) => (
                  <div key={job.job_id} className="flex flex-col justify-between rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:shadow-md">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-ink">{job.title}</h3>
                          <p className="text-xs text-muted">{job.company_name} · {job.location}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          {Math.round(job.relevance_estimate)}%
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {job.matched_skills.slice(0, 3).map((s) => <Badge key={s} variant="success">{s}</Badge>)}
                      </div>
                    </div>
                    <Link
                      to={`/jobs/${job.job_id}`}
                      className="mt-4 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#3659E3] to-[#4F46E5] px-3 py-2 text-xs font-semibold text-white"
                    >
                      View &amp; Apply <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CandidateSkillGapPage() {
  const [jobs, setJobs] = useState<JobCardItem[]>([]);
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [profileSkills, setProfileSkills] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [summaryText, setSummaryText] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [match, setMatch] = useState<JobMatchResult | null>(null);

  useEffect(() => {
    searchPublicJobs({ size: 25 }).then((p) => { setJobs(p.items); if (p.items[0]) setSelectedJob(p.items[0].id); }).catch(() => {});
    fetchCandidateProfile().then((p) => {
      const pSkills = p.skills || [];
      setProfileSkills(pSkills);
      setSkills(pSkills);
      setSummaryText(`${p.headline || ''} ${p.summary || ''} ${pSkills.join(' ')}`.trim());
    }).catch(() => {});
    fetchMyResumes().then((list) => {
      setResumes(list);
      const def = list.find((r) => r.default) || list[0];
      if (def) setSelectedResumeId(def.id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedResumeId) return;
    getLatestAnalysis(selectedResumeId)
      .then((stored) => {
        const extracted = stored.available && stored.analysis?.extractedSkills ? stored.analysis.extractedSkills : [];
        const merged = Array.from(new Set([...profileSkills, ...extracted]));
        setSkills(merged);
        setSummaryText((prev) => `${prev} ${merged.join(' ')}`.trim());
      })
      .catch(() => {});
  }, [selectedResumeId, profileSkills]);

  const handleAnalyze = async () => {
    if (!selectedJob) return;
    setLoading(true);
    setError(null);
    setMatch(null);
    try {
      let currentSkills = skills;
      let currentText = summaryText;
      if (selectedResumeId) {
        const stored = await getLatestAnalysis(selectedResumeId).catch(() => null);
        let extracted = stored?.available && stored.analysis?.extractedSkills ? stored.analysis.extractedSkills : [];
        if (!stored?.available) {
          const fresh = await analyzeResume(selectedResumeId);
          extracted = fresh?.data?.skills?.skills || [];
        }
        currentSkills = Array.from(new Set([...profileSkills, ...extracted]));
        setSkills(currentSkills);
        currentText = `${summaryText} ${currentSkills.join(' ')}`.trim();
      }
      const res = await matchResumeToJob(selectedJob, currentText, currentSkills);
      setMatch(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to run skill gap analysis. Ensure FastAPI is running.'));
    } finally {
      setLoading(false);
    }
  };

  const info = match?.data;

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-teal-400/20 blur-2xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100">
            <Target className="h-3.5 w-3.5" /> Live Semantic Matching + Roadmap
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Skill Gap &amp; Career Roadmap</h1>
          <p className="mt-1 text-sm text-slate-200">
            Compare your skills against any published job and get a step-by-step learning plan to close missing gaps.
          </p>
        </div>
      </div>

      <Card className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Target Published Job</label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-ink"
            >
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title} — {j.companyName}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Your Resume Source</label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-ink"
            >
              {resumes.length === 0 ? (
                <option value="">Profile Skills Only</option>
              ) : (
                resumes.map((r) => <option key={r.id} value={r.id}>{r.title} ({r.originalFileName})</option>)
              )}
            </select>
          </div>
          <div className="flex items-end">
            <Button className="w-full" onClick={() => void handleAnalyze()} disabled={loading || !selectedJob}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
              {loading ? 'Analyzing...' : 'Analyze Compatibility'}
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 text-xs">
          <span className="font-semibold text-slate-500">Detected Candidate Skills ({skills.length}):</span>
          {skills.length > 0 ? (
            skills.map((s) => <Badge key={s} variant="indigo">{s}</Badge>)
          ) : (
            <span className="text-amber-700">No skills found yet — upload a resume or add skills in My Profile, then click Analyze Compatibility.</span>
          )}
        </div>
      </Card>

      {error && <ErrorState message={error} onRetry={() => void handleAnalyze()} />}

      {info && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="absolute inset-x-0 top-0 h-1 bg-blue-500" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Relevance Estimate</p>
              <p className="mt-2 text-3xl font-extrabold text-enterprise-blue">{info.relevance_estimate}%</p>
              <p className="mt-1 text-xs text-muted">Engine: {info.similarity_backend}</p>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Skill Coverage</p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-600">
                {info.score_components.skill_coverage != null ? `${info.score_components.skill_coverage}%` : 'N/A'}
              </p>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="absolute inset-x-0 top-0 h-1 bg-purple-500" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Semantic Relevance</p>
              <p className="mt-2 text-3xl font-extrabold text-ai-purple">
                {info.score_components.semantic_relevance != null ? `${info.score_components.semantic_relevance}%` : 'N/A'}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
              <h2 className="text-base font-bold text-emerald-900">Matched Required Skills</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {info.skill_gap.matched_required_skills.length === 0 ? (
                  <p className="text-sm text-muted">No required skills matched yet.</p>
                ) : (
                  info.skill_gap.matched_required_skills.map((s) => <Badge key={s} variant="success">{s}</Badge>)
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
              <h2 className="text-base font-bold text-amber-900">Missing / Unverified Evidence</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {info.skill_gap.missing_or_unverified_required_skills.length === 0 ? (
                  <p className="text-sm text-emerald-700">All listed required skills matched!</p>
                ) : (
                  info.skill_gap.missing_or_unverified_required_skills.map((s) => <Badge key={s} variant="warning">{s}</Badge>)
                )}
              </div>
              <p className="mt-3 text-xs text-muted">{info.skill_gap.note}</p>
            </div>
          </div>

          {info.skill_gap.career_roadmap.length > 0 && (
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-ink">Smart Career Roadmap</h2>
                <Badge variant="purple">Personalized Steps</Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {info.skill_gap.career_roadmap.map((step) => (
                  <div key={step.stage} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50/40 p-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#3659E3] to-[#7C3AED] text-xs font-bold text-white">
                        {step.stage}
                      </span>
                      <h3 className="font-bold text-ink">{step.skill}</h3>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{step.objective}</p>
                    <p className="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-enterprise-blue">
                      Mini-project: {step.mini_project}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export function CandidateRecommendedJobsPage() {
  const [recs, setRecs] = useState<JobRecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    getJobRecommendations()
      .then((res) => setRecs(res.data || []))
      .catch((err) => setError(getApiErrorMessage(err, 'Unable to load AI job recommendations. Ensure FastAPI is running.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-purple-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
              <Sparkles className="h-3.5 w-3.5" /> Live FastAPI Ranking
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Recommended Jobs</h1>
            <p className="mt-1 text-sm text-slate-200">
              Active published openings ranked by real semantic similarity and skill coverage against your profile.
            </p>
          </div>
          <Link to="/candidate/jobs">
            <Button variant="secondary" size="sm">Browse All Jobs</Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <Card className="py-14 text-center text-sm text-muted">
          <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-enterprise-blue" />
          Computing live AI job recommendations...
        </Card>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : recs.length === 0 ? (
        <EmptyState
          title="No recommendations yet"
          description="Add skills to your profile or upload a resume so the AI recommender can rank jobs for you."
          action={<Link to="/candidate/profile"><Button variant="secondary">Complete Profile</Button></Link>}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {recs.map((rec) => {
            const score = Math.round(rec.relevance_estimate);
            const initials = (rec.company_name || 'TQ').slice(0, 2).toUpperCase();
            return (
              <div
                key={rec.job_id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-enterprise-blue/40 hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 text-xs font-extrabold text-enterprise-blue ring-1 ring-blue-100">
                        {initials}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-ink group-hover:text-enterprise-blue">{rec.title}</h3>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                          <span className="inline-flex items-center gap-1"><Building2 className="h-3 w-3" /> {rec.company_name}</span>
                          <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {rec.location}</span>
                        </p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      score >= 70 ? 'bg-emerald-50 text-emerald-700' : score >= 40 ? 'bg-blue-50 text-enterprise-blue' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {score}%
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${score >= 70 ? 'bg-emerald-500' : score >= 40 ? 'bg-enterprise-blue' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {rec.matched_skills.slice(0, 4).map((s) => <Badge key={s} variant="success">{s}</Badge>)}
                    {rec.missing_or_unverified_skills.slice(0, 2).map((s) => <Badge key={s} variant="warning">{s}</Badge>)}
                  </div>
                </div>

                <Link
                  to={`/jobs/${rec.job_id}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3659E3] to-[#4F46E5] px-4 py-2 text-xs font-semibold text-white shadow-sm"
                >
                  View &amp; Apply <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
