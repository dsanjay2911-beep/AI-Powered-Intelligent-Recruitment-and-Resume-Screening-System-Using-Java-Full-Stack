import { useEffect, useState } from 'react';
import { Download, Eye, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DetailModal } from '../../components/ui/DetailModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import {
  fetchRecruiterApplications,
  updateApplicationStatus,
} from '../../services/applicationService';
import { downloadResumeBlob } from '../../services/resumeService';
import { ApplicationItem, ApplicationStatus } from '../../types/portal';
import { formatShortDate } from '../../utils/formatters';

const ALL_STATUSES: ApplicationStatus[] = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'INTERVIEW_COMPLETED',
  'SELECTED',
  'REJECTED',
];

export function RecruiterCandidatesPage() {
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [toast, setToast] = useState<string | null>(null);
  const [selected, setSelected] = useState<ApplicationItem | null>(null);
  const [editTarget, setEditTarget] = useState<ApplicationItem | null>(null);
  const [editStatus, setEditStatus] = useState<ApplicationStatus>('UNDER_REVIEW');
  const [editReason, setEditReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchRecruiterApplications()
      .then(setApps)
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (app: ApplicationItem, nextStatus: ApplicationStatus) => {
    setError(null);
    try {
      await updateApplicationStatus(app.id, nextStatus, `Updated to ${nextStatus.replace(/_/g, ' ')} by Recruiter`);
      setToast(`${app.candidateName || 'Candidate'} status updated to ${nextStatus.replace(/_/g, ' ')}.`);
      window.setTimeout(() => setToast(null), 3000);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleDownload = async (resumeId: string, filename: string) => {
    try {
      const blob = await downloadResumeBlob(resumeId, 'download');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename; a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const filtered = apps.filter((a) => {
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    return `${a.candidateName || ''} ${a.jobTitle} ${a.status}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              {filtered.length} Applicants
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Candidate Management</h1>
            <p className="mt-1 text-sm text-slate-200">View full candidate details, download resumes, update any status, or reject applications.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur"
            >
              <option className="text-ink" value="ALL">All Statuses</option>
              {ALL_STATUSES.map((s) => (
                <option className="text-ink" key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
            </select>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate or job..."
              className="rounded-xl border border-white/20 bg-white px-3 py-2 text-xs text-ink"
            />
          </div>
        </div>
      </div>

      {toast && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{toast}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading applicants..." />
      ) : filtered.length === 0 ? (
        <EmptyState title="No applicants found" description="Applications for published jobs will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Job</th>
                <th className="px-4 py-3">Applied</th>
                <th className="px-4 py-3">Status (Editable)</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-ink">{a.candidateName || 'Candidate'}</td>
                  <td className="px-4 py-3 text-xs text-muted">{a.jobTitle}</td>
                  <td className="px-4 py-3 text-xs text-muted">{formatShortDate(a.appliedAt)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status}
                      onChange={(e) => void handleStatusChange(a, e.target.value as ApplicationStatus)}
                      className="rounded-lg border border-enterprise-blue/40 bg-blue-50/50 px-2.5 py-1 text-xs font-semibold text-enterprise-blue"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                      ))}
                      {a.status === 'WITHDRAWN' && <option value="WITHDRAWN">WITHDRAWN</option>}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelected(a)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-medium text-ink hover:bg-slate-50"
                        title="View details"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditTarget(a);
                          setEditStatus(a.status);
                          setEditReason(a.shortlistReason || a.finalDecisionReason || '');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-medium text-enterprise-blue hover:bg-blue-50"
                        title="Edit application"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDownload(a.submittedResumeId, a.submittedResumeFileName)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-medium text-ink hover:bg-slate-50"
                        title="Download resume"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      {a.status !== 'REJECTED' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Mark application for "${a.candidateName || 'Candidate'}" as REJECTED?`)) {
                              void handleStatusChange(a, 'REJECTED');
                            }
                          }}
                          className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                          title="Reject application"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Candidate Application Premium Popup */}
      <DetailModal
        open={Boolean(selected)}
        title={selected?.candidateName || 'Candidate Application'}
        subtitle={selected?.jobTitle}
        badge={selected ? selected.status.replace(/_/g, ' ') : undefined}
        onClose={() => setSelected(null)}
        footer={
          selected && (
            <Button size="sm" onClick={() => void handleDownload(selected.submittedResumeId, selected.submittedResumeFileName)}>
              <Download className="h-3.5 w-3.5" /> Download Resume
            </Button>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Applied Date</p>
                <p className="mt-1 text-xs font-semibold text-ink">{formatShortDate(selected.appliedAt)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Resume File</p>
                <p className="mt-1 truncate text-xs font-semibold text-ink">{selected.submittedResumeFileName}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 sm:col-span-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Current Status</p>
                <div className="mt-1.5">
                  <Badge variant="indigo">{selected.status.replace(/_/g, ' ')}</Badge>
                </div>
              </div>
            </div>
            {selected.coverLetter && (
              <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-enterprise-blue">Cover Letter</p>
                <p className="mt-1.5 whitespace-pre-line text-sm text-slate-700">{selected.coverLetter}</p>
              </div>
            )}
          </div>
        )}
      </DetailModal>

      <DetailModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Candidate Application"
        subtitle={editTarget ? `${editTarget.candidateName} · ${editTarget.jobTitle}` : undefined}
        badge={editTarget?.status || 'EDIT'}
        icon={<Pencil className="h-5 w-5 text-blue-100" />}
      >
        {editTarget && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateApplicationStatus(editTarget.id, editStatus, editReason || `Updated by recruiter to ${editStatus}`);
              setEditTarget(null);
              setToast(`Updated ${editTarget.candidateName} to ${editStatus.replace(/_/g, ' ')}.`);
              window.setTimeout(() => setToast(null), 3500);
              load();
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Application Status</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ApplicationStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Review Reason / Note</label>
              <textarea
                rows={3}
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Enter review note or decision reason..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        )}
      </DetailModal>
    </div>
  );
}
