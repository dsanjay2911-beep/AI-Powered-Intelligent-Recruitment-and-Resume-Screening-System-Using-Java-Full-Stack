import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Info,
  MapPin,
  Send,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { JobCard } from '../../components/jobs/JobCard';
import { getApiErrorMessage } from '../../services/api';
import { submitApplication } from '../../services/applicationService';
import { fetchPublicJobById, fetchRelatedJobs } from '../../services/publicService';
import { fetchMyResumes } from '../../services/resumeService';
import { saveJob } from '../../services/savedJobService';
import { JobCardItem, JobDetail } from '../../types/job';
import { ResumeItem } from '../../types/portal';
import {
  formatEmploymentType,
  formatExperience,
  formatSalary,
  formatShortDate,
  getCompanyInitials,
} from '../../utils/formatters';

export function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [job, setJob] = useState<JobDetail | null>(null);
  const [related, setRelated] = useState<JobCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [showApply, setShowApply] = useState(false);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) {
      setError('Invalid job ID.');
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const detail = await fetchPublicJobById(id);
        setJob(detail);
        const rel = await fetchRelatedJobs(id).catch(() => []);
        setRelated(rel);
      } catch (err) {
        setError(getApiErrorMessage(err, 'This job could not be found or is no longer active.'));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [id]);

  const handleAction = async (action: 'save' | 'apply') => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } });
      return;
    }
    if (user?.role !== 'CANDIDATE') {
      setNotice({ type: 'info', text: `Only candidate accounts can ${action} jobs.` });
      return;
    }
    if (!id) return;

    if (action === 'save') {
      try {
        await saveJob(id);
        setNotice({ type: 'success', text: 'Job saved to your Saved Jobs list!' });
      } catch (err) {
        setNotice({ type: 'error', text: getApiErrorMessage(err) });
      }
      return;
    }

    try {
      const list = await fetchMyResumes();
      setResumes(list);
      const def = list.find((r) => r.default) || list[0];
      setSelectedResume(def?.id || '');
      setShowApply(true);
    } catch (err) {
      setNotice({ type: 'error', text: getApiErrorMessage(err) });
    }
  };

  const handleApplySubmit = async () => {
    if (!id || !selectedResume) {
      setNotice({ type: 'error', text: 'Please select an uploaded resume before applying.' });
      return;
    }
    setSubmitting(true);
    try {
      await submitApplication({ jobId: id, resumeId: selectedResume, coverLetter });
      setShowApply(false);
      setCoverLetter('');
      setNotice({ type: 'success', text: 'Application submitted successfully! Track it in My Applications.' });
    } catch (err) {
      setNotice({ type: 'error', text: getApiErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice({ type: 'info', text: `Copy this link to share: ${url}` });
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <LoadingSpinner label="Loading job details..." />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <ErrorState message={error || 'Job not found.'} />
        <div className="mt-6 text-center">
          <Link to="/jobs">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to Jobs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const salaryText = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-10 sm:px-4 lg:px-5">
      <Link to="/jobs" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-brand">
        <ArrowLeft className="h-4 w-4" />
        Back to all jobs
      </Link>

      {/* Header */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-extrabold text-indigo-brand">
              {getCompanyInitials(job.companyName)}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">{job.title}</h1>
              <p className="mt-1 text-base font-medium text-slate-600">{job.companyName}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="indigo">{formatEmploymentType(job.employmentType)}</Badge>
                {job.categoryName && <Badge variant="neutral">{job.categoryName}</Badge>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => void handleShare()}>
              <Share2 className="h-4 w-4" />
              {copied ? 'Link Copied!' : 'Share'}
            </Button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-5 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="h-4 w-4 text-slate-400" />
            {formatExperience(job.minimumExperience, job.maximumExperience)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            Posted {formatShortDate(job.publishedAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 text-slate-400" />
            {job.vacancies} {job.vacancies === 1 ? 'vacancy' : 'vacancies'}
          </span>
        </div>
      </Card>

      {notice && (
        <div
          className={`mt-6 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : notice.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Body */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="text-lg font-bold text-navy">Job Description</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{job.description}</p>

            {job.responsibilities?.length > 0 && (
              <>
                <h3 className="mt-6 text-base font-bold text-navy">Key Responsibilities</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  {job.responsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h3 className="mt-6 text-base font-bold text-navy">Required Skills</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.requiredSkills.map((skill) => (
                <Badge key={skill} variant="indigo">
                  {skill}
                </Badge>
              ))}
            </div>

            {job.preferredSkills?.length > 0 && (
              <>
                <h3 className="mt-6 text-base font-bold text-navy">Preferred Skills</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.preferredSkills.map((skill) => (
                    <Badge key={skill} variant="purple">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </>
            )}

            {job.educationQualification && (
              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-navy">
                  <GraduationCap className="h-4 w-4 text-indigo-brand" />
                  Education
                </div>
                <p className="mt-1 text-sm text-slate-600">{job.educationQualification}</p>
              </div>
            )}

            {job.benefits?.length > 0 && (
              <>
                <h3 className="mt-6 text-base font-bold text-navy">Benefits</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">
                  {job.benefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          <Card className="sticky top-20 space-y-4">
            <h2 className="text-base font-bold text-navy">Job Summary</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Experience</dt>
                <dd className="font-semibold text-navy">
                  {formatExperience(job.minimumExperience, job.maximumExperience)}
                </dd>
              </div>
              {salaryText && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">Salary Range</dt>
                  <dd className="font-semibold text-navy">{salaryText}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate-500">Deadline</dt>
                <dd className="font-semibold text-navy">{formatShortDate(job.applicationDeadline)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Vacancies</dt>
                <dd className="font-semibold text-navy">{job.vacancies}</dd>
              </div>
            </dl>
            <div className="space-y-2.5 pt-2">
              <Button className="w-full" onClick={() => void handleAction('apply')}>
                <Send className="h-4 w-4" />
                Apply Now
              </Button>
              <Button variant="secondary" className="w-full" onClick={() => void handleAction('save')}>
                <Bookmark className="h-4 w-4" />
                Save Job
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      {/* Apply Modal */}
      {showApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setShowApply(false)}>
          <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <Card className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold text-ink">Apply for {job.title}</h2>
                  <p className="text-xs text-muted">{job.companyName}</p>
                </div>
                <button type="button" onClick={() => setShowApply(false)}><X className="h-5 w-5 text-slate-400" /></button>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Select Resume</label>
                {resumes.length === 0 ? (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    No resume uploaded yet.{' '}
                    <Link to="/candidate/resumes" className="font-bold underline">Upload a resume</Link> first.
                  </p>
                ) : (
                  <select
                    value={selectedResume}
                    onChange={(e) => setSelectedResume(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>{r.title} ({r.originalFileName})</option>
                    ))}
                  </select>
                )}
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
                <Button variant="secondary" onClick={() => setShowApply(false)}>Cancel</Button>
                <Button onClick={() => void handleApplySubmit()} disabled={submitting || resumes.length === 0}>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Related Jobs */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-extrabold text-navy">Related Jobs in {job.categoryName}</h2>
          <p className="mt-1 text-xs text-slate-500">
            Matched by job category from live published openings.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <JobCard key={item.id} job={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
