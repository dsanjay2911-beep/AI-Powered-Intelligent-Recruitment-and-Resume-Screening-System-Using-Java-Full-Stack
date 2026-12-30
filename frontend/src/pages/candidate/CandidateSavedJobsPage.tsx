import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Briefcase, Building2, Calendar, Eye, MapPin, Search, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DetailModal } from '../../components/ui/DetailModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { fetchSavedJobs, removeSavedJob, SavedJobEntry } from '../../services/savedJobService';
import { formatShortDate } from '../../utils/formatters';

export function CandidateSavedJobsPage() {
  const [items, setItems] = useState<SavedJobEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewItem, setViewItem] = useState<SavedJobEntry | null>(null);

  const load = () => {
    setLoading(true);
    fetchSavedJobs().then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-cyan-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              <Bookmark className="h-3.5 w-3.5" /> {items.length} Bookmarked
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Saved Jobs</h1>
            <p className="mt-1 text-sm text-slate-200">
              Keep track of roles you want to review and apply to when your resume is ready.
            </p>
          </div>
          <Link to="/candidate/jobs">
            <Button variant="secondary" size="md">
              <Search className="h-4 w-4" /> Find More Jobs
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading saved jobs..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No saved jobs yet"
          description="Bookmark interesting openings while browsing so you can jump right back here."
          action={<Link to="/candidate/jobs"><Button>Explore Jobs</Button></Link>}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const initials = (item.job?.companyName || 'TQ').slice(0, 2).toUpperCase();
            return (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-[0_14px_30px_rgba(54,89,227,0.1)]"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-[#3659E3] via-[#7C3AED] to-[#06B6D4]" />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-extrabold text-white shadow-sm">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-ink transition group-hover:text-enterprise-blue">
                            {item.job?.title || 'Job Unavailable'}
                          </h3>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-muted">
                            <Building2 className="h-3.5 w-3.5 text-slate-400" /> {item.job?.companyName || 'Company'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Remove "${item.job?.title || 'this job'}" from Saved Jobs?`)) {
                            void removeSavedJob(item.jobId).then(load);
                          }
                        }}
                        className="rounded-xl bg-red-50/90 p-2 text-red-500 transition hover:bg-red-100 hover:text-red-700"
                        title="Remove bookmark"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-medium text-slate-700">
                        <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                        <span className="truncate">{item.job?.location || 'Remote'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-purple-500" />
                        <span className="truncate">{formatShortDate(item.savedAt)}</span>
                      </div>
                    </div>

                    {item.job?.requiredSkills && item.job.requiredSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.job.requiredSkills.slice(0, 3).map((sk) => (
                          <Badge key={sk} variant="indigo">{sk}</Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {item.job && (
                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5">
                      <button
                        type="button"
                        onClick={() => setViewItem(item)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                      <Link
                        to={`/jobs/${item.jobId}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3659E3] to-[#4F46E5] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-[#2c4bd1] hover:to-[#4338ca]"
                      >
                        Apply Now <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem?.job?.title || 'Saved Job Details'}
        subtitle={viewItem?.job ? `${viewItem.job.companyName} · ${viewItem.job.location}` : undefined}
        badge={viewItem?.job?.employmentType || 'SAVED JOB'}
        icon={<Briefcase className="h-5 w-5 text-blue-100" />}
        footer={
          viewItem?.job ? (
            <Link
              to={`/jobs/${viewItem.jobId}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-enterprise-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Open Full Job Page <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : undefined
        }
      >
        {viewItem?.job && (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs">
              <div><dt className="text-slate-500">Company</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.job.companyName}</dd></div>
              <div><dt className="text-slate-500">Location</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.job.location}</dd></div>
              <div><dt className="text-slate-500">Experience</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.job.minimumExperience ?? 0}–{viewItem.job.maximumExperience ?? 2} yrs</dd></div>
              <div><dt className="text-slate-500">Saved On</dt><dd className="mt-0.5 font-semibold text-navy">{formatShortDate(viewItem.savedAt)}</dd></div>
            </dl>
            {viewItem.job.requiredSkills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required Skills</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {viewItem.job.requiredSkills.map((sk) => <Badge key={sk} variant="indigo">{sk}</Badge>)}
                </div>
              </div>
            )}
            {viewItem.job.summary && (
              <div className="rounded-2xl border border-slate-100 bg-white p-4 text-sm text-slate-700">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Summary</p>
                <p className="leading-relaxed">{viewItem.job.summary}</p>
              </div>
            )}
          </div>
        )}
      </DetailModal>
    </div>
  );
}

