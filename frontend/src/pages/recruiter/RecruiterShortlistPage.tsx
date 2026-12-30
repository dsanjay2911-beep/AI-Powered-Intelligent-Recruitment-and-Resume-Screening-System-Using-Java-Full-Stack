import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, Pencil, Star } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DetailModal } from '../../components/ui/DetailModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { fetchRecruiterApplications, removeShortlist, updateApplicationStatus } from '../../services/applicationService';
import { ApplicationItem, ApplicationStatus } from '../../types/portal';

const SHORTLIST_EDIT_STATUSES: ApplicationStatus[] = [
  'SHORTLISTED',
  'UNDER_REVIEW',
  'INTERVIEW_SCHEDULED',
  'INTERVIEW_COMPLETED',
  'SELECTED',
  'REJECTED',
];

export function RecruiterShortlistPage() {
  const [items, setItems] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewItem, setViewItem] = useState<ApplicationItem | null>(null);
  const [editItem, setEditItem] = useState<ApplicationItem | null>(null);
  const [editStatus, setEditStatus] = useState<ApplicationStatus>('SHORTLISTED');
  const [editReason, setEditReason] = useState('');

  const load = () => {
    setLoading(true);
    fetchRecruiterApplications({ status: 'SHORTLISTED' }).then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100">
            <Star className="h-3.5 w-3.5" /> {items.length} Shortlisted
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Shortlisted Candidates</h1>
          <p className="mt-1 text-sm text-slate-200">Candidates shortlisted after human review, ready for interview scheduling.</p>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading shortlist..." />
      ) : items.length === 0 ? (
        <EmptyState title="No shortlisted candidates" description="Shortlist applicants from Candidate Management or the Recruitment Pipeline." />
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <Card key={a.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-amber-500" />
                  <h3 className="font-bold text-navy">{a.candidateName || 'Candidate'}</h3>
                  <Badge variant="success">SHORTLISTED</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {a.jobTitle} • Reason: {a.shortlistReason || 'Human reviewed'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setViewItem(a)}>
                  <Eye className="h-3.5 w-3.5" /> View
                </Button>
                <Button size="sm" variant="secondary" onClick={() => { setEditItem(a); setEditStatus(a.status); setEditReason(a.shortlistReason || ''); }}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Link to="/recruiter/interviews">
                  <Button size="sm"><Calendar className="h-3.5 w-3.5" /> Schedule Interview</Button>
                </Link>
                <Button size="sm" variant="ghost" onClick={() => {
                  if (window.confirm(`Remove "${a.candidateName || 'Candidate'}" from shortlist?`)) {
                    void removeShortlist(a.id, 'Removed by recruiter').then(load);
                  }
                }}>Remove</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem?.candidateName || 'Shortlisted Candidate'}
        subtitle={viewItem?.jobTitle}
        badge={viewItem?.status || 'SHORTLISTED'}
        icon={<Star className="h-5 w-5 text-blue-100" />}
      >
        {viewItem && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-slate-500">Candidate</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.candidateName || '—'}</dd></div>
            <div><dt className="text-slate-500">Job Title</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.jobTitle || '—'}</dd></div>
            <div><dt className="text-slate-500">Applied On</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.appliedAt ? new Date(viewItem.appliedAt).toLocaleDateString() : '—'}</dd></div>
            <div><dt className="text-slate-500">Resume</dt><dd className="mt-0.5 font-semibold text-indigo-brand">{viewItem.submittedResumeFileName || '—'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-slate-500">Shortlist Reason</dt><dd className="mt-0.5 text-slate-700">{viewItem.shortlistReason || 'Human reviewed'}</dd></div>
          </dl>
        )}
      </DetailModal>

      <DetailModal
        open={Boolean(editItem)}
        onClose={() => setEditItem(null)}
        title="Edit Shortlisted Candidate"
        subtitle={editItem ? `${editItem.candidateName} · ${editItem.jobTitle}` : undefined}
        badge="EDIT"
        icon={<Pencil className="h-5 w-5 text-blue-100" />}
      >
        {editItem && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateApplicationStatus(editItem.id, editStatus, editReason || `Updated by recruiter to ${editStatus}`);
              setEditItem(null);
              load();
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Status</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ApplicationStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                {SHORTLIST_EDIT_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Review Reason / Note</label>
              <textarea
                rows={3}
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Reason for shortlist or status change..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditItem(null)}>Cancel</Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        )}
      </DetailModal>
    </div>
  );
}
