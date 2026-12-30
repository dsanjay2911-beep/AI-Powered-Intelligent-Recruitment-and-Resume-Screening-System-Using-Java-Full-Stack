import { ChangeEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DetailModal } from '../../components/ui/DetailModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { analyzeResume, getJobRecommendations, JobRecommendationItem } from '../../services/aiService';
import { getApiErrorMessage } from '../../services/api';
import {
  deleteResume,
  downloadResumeBlob,
  fetchMyResumes,
  setDefaultResume,
  uploadCandidateResume,
} from '../../services/resumeService';
import { ResumeItem } from '../../types/portal';
import { formatShortDate } from '../../utils/formatters';

export function CandidateResumesPage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [matching, setMatching] = useState(false);
  const [matchedJobs, setMatchedJobs] = useState<JobRecommendationItem[]>([]);
  const [matchedFor, setMatchedFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [viewResume, setViewResume] = useState<ResumeItem | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setResumes(await fetchMyResumes());
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const runMatchForResume = async (resumeId: string, label: string) => {
    setMatching(true);
    setMatchedFor(label);
    try {
      await analyzeResume(resumeId);
      const recs = await getJobRecommendations();
      setMatchedJobs(recs?.data || []);
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not match jobs automatically. Ensure FastAPI is running.'));
    } finally {
      setMatching(false);
    }
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setNotice(null);
    try {
      const uploaded = await uploadCandidateResume(file, title || undefined);
      setTitle('');
      setNotice('Resume uploaded! Analyzing skills and finding matching jobs...');
      await load();
      await runMatchForResume(uploaded.id, uploaded.title || uploaded.originalFileName);
      setNotice('Resume analyzed! Matching jobs based on your resume are shown below.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Resume upload failed. Only PDF/DOCX up to 10MB are allowed.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleFileAction = async (resume: ResumeItem, mode: 'preview' | 'download') => {
    try {
      const blob = await downloadResumeBlob(resume.id, mode);
      const url = URL.createObjectURL(blob);
      if (mode === 'preview') {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.download = resume.originalFileName;
        a.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#101828] via-[#1e2d5a] to-[#4c2889] p-6 text-white shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
          <Sparkles className="h-3.5 w-3.5" /> Auto AI Skill Matching Enabled
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Resume Management</h1>
        <p className="mt-1 text-sm text-slate-200">
          Upload your PDF or DOCX resume — we automatically extract your skills and show <strong>matching published jobs</strong> right away!
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Upload Box */}
      <Card className="border-2 border-dashed border-indigo-200 bg-indigo-50/40">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-brand">
            <Upload className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-navy">Upload a New Resume</h2>
            <p className="text-xs text-slate-500">PDF or DOCX (max 10 MB). Stored privately and matched live against active jobs.</p>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Optional resume title (e.g. Java Developer CV)"
              className="mt-2 w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            />
          </div>
          <label className="cursor-pointer rounded-xl bg-enterprise-blue px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
            {uploading ? 'Uploading...' : 'Browse File'}
            <input type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => void handleUpload(e)} disabled={uploading} />
          </label>
        </div>
      </Card>

      {/* Auto-Matched Jobs Section */}
      {(matching || matchedJobs.length > 0) && (
        <div className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                <Briefcase className="h-5 w-5 text-enterprise-blue" />
                Matching Jobs {matchedFor ? `for "${matchedFor}"` : 'for Your Resume'}
              </h2>
              <p className="text-xs text-muted">Ranked live using FastAPI cosine similarity and skill matching against published MongoDB jobs.</p>
            </div>
            <Link to="/candidate/recommended-jobs" className="text-xs font-semibold text-enterprise-blue hover:underline">
              View All Recommendations →
            </Link>
          </div>

          {matching ? (
            <div className="flex items-center gap-2 py-6 text-sm text-enterprise-blue">
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing resume &amp; matching jobs live...
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {matchedJobs.slice(0, 6).map((job) => (
                <div key={job.job_id} className="flex flex-col justify-between rounded-xl border border-line bg-white p-4 shadow-sm transition hover:shadow-md">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-ink">{job.title}</h3>
                        <p className="text-xs text-muted">{job.company_name} · {job.location}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        {Math.round(job.relevance_estimate)}% match
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {job.matched_skills.slice(0, 4).map((s) => (
                        <Badge key={s} variant="success">{s}</Badge>
                      ))}
                      {job.missing_or_unverified_skills.slice(0, 2).map((s) => (
                        <Badge key={s} variant="warning">{s}</Badge>
                      ))}
                    </div>
                  </div>
                  <Link
                    to={`/jobs/${job.job_id}`}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-enterprise-blue px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    View &amp; Apply <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading resumes..." />
      ) : resumes.length === 0 ? (
        <EmptyState title="No resumes uploaded yet" description="Upload a PDF or DOCX resume to apply and get instant matching jobs." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {resumes.map((r) => (
            <Card key={r.id} className="flex flex-col justify-between gap-4 transition hover:shadow-md">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-indigo-brand">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-bold text-navy">{r.title}</h3>
                    {r.default && <Badge variant="success">Default</Badge>}
                  </div>
                  <p className="truncate text-xs text-slate-500">
                    {r.originalFileName} • v{r.version} • {(r.fileSize / 1024).toFixed(1)} KB • {formatShortDate(r.createdAt)}
                  </p>
                  <div className="mt-2">
                    <Badge variant={r.processingStatus === 'COMPLETED' ? 'success' : 'warning'}>
                      AI: {r.processingStatus}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <Button size="sm" onClick={() => void runMatchForResume(r.id, r.title || r.originalFileName)} disabled={matching}>
                  <Sparkles className="h-3.5 w-3.5" /> Match Jobs
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setViewResume(r)}>
                  <Eye className="h-3.5 w-3.5" /> View
                </Button>
                <Button variant="secondary" size="sm" onClick={() => void handleFileAction(r, 'download')}>
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
                {!r.default && (
                  <Button variant="ghost" size="sm" onClick={() => void setDefaultResume(r.id).then(load).catch((err) => setError(getApiErrorMessage(err)))}>
                    <Star className="h-3.5 w-3.5" /> Default
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (window.confirm(`Delete resume "${r.originalFileName}"?`)) {
                      void deleteResume(r.id).then(load).catch((err) => setError(getApiErrorMessage(err)));
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5 text-danger" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Resume Details Premium Popup */}
      <DetailModal
        open={Boolean(viewResume)}
        title={viewResume?.title || 'Resume Details'}
        subtitle={viewResume?.originalFileName}
        badge={viewResume ? `AI: ${viewResume.processingStatus}` : undefined}
        onClose={() => setViewResume(null)}
        footer={
          viewResume && (
            <>
              <Button size="sm" onClick={() => void handleFileAction(viewResume, 'preview')}>Open PDF/DOCX</Button>
              <Button size="sm" variant="secondary" onClick={() => void handleFileAction(viewResume, 'download')}>Download</Button>
            </>
          )
        }
      >
        {viewResume && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Version</p>
              <p className="mt-1 text-sm font-semibold text-ink">v{viewResume.version}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">File Size</p>
              <p className="mt-1 text-sm font-semibold text-ink">{(viewResume.fileSize / 1024).toFixed(1)} KB</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Uploaded On</p>
              <p className="mt-1 text-sm font-semibold text-ink">{formatShortDate(viewResume.createdAt)}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">AI Status</p>
              <div className="mt-1">
                <Badge variant={viewResume.processingStatus === 'COMPLETED' ? 'success' : 'warning'}>{viewResume.processingStatus}</Badge>
              </div>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}
