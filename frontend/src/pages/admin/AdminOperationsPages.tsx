import { useEffect, useState } from 'react';
import { Download, Eye, HeartPulse, Megaphone, Plus } from 'lucide-react';
import {
  createAdminAnnouncement,
  createAdminDepartment,
  createAdminEmploymentType,
  createAdminQualification,
  deleteAdminAnnouncement,
  fetchAdminAnnouncements,
  fetchAdminDepartments,
  fetchAdminEmploymentTypes,
  fetchAdminNotificationsOverview,
  fetchAdminQualifications,
  fetchAdminReportsSummary,
  fetchAdminSystemHealth,
  toggleAdminAnnouncement,
  toggleAdminDepartment,
  toggleAdminEmploymentType,
  toggleAdminQualification,
  updateAdminAnnouncement,
  updateAdminDepartment,
  updateAdminEmploymentType,
  updateAdminQualification,
} from '../../services/adminService';
import { PageHeader } from '../../components/ui/PageHeader';
import { DetailModal } from '../../components/ui/DetailModal';
import { LoadingState } from '../../components/ui/LoadingState';

export function AdminEmploymentTypesPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewItem, setViewItem] = useState<Record<string, unknown> | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const load = () => { fetchAdminEmploymentTypes().then(setRows); };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <PageHeader title="Employment Types" subtitle="Master data for job postings (Full-Time, Internship, Remote, Contract)." />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (editingId) {
            await updateAdminEmploymentType(editingId, { name, code, description });
            setEditingId(null);
          } else {
            await createAdminEmploymentType({ name, code, description });
          }
          setName(''); setCode(''); setDescription('');
          load();
        }}
        className="grid gap-3 rounded-xl border border-line bg-white p-4 shadow-sm md:grid-cols-4"
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Type name *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (e.g. FULL_TIME)" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <button type="submit" className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white"><Plus className="h-4 w-4" /> {editingId ? 'Save' : 'Add'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(''); setCode(''); setDescription(''); }} className="rounded-lg border border-line px-3 text-xs">Cancel</button>}
        </div>
      </form>
      <div className="rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs uppercase text-muted">
            <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Code</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={String(r.id)}>
                <td className="px-4 py-3 font-medium">{String(r.name)}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted">{String(r.code || '—')}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${r.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{r.active ? 'Active' : 'Inactive'}</span></td>
                <td className="flex gap-3 px-4 py-3">
                  <button type="button" onClick={() => setViewItem(r)} className="inline-flex items-center gap-1 text-xs font-medium text-ink hover:underline"><Eye className="h-3.5 w-3.5" /> View</button>
                  <button type="button" onClick={() => { setEditingId(String(r.id)); setName(String(r.name || '')); setCode(String(r.code || '')); setDescription(String(r.description || '')); }} className="text-xs font-medium text-ink hover:underline">Edit</button>
                  <button type="button" onClick={() => toggleAdminEmploymentType(String(r.id)).then(load)} className="text-xs font-medium text-enterprise-blue hover:underline">{r.active ? 'Deactivate' : 'Activate'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={String(viewItem?.name || 'Employment Type Details')}
        subtitle={String(viewItem?.code || '')}
        badge={viewItem?.active ? 'ACTIVE' : 'INACTIVE'}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewItem && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-muted">Name</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewItem.name)}</dd></div>
            <div><dt className="text-muted">Code</dt><dd className="mt-0.5 font-mono font-semibold text-ink">{String(viewItem.code || '—')}</dd></div>
            <div><dt className="text-muted">Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewItem.active ? 'Active' : 'Inactive'}</dd></div>
            <div><dt className="text-muted">ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{String(viewItem.id)}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted">Description</dt><dd className="mt-0.5 text-slate-700">{String(viewItem.description || 'No description provided.')}</dd></div>
          </dl>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminQualificationsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewItem, setViewItem] = useState<Record<string, unknown> | null>(null);
  const [name, setName] = useState('');
  const [level, setLevel] = useState('BACHELOR');
  const [description, setDescription] = useState('');
  const load = () => { fetchAdminQualifications().then(setRows); };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <PageHeader title="Qualification Management" subtitle="Master academic qualifications referenced across candidate profiles and jobs." />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (editingId) {
            await updateAdminQualification(editingId, { name, level, description });
            setEditingId(null);
          } else {
            await createAdminQualification({ name, level, description });
          }
          setName(''); setDescription('');
          load();
        }}
        className="grid gap-3 rounded-xl border border-line bg-white p-4 shadow-sm md:grid-cols-4"
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Qualification name *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-lg border border-line px-3 py-2 text-sm">
          <option value="DIPLOMA">DIPLOMA</option><option value="BACHELOR">BACHELOR</option><option value="MASTER">MASTER</option><option value="DOCTORATE">DOCTORATE</option><option value="CERTIFICATION">CERTIFICATION</option>
        </select>
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <button type="submit" className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white"><Plus className="h-4 w-4" /> {editingId ? 'Save' : 'Add'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(''); setDescription(''); }} className="rounded-lg border border-line px-3 text-xs">Cancel</button>}
        </div>
      </form>
      <div className="rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs uppercase text-muted">
            <tr><th className="px-4 py-3">Qualification</th><th className="px-4 py-3">Level</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={String(r.id)}>
                <td className="px-4 py-3 font-medium">{String(r.name)}</td>
                <td className="px-4 py-3 text-xs text-muted">{String(r.level)}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${r.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{r.active ? 'Active' : 'Inactive'}</span></td>
                <td className="flex gap-3 px-4 py-3">
                  <button type="button" onClick={() => setViewItem(r)} className="inline-flex items-center gap-1 text-xs font-medium text-ink hover:underline"><Eye className="h-3.5 w-3.5" /> View</button>
                  <button type="button" onClick={() => { setEditingId(String(r.id)); setName(String(r.name || '')); setLevel(String(r.level || 'BACHELOR')); setDescription(String(r.description || '')); }} className="text-xs font-medium text-ink hover:underline">Edit</button>
                  <button type="button" onClick={() => toggleAdminQualification(String(r.id)).then(load)} className="text-xs font-medium text-enterprise-blue hover:underline">{r.active ? 'Deactivate' : 'Activate'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={String(viewItem?.name || 'Qualification Details')}
        subtitle={String(viewItem?.level || '')}
        badge={viewItem?.active ? 'ACTIVE' : 'INACTIVE'}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewItem && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-muted">Qualification</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewItem.name)}</dd></div>
            <div><dt className="text-muted">Level</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewItem.level || '—')}</dd></div>
            <div><dt className="text-muted">Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewItem.active ? 'Active' : 'Inactive'}</dd></div>
            <div><dt className="text-muted">ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{String(viewItem.id)}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted">Description</dt><dd className="mt-0.5 text-slate-700">{String(viewItem.description || 'No description provided.')}</dd></div>
          </dl>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminDepartmentsPanel() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const load = () => { fetchAdminDepartments().then(setRows); };
  useEffect(() => { load(); }, []);

  return (
    <div className="mt-6 space-y-3 rounded-xl border border-line bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-ink">Departments Master</h3>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (editingId) {
            await updateAdminDepartment(editingId, { name, code, description });
            setEditingId(null);
          } else {
            await createAdminDepartment({ name, code, description });
          }
          setName(''); setCode(''); setDescription('');
          load();
        }}
        className="grid gap-3 md:grid-cols-4"
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Department name *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (e.g. ENG)" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white">{editingId ? 'Save' : 'Add Department'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setName(''); setCode(''); setDescription(''); }} className="rounded-lg border border-line px-3 text-xs">Cancel</button>}
        </div>
      </form>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((d) => (
          <div key={String(d.id)} className="flex items-center justify-between rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm">
            <div><p className="font-medium text-ink">{String(d.name)}</p><p className="text-xs text-muted">{String(d.code || '')}</p></div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditingId(String(d.id)); setName(String(d.name || '')); setCode(String(d.code || '')); setDescription(String(d.description || '')); }} className="text-xs font-medium text-ink hover:underline">Edit</button>
              <button type="button" onClick={() => toggleAdminDepartment(String(d.id)).then(load)} className="text-xs font-medium text-enterprise-blue">{d.active ? 'Active' : 'Inactive'}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminNotificationsOverviewPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [viewItem, setViewItem] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { fetchAdminNotificationsOverview().then(setRows).finally(() => setLoading(false)); }, []);
  if (loading) return <LoadingState message="Loading notification history..." />;

  return (
    <div className="space-y-4">
      <PageHeader title="Notification Management" subtitle="Recent platform notifications dispatched across Candidate, Recruiter and Admin accounts." />
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs uppercase text-muted">
            <tr><th className="px-4 py-3">Recipient</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Title</th><th className="px-4 py-3">Read</th><th className="px-4 py-3">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((n) => (
              <tr key={String(n.id)}>
                <td className="px-4 py-3"><p className="font-medium">{String(n.recipientName)}</p><p className="text-xs text-muted">{String(n.recipientRole)}</p></td>
                <td className="px-4 py-3 text-xs">{String(n.type)}</td>
                <td className="px-4 py-3"><p className="font-medium text-ink">{String(n.title)}</p><p className="text-xs text-muted">{String(n.message)}</p></td>
                <td className="px-4 py-3 text-xs">{n.read ? 'Read' : 'Unread'}</td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => setViewItem(n)} className="inline-flex items-center gap-1 rounded border border-line px-2.5 py-1 text-xs font-medium text-ink hover:bg-slate-50"><Eye className="h-3.5 w-3.5" /> View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={String(viewItem?.title || 'Notification Details')}
        subtitle={viewItem ? `${String(viewItem.recipientName)} (${String(viewItem.recipientRole)})` : undefined}
        badge={String(viewItem?.type || 'NOTIFICATION')}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewItem && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
              <div><dt className="text-muted">Recipient</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewItem.recipientName)}</dd></div>
              <div><dt className="text-muted">Role</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewItem.recipientRole)}</dd></div>
              <div><dt className="text-muted">Type</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewItem.type)}</dd></div>
              <div><dt className="text-muted">Read Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewItem.read ? 'Read' : 'Unread'}</dd></div>
            </dl>
            <div className="rounded-2xl border border-slate-100 bg-white p-4 text-sm text-slate-700">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Message</p>
              <p className="leading-relaxed">{String(viewItem.message)}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminAnnouncementsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewItem, setViewItem] = useState<Record<string, unknown> | null>(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('ALL');
  const [priority, setPriority] = useState('NORMAL');
  const load = () => { fetchAdminAnnouncements().then(setRows); };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5">
      <PageHeader title="Announcements" subtitle="Publish, edit, toggle or remove role-targeted notices visible inside Recruiter and Candidate portals." />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const payload = { title, message, targetRoles: [target], priority, published: true };
          if (editingId) {
            await updateAdminAnnouncement(editingId, payload);
            setEditingId(null);
          } else {
            await createAdminAnnouncement(payload);
          }
          setTitle(''); setMessage('');
          load();
        }}
        className="space-y-3 rounded-xl border border-line bg-white p-5 shadow-sm"
      >
        <div className="grid gap-3 md:grid-cols-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title *" className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-1" required />
          <select value={target} onChange={(e) => setTarget(e.target.value)} className="rounded-lg border border-line px-3 py-2 text-sm">
            <option value="ALL">All Roles</option><option value="RECRUITER">Recruiters Only</option><option value="CANDIDATE">Candidates Only</option>
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-lg border border-line px-3 py-2 text-sm">
            <option value="NORMAL">Normal</option><option value="HIGH">High</option><option value="URGENT">Urgent</option>
          </select>
        </div>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Announcement message *" rows={2} className="w-full rounded-lg border border-line px-3 py-2 text-sm" required />
        <div className="flex gap-2">
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white">
            <Megaphone className="h-4 w-4" /> {editingId ? 'Save Changes' : 'Publish Announcement'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setTitle(''); setMessage(''); }} className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink">
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="space-y-3">
        {rows.map((a) => (
          <div key={String(a.id)} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-white p-4 shadow-sm">
            <div>
              <h3 className="font-semibold text-ink">{String(a.title)}</h3>
              <p className="mt-1 text-sm text-muted">{String(a.message)}</p>
              <p className="mt-2 text-xs text-muted">Target: {((a.targetRoles as string[]) || []).join(', ')} · Priority: {String(a.priority)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setViewItem(a)}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" /> View
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(String(a.id));
                  setTitle(String(a.title));
                  setMessage(String(a.message));
                  setTarget(((a.targetRoles as string[]) || ['ALL'])[0] || 'ALL');
                  setPriority(String(a.priority || 'NORMAL'));
                }}
                className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-slate-50"
              >
                Edit
              </button>
              <button type="button" onClick={() => toggleAdminAnnouncement(String(a.id)).then(load)} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${a.published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {a.published ? 'Published (Hide)' : 'Hidden (Publish)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete announcement "${String(a.title)}"?`)) {
                    deleteAdminAnnouncement(String(a.id)).then(load);
                  }
                }}
                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={String(viewItem?.title || 'Announcement Details')}
        subtitle={viewItem ? `Target: ${((viewItem.targetRoles as string[]) || []).join(', ')}` : undefined}
        badge={String(viewItem?.priority || 'NORMAL')}
        icon={<Megaphone className="h-5 w-5 text-blue-100" />}
      >
        {viewItem && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
              <div><dt className="text-muted">Target Roles</dt><dd className="mt-0.5 font-semibold text-ink">{((viewItem.targetRoles as string[]) || []).join(', ') || 'ALL'}</dd></div>
              <div><dt className="text-muted">Priority</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewItem.priority || 'NORMAL')}</dd></div>
              <div><dt className="text-muted">Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewItem.published ? 'Published' : 'Hidden'}</dd></div>
              <div><dt className="text-muted">ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{String(viewItem.id)}</dd></div>
            </dl>
            <div className="rounded-2xl border border-slate-100 bg-white p-4 text-sm text-slate-700">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Message</p>
              <p className="whitespace-pre-wrap leading-relaxed">{String(viewItem.message)}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminReportsPage() {
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { fetchAdminReportsSummary().then(setSummary); }, []);
  if (!summary) return <LoadingState message="Generating live platform summary..." />;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `talentiq-admin-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Exports"
        subtitle="Export live MongoDB recruitment and governance summary snapshots."
        actions={
          <button type="button" onClick={exportJson} className="inline-flex items-center gap-2 rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Download className="h-4 w-4" /> Export JSON Report
          </button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(summary).filter(([k]) => k !== 'generatedAt').map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-white p-4 shadow-sm">
            <p className="text-xs uppercase text-muted">{k}</p>
            <p className="mt-1 text-2xl font-bold text-ink">{String(v)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSystemHealthPage() {
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);
  const load = () => { fetchAdminSystemHealth().then(setHealth); };
  useEffect(() => { load(); }, []);
  if (!health) return <LoadingState message="Checking live service health..." />;

  return (
    <div className="space-y-5">
      <PageHeader title="System Health" subtitle="Live Spring Boot, MongoDB and Python FastAPI connectivity probes." />
      <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <HeartPulse className="h-5 w-5 text-emerald-600" />
          <span className="text-base font-semibold text-ink">Overall Status: {String(health.status ?? 'UNKNOWN')}</span>
        </div>
        <pre className="max-h-96 overflow-auto rounded-lg bg-slate-50 p-4 text-xs text-slate-700">
          {JSON.stringify(health, null, 2)}
        </pre>
      </div>
    </div>
  );
}
