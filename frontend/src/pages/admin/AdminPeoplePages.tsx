import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Eye, KeyRound, Plus, ShieldCheck, XCircle } from 'lucide-react';
import {
  createAdminOrganization,
  deleteAdminOrganization,
  fetchAdminCandidates,
  fetchAdminOrganizations,
  fetchAdminRecruiters,
  fetchAdminVerifications,
  fetchRolesPermissions,
  resetUserPassword,
  reviewAdminVerification,
  updateAdminOrganization,
  updateAdminOrganizationStatus,
} from '../../services/adminService';
import { getApiErrorMessage } from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { DetailModal } from '../../components/ui/DetailModal';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';

export function AdminCandidatesPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchAdminCandidates().then(setRows).catch(() => setError('Failed to load candidates')).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  if (loading) return <LoadingState message="Loading candidates..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const filtered = rows.filter((r) =>
    `${String(r.fullName)} ${String(r.email)} ${String(r.location)}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <PageHeader title="Candidate Management" subtitle="Registered candidate accounts, profiles, resumes and application counts." />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search candidate name, email, or location..."
        className="w-full max-w-md rounded-lg border border-line bg-white px-3.5 py-2 text-sm focus:border-enterprise-blue focus:outline-none"
      />
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Candidate</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Skills</th>
              <th className="px-4 py-3">Resumes</th>
              <th className="px-4 py-3">Applications</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((r) => (
              <tr key={String(r.id)} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{String(r.fullName)}</p>
                  <p className="text-xs text-muted">{String(r.email)}</p>
                </td>
                <td className="px-4 py-3 text-muted">{String(r.location || '—')}</td>
                <td className="px-4 py-3 text-xs text-muted">
                  {((r.skills as string[]) || []).slice(0, 4).join(', ') || '—'}
                </td>
                <td className="px-4 py-3 font-medium">{String(r.resumesCount ?? 0)}</td>
                <td className="px-4 py-3 font-medium">{String(r.applicationsCount ?? 0)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${r.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {String(r.status)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => setSelected(r)} className="inline-flex items-center gap-1 rounded border border-line bg-white px-2 py-1 text-xs hover:bg-slate-50">
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted">No matching candidates found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <DetailModal
        open={Boolean(selected)}
        title={selected ? String(selected.fullName) : 'Candidate Details'}
        subtitle={selected ? String(selected.email) : undefined}
        badge={selected ? String(selected.status) : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Headline</p>
                <p className="mt-1 text-sm font-semibold text-ink">{String(selected.headline || '—')}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Location</p>
                <p className="mt-1 text-sm font-semibold text-ink">{String(selected.location || '—')}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Mobile</p>
                <p className="mt-1 text-sm font-semibold text-ink">{String(selected.mobile || '—')}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Activity</p>
                <p className="mt-1 text-sm font-semibold text-enterprise-blue">{String(selected.resumesCount ?? 0)} resumes · {String(selected.applicationsCount ?? 0)} applications</p>
              </div>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-enterprise-blue">Declared Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {((selected.skills as string[]) || []).length > 0 ? (
                  ((selected.skills as string[]) || []).map((s) => (
                    <span key={s} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-enterprise-blue ring-1 ring-blue-200">{s}</span>
                  ))
                ) : (
                  <span className="text-xs text-muted">No skills added yet.</span>
                )}
              </div>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminRecruitersPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<Record<string, unknown> | null>(null);
  const [viewTarget, setViewTarget] = useState<Record<string, unknown> | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    fetchAdminRecruiters().then(setRows).catch(() => setError('Failed to load recruiters')).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      await resetUserPassword(String(resetTarget.id), newPassword.trim());
      setNotice(`Password reset successfully! ${String(resetTarget.email)} can now log in with the new password.`);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to reset password.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading recruiters..." />;
  if (error && rows.length === 0) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <PageHeader title="Recruiter Management" subtitle="Monitor recruiter accounts, posted job activity, and reset passwords securely." />
      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Recruiter</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Total Jobs</th>
              <th className="px-4 py-3">Published Jobs</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={String(r.id)} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{String(r.fullName)}</p>
                  <p className="text-xs text-muted">{String(r.email)}</p>
                </td>
                <td className="px-4 py-3 text-muted">{String(r.mobile || '—')}</td>
                <td className="px-4 py-3 font-medium">{String(r.postedJobs ?? 0)}</td>
                <td className="px-4 py-3 font-medium text-enterprise-blue">{String(r.activeJobs ?? 0)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${r.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {String(r.status)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewTarget(r)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => { setResetTarget(r); setNewPassword(''); setError(null); }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-enterprise-blue transition hover:bg-blue-50"
                    >
                      <KeyRound className="h-3.5 w-3.5" /> Reset Password
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DetailModal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={String(viewTarget?.fullName || 'Recruiter Details')}
        subtitle={viewTarget ? String(viewTarget.email || '') : undefined}
        badge={String(viewTarget?.status || 'RECRUITER')}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
        footer={
          viewTarget ? (
            <button
              type="button"
              onClick={() => { setResetTarget(viewTarget); setViewTarget(null); setNewPassword(''); }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-enterprise-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <KeyRound className="h-3.5 w-3.5" /> Reset Password
            </button>
          ) : undefined
        }
      >
        {viewTarget && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-muted">Full Name</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewTarget.fullName)}</dd></div>
            <div><dt className="text-muted">Email</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewTarget.email)}</dd></div>
            <div><dt className="text-muted">Mobile</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewTarget.mobile || '—')}</dd></div>
            <div><dt className="text-muted">Account Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{String(viewTarget.status)}</dd></div>
            <div><dt className="text-muted">Total Jobs Posted</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewTarget.postedJobs ?? 0)}</dd></div>
            <div><dt className="text-muted">Published Active Jobs</dt><dd className="mt-0.5 font-semibold text-enterprise-blue">{String(viewTarget.activeJobs ?? 0)}</dd></div>
            <div><dt className="text-muted">Recruiter ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{String(viewTarget.id)}</dd></div>
            <div><dt className="text-muted">Joined On</dt><dd className="mt-0.5 font-semibold text-ink">{viewTarget.createdAt ? new Date(String(viewTarget.createdAt)).toLocaleString() : '—'}</dd></div>
          </dl>
        )}
      </DetailModal>

      <DetailModal
        open={Boolean(resetTarget)}
        onClose={() => { setResetTarget(null); setNewPassword(''); }}
        title="Reset Recruiter Password"
        subtitle={resetTarget ? `${String(resetTarget.fullName)} · ${String(resetTarget.email)}` : undefined}
        badge="RECRUITER"
        icon={<KeyRound className="h-5 w-5 text-blue-100" />}
      >
        {resetTarget && (
          <form onSubmit={(e) => void handleReset(e)} className="space-y-4">
            <p className="text-xs text-slate-600">
              Set a new login password for <span className="font-semibold text-ink">{String(resetTarget.email)}</span>. The new password becomes active immediately.
            </p>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                New Password (min 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setResetTarget(null); setNewPassword(''); }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-enterprise-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminOrganizationsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewOrg, setViewOrg] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState({ name: '', industry: '', location: '', website: '', contactEmail: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchAdminOrganizations().then(setRows).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      await updateAdminOrganization(editingId, form);
      setMsg('Organization updated successfully.');
      setEditingId(null);
    } else {
      await createAdminOrganization(form);
      setMsg('Organization added successfully.');
    }
    setForm({ name: '', industry: '', location: '', website: '', contactEmail: '' });
    load();
  };

  if (loading) return <LoadingState message="Loading organizations..." />;

  return (
    <div className="space-y-5">
      <PageHeader title="Organization Management" subtitle="Create, edit, verify, or deactivate hiring organizations." />
      {msg && <div className="rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{msg}</div>}
      <form onSubmit={submit} className="grid gap-3 rounded-xl border border-line bg-white p-4 shadow-sm md:grid-cols-6">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Organization name *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
        <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Industry" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="Website" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="Contact email" className="rounded-lg border border-line px-3 py-2 text-sm" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          <Plus className="h-4 w-4" /> {editingId ? 'Save' : 'Add Org'}
        </button>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((o) => (
          <div key={String(o.id)} className="rounded-xl border border-line bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-enterprise-blue">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink">{String(o.name)}</h3>
                  <p className="text-xs text-muted">{String(o.industry || 'Technology')} · {String(o.location || 'India')}</p>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${o.verificationStatus === 'VERIFIED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {String(o.verificationStatus)}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
              <span className="text-muted">{String(o.contactEmail || 'No email')} · {o.active ? 'Active' : 'Inactive'}</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setViewOrg(o)}
                  className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 font-medium text-ink hover:bg-slate-50"
                >
                  <Eye className="h-3 w-3" /> View
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(String(o.id));
                    setForm({
                      name: String(o.name || ''),
                      industry: String(o.industry || ''),
                      location: String(o.location || ''),
                      website: String(o.website || ''),
                      contactEmail: String(o.contactEmail || ''),
                    });
                  }}
                  className="rounded-md border border-line px-2.5 py-1 font-medium text-ink hover:bg-slate-50"
                >
                  Edit
                </button>
                {o.verificationStatus !== 'VERIFIED' && (
                  <button
                    type="button"
                    onClick={() => updateAdminOrganizationStatus(String(o.id), { verificationStatus: 'VERIFIED' }).then(load)}
                    className="rounded-md bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-700"
                  >
                    Verify
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (o.active) {
                      if (window.confirm(`Deactivate organization "${String(o.name)}"?`)) {
                        deleteAdminOrganization(String(o.id)).then(load);
                      }
                    } else {
                      updateAdminOrganizationStatus(String(o.id), { active: true }).then(load);
                    }
                  }}
                  className="rounded-md border border-line px-2.5 py-1 font-medium text-ink hover:bg-slate-50"
                >
                  {o.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <DetailModal
        open={Boolean(viewOrg)}
        onClose={() => setViewOrg(null)}
        title={String(viewOrg?.name || 'Organization Details')}
        subtitle={viewOrg ? `${String(viewOrg.industry || 'Technology')} · ${String(viewOrg.location || 'India')}` : undefined}
        badge={String(viewOrg?.verificationStatus || 'ORG')}
        icon={<Building2 className="h-5 w-5 text-blue-100" />}
      >
        {viewOrg && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
              <div><dt className="text-muted">Organization Name</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOrg.name)}</dd></div>
              <div><dt className="text-muted">Industry</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOrg.industry || '—')}</dd></div>
              <div><dt className="text-muted">Location</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOrg.location || '—')}</dd></div>
              <div><dt className="text-muted">Size</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOrg.size || '—')}</dd></div>
              <div><dt className="text-muted">Contact Email</dt><dd className="mt-0.5 font-semibold text-ink">{String(viewOrg.contactEmail || '—')}</dd></div>
              <div><dt className="text-muted">Website</dt><dd className="mt-0.5 truncate font-semibold text-enterprise-blue">{String(viewOrg.website || '—')}</dd></div>
              <div><dt className="text-muted">Verification</dt><dd className="mt-0.5 font-semibold text-emerald-700">{String(viewOrg.verificationStatus || 'PENDING')}</dd></div>
              <div><dt className="text-muted">Active</dt><dd className="mt-0.5 font-semibold text-ink">{viewOrg.active ? 'Yes' : 'No'}</dd></div>
            </dl>
            {Boolean(viewOrg.description) && (
              <div className="rounded-2xl border border-slate-100 bg-white p-4 text-xs">
                <p className="font-semibold uppercase tracking-wide text-muted">Description</p>
                <p className="mt-1.5 text-slate-700">{String(viewOrg.description)}</p>
              </div>
            )}
          </div>
        )}
      </DetailModal>
    </div>
  );
}

export function AdminRolesPermissionsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRolesPermissions().then(setRows).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Loading RBAC matrix..." />;

  return (
    <div className="space-y-5">
      <PageHeader title="Roles & Permissions" subtitle="Active JWT + Spring Security role capability matrix across TalentIQ AI." />
      <div className="grid gap-4 lg:grid-cols-3">
        {rows.map((r) => (
          <div key={String(r.role)} className="rounded-xl border border-line bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-enterprise-blue" />
                <h3 className="text-base font-bold text-ink">{String(r.role)}</h3>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-ink">
                {String(r.userCount)} users
              </span>
            </div>
            <p className="mt-2 text-xs text-muted">{String(r.description)}</p>
            <ul className="mt-4 space-y-1.5">
              {((r.permissions as string[]) || []).map((perm) => (
                <li key={perm} className="flex items-center gap-2 rounded-md bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-ink">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {perm.replace(/_/g, ' ')}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminVerificationsPage() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchAdminVerifications().then(setRows).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  if (loading) return <LoadingState message="Loading verification requests..." />;

  return (
    <div className="space-y-4">
      <PageHeader title="Account Verification (Optional / Disabled)" subtitle="User verification is not required. Candidates and Recruiters can register, log in, and use TalentIQ AI directly." />
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
        Direct access is enabled for all users — no manual admin verification is required to use any Candidate or Recruiter feature.
      </div>
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((v) => (
                <tr key={String(v.id)} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{String(v.userName)}</p>
                    <p className="text-xs text-muted">{String(v.userEmail)}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{String(v.userRole)}</td>
                  <td className="px-4 py-3 text-muted">{String(v.organizationName || '—')}</td>
                  <td className="px-4 py-3 text-xs text-muted">{String(v.documentType)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      v.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' :
                      v.status === 'REJECTED' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {String(v.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => reviewAdminVerification(String(v.id), 'APPROVED', 'Verified by Admin').then(load)}
                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewAdminVerification(String(v.id), 'REJECTED', 'Needs additional evidence').then(load)}
                        className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                      >
                        <XCircle className="h-3 w-3" /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
