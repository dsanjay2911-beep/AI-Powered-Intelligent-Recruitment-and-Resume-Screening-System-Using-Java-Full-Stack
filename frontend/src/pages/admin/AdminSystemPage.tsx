import { FormEvent, useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DetailModal } from '../../components/ui/DetailModal';
import {
  deleteAdminEnquiry,
  fetchAdminActivityLogs,
  fetchAdminEnquiries,
  fetchAdminSettings,
  saveAdminSetting,
  updateEnquiryStatus,
} from '../../services/adminService';

export function AdminEnquiriesPage() {
  const [items, setItems] = useState<Array<{ id: string; fullName: string; email: string; subject: string; message: string; status: string }>>([]);
  const [viewItem, setViewItem] = useState<{ id: string; fullName: string; email: string; subject: string; message: string; status: string } | null>(null);
  const load = () => { fetchAdminEnquiries().then(setItems).catch(() => {}); };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-100">
            {items.length} Enquiries
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Support &amp; Enquiries</h1>
          <p className="mt-1 text-sm text-slate-200">Review, triage, resolve, or remove contact enquiries submitted from the website.</p>
        </div>
      </div>
      <div className="space-y-3">
        {items.map((e) => (
          <Card key={e.id} className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-navy">{e.subject}</h3>
                <p className="text-xs text-slate-500">{e.fullName} ({e.email})</p>
              </div>
              <Badge variant={e.status === 'RESOLVED' ? 'success' : 'warning'}>{e.status}</Badge>
            </div>
            <p className="text-sm text-slate-600">{e.message}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" variant="secondary" onClick={() => setViewItem(e)}><Eye className="h-3.5 w-3.5" /> View</Button>
              <Button size="sm" variant="secondary" onClick={() => void updateEnquiryStatus(e.id, 'IN_REVIEW').then(load)}>Mark In Review</Button>
              <Button size="sm" onClick={() => void updateEnquiryStatus(e.id, 'RESOLVED').then(load)}>Resolve</Button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete enquiry "${e.subject}"?`)) {
                    void deleteAdminEnquiry(e.id).then(load);
                  }
                }}
                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                Delete
              </button>
            </div>
          </Card>
        ))}
      </div>
      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem?.subject || 'Enquiry Details'}
        subtitle={viewItem ? `${viewItem.fullName} · ${viewItem.email}` : undefined}
        badge={viewItem?.status || 'ENQUIRY'}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewItem && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
              <div><dt className="text-slate-500">Sender Name</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.fullName}</dd></div>
              <div><dt className="text-slate-500">Sender Email</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.email}</dd></div>
              <div><dt className="text-slate-500">Status</dt><dd className="mt-0.5 font-semibold text-amber-700">{viewItem.status}</dd></div>
              <div><dt className="text-slate-500">Enquiry ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{viewItem.id}</dd></div>
            </dl>
            <div className="rounded-2xl border border-slate-100 bg-white p-4 text-sm text-slate-700">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Message</p>
              <p className="whitespace-pre-wrap leading-relaxed">{viewItem.message}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminActivityLogsPage() {
  const [logs, setLogs] = useState<Array<{ id: string; actorRole: string; action: string; entityType: string; details: string; createdAt: string }>>([]);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [selected, setSelected] = useState<{ id: string; actorRole: string; action: string; entityType: string; details: string; createdAt: string } | null>(null);
  useEffect(() => { fetchAdminActivityLogs().then(setLogs).catch(() => {}); }, []);

  const filtered = logs.filter((l) => {
    if (roleFilter !== 'ALL' && l.actorRole !== roleFilter) return false;
    if (query.trim()) {
      return `${l.action} ${l.entityType} ${l.details} ${l.actorRole}`.toLowerCase().includes(query.toLowerCase());
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              {filtered.length} Audit Events
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Audit Logs</h1>
            <p className="mt-1 text-sm text-slate-200">Immutable, secret-free audit trail of authorized platform actions.</p>
          </div>
        </div>
      </div>
      <div className="grid gap-3 rounded-xl border border-line bg-white p-3.5 shadow-sm sm:grid-cols-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search action, entity, or details..." className="rounded-lg border border-line px-3 py-2 text-sm sm:col-span-2" />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
          <option value="ALL">All Roles</option>
          <option value="ADMIN">ADMIN</option>
          <option value="RECRUITER">RECRUITER</option>
          <option value="CANDIDATE">CANDIDATE</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs uppercase text-muted">
            <tr><th className="px-4 py-3">Action</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Entity</th><th className="px-4 py-3">Details</th><th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">Inspect</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">{l.action}</td>
                <td className="px-4 py-3"><Badge variant={l.actorRole === 'ADMIN' ? 'indigo' : 'neutral'}>{l.actorRole}</Badge></td>
                <td className="px-4 py-3 text-xs text-muted">{l.entityType}</td>
                <td className="max-w-xs truncate px-4 py-3 text-xs text-muted">{l.details}</td>
                <td className="px-4 py-3 text-xs text-muted">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => setSelected(l)} className="text-xs font-semibold text-enterprise-blue hover:underline">View</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted">No audit events match your filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(selected)}
        title={selected?.action || 'Audit Event Details'}
        subtitle={selected ? `${selected.actorRole} • ${selected.entityType}` : undefined}
        badge="Immutable Audit Log"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Event ID</p>
                <p className="mt-1 font-mono text-xs text-ink">{selected.id}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Timestamp</p>
                <p className="mt-1 text-xs font-semibold text-ink">{new Date(selected.createdAt).toLocaleString()}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Actor Role</p>
                <p className="mt-1 text-xs font-bold text-enterprise-blue">{selected.actorRole}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Entity Type</p>
                <p className="mt-1 text-xs font-semibold text-ink">{selected.entityType}</p>
              </div>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-enterprise-blue">Safe Change Details</p>
              <p className="mt-1 text-sm text-ink">{selected.details}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<Array<{ id: string; key: string; value: string; description: string }>>([]);
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const load = () => { fetchAdminSettings().then(setSettings).catch(() => {}); };
  useEffect(() => { load(); }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;
    await saveAdminSetting({ key: key.trim(), value, description: 'Platform setting' });
    setKey(''); setValue('');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">System Settings</h1>
      <Card>
        <form onSubmit={(e) => void handleSave(e)} className="grid gap-3 sm:grid-cols-3">
          <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="Setting Key" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Setting Value" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <Button type="submit">Save Setting</Button>
        </form>
      </Card>
      <div className="space-y-2">
        {settings.map((s) => (
          <Card key={s.id} className="flex items-center justify-between p-4">
            <span className="font-mono text-sm font-semibold text-navy">{s.key}</span>
            <span className="text-sm text-slate-600">{s.value}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}
