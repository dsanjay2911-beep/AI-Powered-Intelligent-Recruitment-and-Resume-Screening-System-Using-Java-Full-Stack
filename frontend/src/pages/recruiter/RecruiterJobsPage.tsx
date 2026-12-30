import { FormEvent, useEffect, useState } from 'react';
import { Archive, Briefcase, CheckCircle2, Eye, Lock, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DetailModal } from '../../components/ui/DetailModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';
import {
  archiveJob,
  closeJob,
  createJob,
  deleteDraftJob,
  fetchRecruiterJobs,
  publishJob,
  RecruiterJobRow,
  updateJob,
} from '../../services/jobService';
import { fetchJobCategories } from '../../services/publicService';
import { EmploymentType, JobCategory } from '../../types/job';

export function RecruiterJobsPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<RecruiterJobRow[]>([]);
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewJob, setViewJob] = useState<RecruiterJobRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [categoryId, setCategoryId] = useState('');
  const [location, setLocation] = useState('Chennai');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('FULL_TIME');
  const [skillsText, setSkillsText] = useState('Java, Spring Boot, React, MongoDB');
  const [description, setDescription] = useState('');
  const [vacancies, setVacancies] = useState(2);
  const defaultDeadline = () => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  };
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [publishNow, setPublishNow] = useState(true);

  const load = () => {
    setLoading(true);
    fetchRecruiterJobs().then(setRows).catch((err) => setError(getApiErrorMessage(err))).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    fetchJobCategories().then((cats) => { setCategories(cats); if (cats[0]) setCategoryId(cats[0].id); }).catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle('');
    setCompanyName(user?.companyName || '');
    setCategoryId(categories[0]?.id || '');
    setLocation('Chennai');
    setEmploymentType('FULL_TIME');
    setSkillsText('Java, Spring Boot, React, MongoDB');
    setDescription('');
    setVacancies(2);
    setDeadline(defaultDeadline());
    setPublishNow(true);
    setShowCreate(true);
  };

  const openEditModal = (job: RecruiterJobRow['job']) => {
    setEditingId(job.id);
    setTitle(job.title || '');
    setCompanyName(job.companyName || 'NovaTech Solutions');
    setCategoryId(job.categoryId || categories[0]?.id || '');
    setLocation(job.location || 'Chennai');
    setEmploymentType((job.employmentType as EmploymentType) || 'FULL_TIME');
    setSkillsText((job.requiredSkills || []).join(', '));
    setDescription(job.description || job.summary || '');
    setVacancies(job.vacancies || 1);
    setDeadline(job.applicationDeadline || defaultDeadline());
    setPublishNow(job.status === 'PUBLISHED');
    setShowCreate(true);
  };

  const handleCreate = async (e: FormEvent, statusOverride?: 'DRAFT' | 'PUBLISHED') => {
    e.preventDefault();
    setError(null); setNotice(null);
    const targetStatus = statusOverride ?? (publishNow ? 'PUBLISHED' : 'DRAFT');
    const payload = {
      title,
      companyName,
      categoryId,
      location,
      employmentType,
      status: targetStatus,
      requiredSkills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      description,
      summary: description.slice(0, 120),
      vacancies,
      applicationDeadline: deadline || defaultDeadline(),
    };
    try {
      if (editingId) {
        await updateJob(editingId, payload);
        if (publishNow) {
          await publishJob(editingId);
          setNotice('Job updated and published! Changes are live on Home & Candidate pages.');
        } else {
          setNotice('Job updated in MongoDB.');
        }
      } else {
        await createJob(payload);
        setNotice(
          targetStatus === 'PUBLISHED'
            ? 'Job published! It is now live on the Home page and Candidate Find Jobs page.'
            : 'Draft job created. Click Publish to make it visible on the Home and Candidate pages.',
        );
      }
      setShowCreate(false);
      setEditingId(null);
      setTitle(''); setDescription('');
      setDeadline(defaultDeadline());
      setPublishNow(true);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-purple-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              {rows.length} Total Jobs · {rows.filter((r) => r.job.status === 'PUBLISHED').length} Published
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Job Management</h1>
            <p className="mt-1 text-sm text-slate-200">Create, publish, close, archive, and manage all job postings synchronized with MongoDB.</p>
          </div>
          <Button variant="secondary" onClick={openCreateModal}><Plus className="h-4 w-4" /> Create Job</Button>
        </div>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading jobs..." />
      ) : rows.length === 0 ? (
        <EmptyState title="No jobs created yet" description="Create your first draft job posting to begin receiving applications." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Job Title</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Applications</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ job, applicationCount }) => (
                <tr key={job.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-bold text-navy">{job.title}</p>
                    <p className="text-xs text-slate-500">{job.companyName} • {job.categoryName}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{job.location}</td>
                  <td className="px-4 py-3 font-semibold text-navy">{applicationCount}</td>
                  <td className="px-4 py-3 text-slate-600">{job.applicationDeadline || 'Not set'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={job.status === 'PUBLISHED' ? 'success' : job.status === 'CLOSED' ? 'danger' : 'warning'}>
                      {job.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => setViewJob({ job, applicationCount })}>
                        <Eye className="h-3.5 w-3.5" /> View
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => openEditModal(job)}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                      {job.status !== 'PUBLISHED' && (
                        <Button size="sm" onClick={() => void publishJob(job.id).then(load).catch((err) => setError(getApiErrorMessage(err)))}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Publish
                        </Button>
                      )}
                      {job.status === 'DRAFT' && applicationCount === 0 && (
                        <Button size="sm" variant="ghost" onClick={() => void deleteDraftJob(job.id).then(load).catch((err) => setError(getApiErrorMessage(err)))}>
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </Button>
                      )}
                      {job.status === 'PUBLISHED' && (
                        <Button size="sm" variant="secondary" onClick={() => void closeJob(job.id).then(load).catch((err) => setError(getApiErrorMessage(err)))}>
                          <Lock className="h-3.5 w-3.5" /> Close
                        </Button>
                      )}
                      {job.status !== 'ARCHIVED' && (
                        <Button size="sm" variant="ghost" onClick={() => void archiveJob(job.id).then(load).catch((err) => setError(getApiErrorMessage(err)))}>
                          <Archive className="h-3.5 w-3.5" /> Archive
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy">{editingId ? 'Edit Job Posting' : 'Create Job Posting'}</h2>
              <button type="button" onClick={() => { setShowCreate(false); setEditingId(null); }}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={(e) => void handleCreate(e)} className="space-y-3">
              <input required placeholder="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid gap-3 sm:grid-cols-2">
                <input required placeholder="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input required placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as EmploymentType)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="INTERNSHIP">Internship</option>
                  <option value="CONTRACT">Contract</option>
                </select>
                <input type="number" min={1} value={vacancies} onChange={(e) => setVacancies(Number(e.target.value))} placeholder="Vacancies" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <input placeholder="Required Skills (comma-separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <textarea required rows={4} placeholder="Job Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <label className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs font-medium text-navy">
                <input
                  type="checkbox"
                  checked={publishNow}
                  onChange={(e) => setPublishNow(e.target.checked)}
                />
                Publish immediately (shows live on Home page & Candidate Find Jobs)
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" type="button" onClick={() => { setShowCreate(false); setEditingId(null); }}>Cancel</Button>
                <Button type="submit">{editingId ? (publishNow ? 'Save & Publish' : 'Save Changes') : (publishNow ? 'Save & Publish' : 'Save Draft')}</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <DetailModal
        open={Boolean(viewJob)}
        onClose={() => setViewJob(null)}
        title={viewJob?.job.title || 'Job Details'}
        subtitle={viewJob ? `${viewJob.job.companyName} · ${viewJob.job.location}` : undefined}
        badge={viewJob?.job.status || 'JOB'}
        icon={<Briefcase className="h-5 w-5 text-blue-100" />}
        footer={
          viewJob ? (
            <Button
              size="sm"
              onClick={() => {
                const target = viewJob.job;
                setViewJob(null);
                openEditModal(target);
              }}
            >
              <Pencil className="h-3.5 w-3.5" /> Edit Job
            </Button>
          ) : undefined
        }
      >
        {viewJob && (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-3">
              <div><dt className="text-slate-500">Category</dt><dd className="mt-0.5 font-semibold text-navy">{viewJob.job.categoryName || '—'}</dd></div>
              <div><dt className="text-slate-500">Employment Type</dt><dd className="mt-0.5 font-semibold text-navy">{viewJob.job.employmentType}</dd></div>
              <div><dt className="text-slate-500">Vacancies</dt><dd className="mt-0.5 font-semibold text-navy">{viewJob.job.vacancies ?? 1}</dd></div>
              <div><dt className="text-slate-500">Applications</dt><dd className="mt-0.5 font-semibold text-indigo-brand">{viewJob.applicationCount}</dd></div>
              <div><dt className="text-slate-500">Deadline</dt><dd className="mt-0.5 font-semibold text-navy">{viewJob.job.applicationDeadline || 'Not set'}</dd></div>
              <div><dt className="text-slate-500">Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewJob.job.status}</dd></div>
            </dl>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(viewJob.job.requiredSkills || []).length > 0 ? (
                  viewJob.job.requiredSkills.map((sk) => <Badge key={sk} variant="indigo">{sk}</Badge>)
                ) : (
                  <span className="text-xs text-slate-500">No skills listed.</span>
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-4 text-sm text-slate-700">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Description</p>
              <p className="whitespace-pre-wrap leading-relaxed">{viewJob.job.description || viewJob.job.summary || 'No description provided.'}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}
