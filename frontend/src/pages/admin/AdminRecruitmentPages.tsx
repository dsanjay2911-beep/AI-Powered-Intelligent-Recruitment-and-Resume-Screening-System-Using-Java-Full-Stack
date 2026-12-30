import { useEffect, useState } from 'react';
import { Eye, Pencil, Plus, X } from 'lucide-react';
import {
  createAdminJob,
  fetchAdminApplications,
  fetchAdminInterviewFeedback,
  fetchAdminInterviews,
  fetchAdminJobs,
  fetchAdminOffers,
  fetchAdminResumes,
  updateAdminApplicationStatus,
  updateAdminInterviewStatus,
  updateAdminJob,
  updateAdminJobStatus,
  updateAdminOfferStatus,
  withdrawAdminOffer,
} from '../../services/adminService';
import { PageHeader } from '../../components/ui/PageHeader';
import { DetailModal } from '../../components/ui/DetailModal';
import { LoadingState } from '../../components/ui/LoadingState';

const APP_STATUSES = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'INTERVIEW_COMPLETED',
  'SELECTED',
  'REJECTED',
  'WITHDRAWN',
];

export function AdminJobsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [viewJob, setViewJob] = useState<Record<string, unknown> | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    companyName: '',
    categoryName: 'Software Development',
    location: 'Chennai',
    employmentType: 'FULL_TIME',
    vacancies: 1,
    status: 'PUBLISHED',
    description: '',
    requiredSkills: '',
  });

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const load = () => {
    setLoading(true);
    fetchAdminJobs().then(setRows).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
    };
    if (editingId) {
      await updateAdminJob(editingId, payload);
      showNotice('Job updated in MongoDB.');
    } else {
      await createAdminJob(payload);
      showNotice('Job created and saved to MongoDB.');
    }
    setShowForm(false);
    setEditingId(null);
    load();
  };

  if (loading) return <LoadingState message="Loading jobs..." />;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Job Management"
        subtitle="Add, view, edit, and change publication statuses for jobs across the platform."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm({
                title: '',
                companyName: '',
                categoryName: 'Software Development',
                location: 'Chennai',
                employmentType: 'FULL_TIME',
                vacancies: 1,
                status: 'PUBLISHED',
                description: '',
                requiredSkills: '',
              });
              setShowForm(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-enterprise-blue px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Job
          </button>
        }
      />

      {toast && <div className="rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{toast}</div>}

      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Recruiter</th>
              <th className="px-4 py-3">Applications</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((j) => (
              <tr key={String(j.id)} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{String(j.title)}</p>
                  <p className="text-xs text-muted">{String(j.companyName)} · {String(j.location)}</p>
                </td>
                <td className="px-4 py-3 text-muted">{String(j.categoryName || '—')}</td>
                <td className="px-4 py-3 text-muted">{String(j.recruiterName)}</td>
                <td className="px-4 py-3 font-medium">{String(j.applicationsCount ?? 0)}</td>
                <td className="px-4 py-3">
                  <select
                    value={String(j.status)}
                    onChange={(e) => updateAdminJobStatus(String(j.id), e.target.value).then(() => { showNotice('Job status updated.'); load(); })}
                    className="rounded border border-line bg-white px-2 py-1 text-xs font-medium"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setViewJob(j)} className="text-slate-600 hover:text-enterprise-blue" title="View job">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(String(j.id));
                        setForm({
                          title: String(j.title || ''),
                          companyName: String(j.companyName || ''),
                          categoryName: String(j.categoryName || 'Software Development'),
                          location: String(j.location || ''),
                          employmentType: String(j.employmentType || 'FULL_TIME'),
                          vacancies: Number(j.vacancies || 1),
                          status: String(j.status || 'PUBLISHED'),
                          description: String(j.description || ''),
                          requiredSkills: Array.isArray(j.requiredSkills) ? (j.requiredSkills as string[]).join(', ') : '',
                        });
                        setShowForm(true);
                      }}
                      className="text-slate-600 hover:text-enterprise-blue"
                      title="Edit job"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Job Premium Popup */}
      <DetailModal
        open={Boolean(viewJob)}
        title={viewJob ? String(viewJob.title) : 'Job Details'}
        subtitle={viewJob ? `${String(viewJob.companyName)} • ${String(viewJob.location)} • ${String(viewJob.employmentType)}` : undefined}
        badge={viewJob ? String(viewJob.status) : undefined}
        onClose={() => setViewJob(null)}
      >
        {viewJob && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Category</p>
                <p className="mt-1 text-xs font-semibold text-ink">{String(viewJob.categoryName || '—')}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Vacancies</p>
                <p className="mt-1 text-xs font-semibold text-ink">{String(viewJob.vacancies ?? 1)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Applications</p>
                <p className="mt-1 text-xs font-bold text-enterprise-blue">{String(viewJob.applicationsCount ?? 0)}</p>
              </div>
            </div>
            {Boolean(viewJob.description) && (
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Description</p>
                <p className="mt-1.5 whitespace-pre-line text-sm text-slate-700">{String(viewJob.description)}</p>
              </div>
            )}
            {Array.isArray(viewJob.requiredSkills) && (viewJob.requiredSkills as string[]).length > 0 && (
              <div className="rounded-xl border border-purple-100 bg-purple-50/40 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ai-purple">Required Skills</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(viewJob.requiredSkills as string[]).map((s) => (
                    <span key={s} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-ai-purple ring-1 ring-purple-200">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DetailModal>

      {/* Add / Edit Job Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form onSubmit={(e) => void handleSave(e)} className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink">{editingId ? 'Edit Job' : 'Add New Job'}</h3>
              <button type="button" onClick={() => setShowForm(false)}><X className="h-5 w-5 text-muted" /></button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Job title *" className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2" required />
              <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="Company name *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
              <input value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })} placeholder="Category" className="rounded-lg border border-line px-3 py-2 text-sm" />
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
              <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="rounded-lg border border-line px-3 py-2 text-sm">
                <option value="FULL_TIME">FULL_TIME</option>
                <option value="PART_TIME">PART_TIME</option>
                <option value="INTERNSHIP">INTERNSHIP</option>
                <option value="CONTRACT">CONTRACT</option>
                <option value="REMOTE">REMOTE</option>
              </select>
              <input type="number" min={1} value={form.vacancies} onChange={(e) => setForm({ ...form, vacancies: Number(e.target.value) })} placeholder="Vacancies" className="rounded-lg border border-line px-3 py-2 text-sm" />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-lg border border-line px-3 py-2 text-sm">
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
              <input value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="Required skills (comma-separated)" className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2" />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Job description" rows={3} className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2" />
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-line px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-semibold text-white">{editingId ? 'Save Changes' : 'Create Job'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminApplicationsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const load = () => { fetchAdminApplications().then(setRows).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);
  if (loading) return <LoadingState message="Loading applications..." />;

  const filtered = statusFilter === 'ALL' ? rows : rows.filter((a) => a.status === statusFilter);

  return (
    <div className="space-y-4">
      <PageHeader title="Application Management" subtitle="Review, inspect details, update statuses, or reject applications synchronized across portals." />
      {toast && <div className="rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{toast}</div>}
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
        <option value="ALL">All Statuses</option>
        {APP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Candidate</th>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Recruiter</th>
              <th className="px-4 py-3">Resume</th>
              <th className="px-4 py-3">Status (Editable)</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((a) => (
              <tr key={String(a.id)} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{String(a.candidateName)}</p>
                  <p className="text-xs text-muted">{String(a.candidateEmail)}</p>
                </td>
                <td className="px-4 py-3">{String(a.jobTitle)} <span className="text-xs text-muted">({String(a.companyName)})</span></td>
                <td className="px-4 py-3 text-muted">{String(a.recruiterName)}</td>
                <td className="px-4 py-3 text-xs">{a.hasResume ? 'Attached' : 'None'}</td>
                <td className="px-4 py-3">
                  <select
                    value={String(a.status)}
                    onChange={(e) =>
                      updateAdminApplicationStatus(String(a.id), e.target.value).then(() => {
                        setToast('Application status updated and candidate notified.');
                        window.setTimeout(() => setToast(null), 3000);
                        load();
                      })
                    }
                    className="rounded border border-line bg-white px-2 py-1 text-xs font-medium text-enterprise-blue"
                  >
                    {APP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setSelected(a)} className="inline-flex items-center gap-1 rounded border border-line bg-white px-2 py-1 text-xs hover:bg-slate-50">
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                    {a.status !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Mark application for "${String(a.candidateName)}" as REJECTED?`)) {
                            void updateAdminApplicationStatus(String(a.id), 'REJECTED').then(load);
                          }
                        }}
                        className="rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(selected)}
        title={selected ? String(selected.candidateName) : 'Application Record'}
        subtitle={selected ? `${String(selected.jobTitle)} • ${String(selected.companyName)}` : undefined}
        badge={selected ? String(selected.status) : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Application ID</p>
              <p className="mt-1 font-mono text-xs text-ink">{String(selected.id)}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Candidate Email</p>
              <p className="mt-1 text-xs font-semibold text-ink">{String(selected.candidateEmail)}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Assigned Recruiter</p>
              <p className="mt-1 text-xs font-semibold text-ink">{String(selected.recruiterName)}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Applied At</p>
              <p className="mt-1 text-xs font-semibold text-ink">{selected.appliedAt ? new Date(String(selected.appliedAt)).toLocaleString() : '—'}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminResumesPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [viewResume, setViewResume] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { fetchAdminResumes().then(setRows).finally(() => setLoading(false)); }, []);
  if (loading) return <LoadingState message="Loading resume repository..." />;

  return (
    <div className="space-y-4">
      <PageHeader title="Resume Management" subtitle="Metadata and AI processing status for uploaded resumes (raw files remain private)." />
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">File Name</th>
              <th className="px-4 py-3">Candidate</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Size</th>
              <th className="px-4 py-3">Processing Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={String(r.id)} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-ink">{String(r.originalFileName)}</td>
                <td className="px-4 py-3 text-muted">{String(r.ownerName)} ({String(r.ownerEmail)})</td>
                <td className="px-4 py-3 uppercase text-xs">{String(r.fileExtension)}</td>
                <td className="px-4 py-3 text-xs text-muted">{Math.round(Number(r.fileSizeBytes || 0) / 1024)} KB</td>
                <td className="px-4 py-3"><span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-ai-purple">{String(r.processingStatus)}</span></td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => setViewResume(r)} className="inline-flex items-center gap-1 rounded border border-line px-2.5 py-1 text-xs font-medium text-ink hover:bg-slate-50">
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(viewResume)}
        onClose={() => setViewResume(null)}
        title={String(viewResume?.originalFileName || 'Resume Details')}
        subtitle={viewResume ? `${String(viewResume.ownerName)} · ${String(viewResume.ownerEmail)}` : undefined}
        badge={String(viewResume?.processingStatus || 'RESUME')}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewResume && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-muted">Original File Name</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewResume.originalFileName)}</dd></div>
            <div><dt className="text-muted">File Format</dt><dd className="mt-0.5 font-semibold uppercase text-ink">{String(viewResume.fileExtension)}</dd></div>
            <div><dt className="text-muted">File Size</dt><dd className="mt-0.5 font-semibold text-ink">{Math.round(Number(viewResume.fileSizeBytes || 0) / 1024)} KB</dd></div>
            <div><dt className="text-muted">Default Resume</dt><dd className="mt-0.5 font-semibold text-ink">{viewResume.isDefault ? 'Yes' : 'No'}</dd></div>
            <div><dt className="text-muted">Candidate Name</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewResume.ownerName)}</dd></div>
            <div><dt className="text-muted">Candidate Email</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewResume.ownerEmail)}</dd></div>
            <div><dt className="text-muted">AI Processing Status</dt><dd className="mt-0.5 font-semibold text-ai-purple">{String(viewResume.processingStatus)}</dd></div>
            <div><dt className="text-muted">Uploaded At</dt><dd className="mt-0.5 font-semibold text-ink">{viewResume.createdAt ? new Date(String(viewResume.createdAt)).toLocaleString() : '—'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted">Resume ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{String(viewResume.id)}</dd></div>
          </dl>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminPipelinePage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const load = () => { fetchAdminApplications().then(setRows).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);
  if (loading) return <LoadingState message="Loading recruitment pipeline..." />;

  const stages = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED', 'SELECTED', 'REJECTED'];

  return (
    <div className="space-y-4">
      <PageHeader title="Recruitment Pipeline" subtitle="Move candidates between stages — updates sync immediately with MongoDB, Recruiter & Candidate portals." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stages.map((stage) => {
          const items = rows.filter((r) => r.status === stage);
          return (
            <div key={stage} className="rounded-xl border border-line bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-ink">{stage.replace(/_/g, ' ')}</h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-ink">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.slice(0, 8).map((item) => (
                  <div key={String(item.id)} className="space-y-1.5 rounded-lg border border-line bg-slate-50 p-2.5 text-xs">
                    <p className="font-semibold text-ink">{String(item.candidateName)}</p>
                    <p className="text-muted">{String(item.jobTitle)}</p>
                    <select
                      value={String(item.status)}
                      onChange={(e) => updateAdminApplicationStatus(String(item.id), e.target.value).then(load)}
                      className="w-full rounded border border-line bg-white px-2 py-1 text-[11px]"
                    >
                      {APP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
                {items.length === 0 && <p className="py-4 text-center text-xs text-muted">No applications in this stage.</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminInterviewsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [viewIv, setViewIv] = useState<Record<string, unknown> | null>(null);
  const load = () => { fetchAdminInterviews().then(setRows).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);
  if (loading) return <LoadingState message="Loading interviews..." />;

  return (
    <div className="space-y-4">
      <PageHeader title="Interview Management" subtitle="Monitor and update statuses for all scheduled, completed, and cancelled interviews." />
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Interview</th>
              <th className="px-4 py-3">Candidate</th>
              <th className="px-4 py-3">Recruiter</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Status (Editable)</th>
              <th className="px-4 py-3">Feedback</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((iv) => (
              <tr key={String(iv.id)} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{String(iv.title)}</p>
                  <p className="text-xs text-muted">{String(iv.jobTitle)}</p>
                </td>
                <td className="px-4 py-3">{String(iv.candidateName)}</td>
                <td className="px-4 py-3 text-muted">{String(iv.recruiterName)}</td>
                <td className="px-4 py-3 text-xs">{String(iv.mode)}</td>
                <td className="px-4 py-3">
                  <select
                    value={String(iv.status)}
                    onChange={(e) => updateAdminInterviewStatus(String(iv.id), e.target.value).then(load)}
                    className="rounded border border-line bg-white px-2 py-1 text-xs font-medium"
                  >
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="RESCHEDULED">RESCHEDULED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-xs">{iv.hasFeedback ? 'Submitted' : 'Pending'}</td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => setViewIv(iv)} className="inline-flex items-center gap-1 rounded border border-line px-2.5 py-1 text-xs font-medium text-ink hover:bg-slate-50">
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(viewIv)}
        onClose={() => setViewIv(null)}
        title={String(viewIv?.title || 'Interview Details')}
        subtitle={viewIv ? `${String(viewIv.jobTitle)} · ${String(viewIv.candidateName)}` : undefined}
        badge={String(viewIv?.status || 'INTERVIEW')}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewIv && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-muted">Interview Title</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewIv.title)}</dd></div>
            <div><dt className="text-muted">Job Position</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewIv.jobTitle)}</dd></div>
            <div><dt className="text-muted">Candidate</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewIv.candidateName)}</dd></div>
            <div><dt className="text-muted">Recruiter</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewIv.recruiterName)}</dd></div>
            <div><dt className="text-muted">Mode</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewIv.mode)}</dd></div>
            <div><dt className="text-muted">Duration</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewIv.durationMinutes ?? 45)} minutes</dd></div>
            <div><dt className="text-muted">Scheduled At</dt><dd className="mt-0.5 font-semibold text-ink">{viewIv.scheduledAt ? new Date(String(viewIv.scheduledAt)).toLocaleString() : '—'}</dd></div>
            <div><dt className="text-muted">Feedback Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewIv.hasFeedback ? 'Submitted' : 'Pending'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted">Interview ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{String(viewIv.id)}</dd></div>
          </dl>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminInterviewFeedbackPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [viewFb, setViewFb] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { fetchAdminInterviewFeedback().then(setRows).finally(() => setLoading(false)); }, []);
  if (loading) return <LoadingState message="Loading interview feedback..." />;

  return (
    <div className="space-y-4">
      <PageHeader title="Interview Feedback" subtitle="Structured human-reviewed interview evaluations submitted by recruiters." />
      {rows.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-8 text-center text-sm text-muted">No interview feedback submitted yet.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((f) => (
            <div key={String(f.interviewId)} className="rounded-xl border border-line bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-ink">{String(f.candidateName)}</h3>
                  <p className="text-xs text-muted">{String(f.jobTitle)} · {String(f.interviewTitle)}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  {String(f.recommendation || 'REVIEWED')}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded bg-slate-50 p-2"><p className="text-muted">Tech</p><p className="font-bold">{String(f.technicalKnowledge ?? '-')}/5</p></div>
                <div className="rounded bg-slate-50 p-2"><p className="text-muted">Problem</p><p className="font-bold">{String(f.problemSolving ?? '-')}/5</p></div>
                <div className="rounded bg-slate-50 p-2"><p className="text-muted">Comm.</p><p className="font-bold">{String(f.communication ?? '-')}/5</p></div>
                <div className="rounded bg-slate-50 p-2"><p className="text-muted">Exp.</p><p className="font-bold">{String(f.relevantExperience ?? '-')}/5</p></div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                {Boolean(f.strengths) ? <p className="truncate text-xs text-muted"><strong className="text-ink">Strengths:</strong> {String(f.strengths)}</p> : <span />}
                <button type="button" onClick={() => setViewFb(f)} className="inline-flex shrink-0 items-center gap-1 rounded border border-line px-2.5 py-1 text-xs font-medium text-ink hover:bg-slate-50">
                  <Eye className="h-3.5 w-3.5" /> View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <DetailModal
        open={Boolean(viewFb)}
        onClose={() => setViewFb(null)}
        title={String(viewFb?.candidateName || 'Feedback Details')}
        subtitle={viewFb ? `${String(viewFb.jobTitle)} · ${String(viewFb.interviewTitle)}` : undefined}
        badge={String(viewFb?.recommendation || 'REVIEWED')}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewFb && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-center text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-muted">Technical</p><p className="mt-1 text-base font-bold text-ink">{String(viewFb.technicalKnowledge ?? '-')}/5</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-muted">Problem Solving</p><p className="mt-1 text-base font-bold text-ink">{String(viewFb.problemSolving ?? '-')}/5</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-muted">Communication</p><p className="mt-1 text-base font-bold text-ink">{String(viewFb.communication ?? '-')}/5</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-muted">Experience</p><p className="mt-1 text-base font-bold text-ink">{String(viewFb.relevantExperience ?? '-')}/5</p></div>
            </div>
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs">
              <p><strong className="text-ink">Strengths:</strong> {String(viewFb.strengths || '—')}</p>
              <p><strong className="text-ink">Areas of Improvement:</strong> {String(viewFb.improvements || '—')}</p>
              <p><strong className="text-ink">Comments:</strong> {String(viewFb.comments || '—')}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminOffersPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [viewOffer, setViewOffer] = useState<Record<string, unknown> | null>(null);
  const load = () => { setLoading(true); fetchAdminOffers().then(setRows).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);
  if (loading) return <LoadingState message="Loading offers..." />;

  return (
    <div className="space-y-4">
      <PageHeader title="Offer Management" subtitle="Human-reviewed job offers — update statuses or withdraw offers safely." />
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Role / Company</th>
              <th className="px-4 py-3">Candidate</th>
              <th className="px-4 py-3">Recruiter</th>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Joining Date</th>
              <th className="px-4 py-3">Status (Editable)</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((o) => (
              <tr key={String(o.id)} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{String(o.roleTitle)}</p>
                  <p className="text-xs text-muted">{String(o.companyName)}</p>
                </td>
                <td className="px-4 py-3">{String(o.candidateName)}</td>
                <td className="px-4 py-3 text-muted">{String(o.recruiterName)}</td>
                <td className="px-4 py-3 text-xs">{String(o.compensationPackage)}</td>
                <td className="px-4 py-3 text-xs text-muted">{String(o.joiningDate || '—')}</td>
                <td className="px-4 py-3">
                  <select
                    value={String(o.status)}
                    onChange={(e) => updateAdminOfferStatus(String(o.id), e.target.value).then(load)}
                    className="rounded border border-line bg-white px-2 py-1 text-xs font-medium"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="SENT">SENT</option>
                    <option value="ACCEPTED">ACCEPTED</option>
                    <option value="DECLINED">DECLINED</option>
                    <option value="WITHDRAWN">WITHDRAWN</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewOffer(o)}
                      className="inline-flex items-center gap-1 rounded border border-line px-2.5 py-1 text-xs font-medium text-ink hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                    {o.status !== 'WITHDRAWN' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Withdraw offer for "${String(o.roleTitle)}"?`)) {
                            withdrawAdminOffer(String(o.id)).then(load);
                          }
                        }}
                        className="rounded bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted">No offers recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(viewOffer)}
        onClose={() => setViewOffer(null)}
        title={String(viewOffer?.roleTitle || 'Offer Details')}
        subtitle={viewOffer ? `${String(viewOffer.companyName)} · ${String(viewOffer.candidateName)}` : undefined}
        badge={String(viewOffer?.status || 'OFFER')}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewOffer && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-muted">Role Title</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOffer.roleTitle)}</dd></div>
            <div><dt className="text-muted">Company</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOffer.companyName)}</dd></div>
            <div><dt className="text-muted">Candidate</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOffer.candidateName)}</dd></div>
            <div><dt className="text-muted">Recruiter</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOffer.recruiterName)}</dd></div>
            <div><dt className="text-muted">Compensation Package</dt><dd className="mt-0.5 font-semibold text-emerald-700">{String(viewOffer.compensationPackage)}</dd></div>
            <div><dt className="text-muted">Joining Date</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOffer.joiningDate || '—')}</dd></div>
            <div><dt className="text-muted">Offer Status</dt><dd className="mt-0.5 font-semibold text-enterprise-blue">{String(viewOffer.status)}</dd></div>
            <div><dt className="text-muted">Offer ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{String(viewOffer.id)}</dd></div>
          </dl>
        )}
      </DetailModal>
    </div>
  );
}
