import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Info, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Pagination } from '../../components/ui/Pagination';
import { SkeletonCard } from '../../components/ui/SkeletonCard';
import { JobCard } from '../../components/jobs/JobCard';
import { getApiErrorMessage } from '../../services/api';
import { fetchJobCategories, searchPublicJobs } from '../../services/publicService';
import { JobCardItem, JobCategory, PagedResponse } from '../../types/job';

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [qInput, setQInput] = useState(searchParams.get('q') || '');
  const [locationInput, setLocationInput] = useState(searchParams.get('location') || '');
  const [skillInput, setSkillInput] = useState(searchParams.get('skill') || '');

  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [result, setResult] = useState<PagedResponse<JobCardItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const activeCategory = searchParams.get('category') || '';
  const activeType = searchParams.get('employmentType') || '';
  const activeMinExp = searchParams.get('minExperience') || '';
  const activeSort = searchParams.get('sortBy') || 'recent';
  const activePage = Number(searchParams.get('page') || '0');

  useEffect(() => {
    fetchJobCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchPublicJobs({
        q: searchParams.get('q') || undefined,
        location: searchParams.get('location') || undefined,
        category: searchParams.get('category') || undefined,
        employmentType: searchParams.get('employmentType') || undefined,
        minExperience: searchParams.get('minExperience') || undefined,
        skill: searchParams.get('skill') || undefined,
        sortBy: searchParams.get('sortBy') || 'recent',
        page: Number(searchParams.get('page') || '0'),
        size: 9,
      });
      setResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch published jobs.'));
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.set('page', '0');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    qInput.trim() ? next.set('q', qInput.trim()) : next.delete('q');
    locationInput.trim() ? next.set('location', locationInput.trim()) : next.delete('location');
    skillInput.trim() ? next.set('skill', skillInput.trim()) : next.delete('skill');
    next.set('page', '0');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setQInput('');
    setLocationInput('');
    setSkillInput('');
    setSearchParams(new URLSearchParams());
  };

  const handleJobAction = (action: 'save' | 'apply', job: JobCardItem) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${job.id}` } } });
      return;
    }
    if (user?.role === 'CANDIDATE') {
      setNotice(
        `${action === 'apply' ? 'Job application' : 'Saving jobs'} for "${job.title}" is scheduled for Phase 03 (Candidate Portal). No action was recorded.`
      );
    } else {
      setNotice(`Only candidate accounts can ${action} jobs.`);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-10 sm:px-4 lg:px-5">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-navy">Browse Jobs</h1>
        <p className="mt-1 text-sm text-slate-600">
          Search active, non-expired published jobs fetched live from MongoDB.
        </p>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:grid-cols-4"
        >
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Title, skill, or company"
              className="w-full text-sm text-navy placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <MapPin className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder="Location"
              className="w-full text-sm text-navy placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            placeholder="Required skill (e.g. React)"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none"
          />
          <Button type="submit">Search</Button>
        </form>
      </div>

      {notice && (
        <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-1">
          <Card className="sticky top-20 space-y-5 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-navy">
                <SlidersHorizontal className="h-4 w-4 text-indigo-brand" />
                Filters
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-indigo-brand hover:underline"
              >
                Clear All
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Category</label>
              <select
                value={activeCategory}
                onChange={(e) => updateParam('category', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy focus:border-indigo-brand focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name} ({cat.publishedJobCount})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Employment Type</label>
              <select
                value={activeType}
                onChange={(e) => updateParam('employmentType', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy focus:border-indigo-brand focus:outline-none"
              >
                <option value="">All Types</option>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="INTERNSHIP">Internship</option>
                <option value="CONTRACT">Contract</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Minimum Experience</label>
              <select
                value={activeMinExp}
                onChange={(e) => updateParam('minExperience', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy focus:border-indigo-brand focus:outline-none"
              >
                <option value="">Any</option>
                <option value="0">0+ years (Fresher)</option>
                <option value="1">1+ years</option>
                <option value="2">2+ years</option>
                <option value="3">3+ years</option>
              </select>
            </div>
          </Card>
        </aside>

        {/* Results */}
        <section className="lg:col-span-3">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span>
                <strong className="text-navy">{result?.totalElements ?? 0}</strong> matching jobs
              </span>
              {activeCategory && <Badge variant="indigo">{activeCategory}</Badge>}
              {activeType && <Badge variant="purple">{activeType.replace('_', ' ')}</Badge>}
            </div>
            <select
              value={activeSort}
              onChange={(e) => updateParam('sortBy', e.target.value)}
              aria-label="Sort jobs"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus:border-indigo-brand focus:outline-none"
            >
              <option value="recent">Most Recent</option>
              <option value="oldest">Oldest</option>
              <option value="title_asc">Job Title A–Z</option>
            </select>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={() => void loadJobs()} />
          ) : loading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <SkeletonCard key={n} />
              ))}
            </div>
          ) : !result || result.items.length === 0 ? (
            <EmptyState
              title="No matching jobs found"
              description="Try adjusting your search keywords or clearing active filters."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {result.items.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSaveClick={(j) => handleJobAction('save', j)}
                    onApplyClick={(j) => handleJobAction('apply', j)}
                  />
                ))}
              </div>
              <Pagination
                page={activePage}
                totalPages={result.totalPages}
                onPageChange={(nextPage) => updateParam('page', String(nextPage))}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
