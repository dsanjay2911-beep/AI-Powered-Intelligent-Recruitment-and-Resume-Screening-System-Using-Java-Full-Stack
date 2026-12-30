import { FormEvent, useEffect, useState } from 'react';
import { Eye, KeyRound, Plus, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DetailModal } from '../../components/ui/DetailModal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { createRecruiter, fetchAdminUsers, resetUserPassword, updateUserStatus } from '../../services/adminService';
import { UserSummary } from '../../types/auth';

export function AdminUsersPage() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [resetTarget, setResetTarget] = useState<UserSummary | null>(null);
  const [viewTarget, setViewTarget] = useState<UserSummary | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetSaving, setResetSaving] = useState(false);

  const load = () => {
    setLoading(true);
    fetchAdminUsers().then(setUsers).catch((err) => setError(getApiErrorMessage(err))).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const trimmedEmail = email.trim().toLowerCase();
    try {
      await createRecruiter({
        fullName: fullName.trim(),
        email: trimmedEmail,
        mobile: mobile.trim(),
        companyName: companyName.trim(),
        password: password.trim(),
      });
      setShowCreate(false);
      setNotice(`Recruiter created successfully. They can now sign in with ${trimmedEmail}.`);
      setFullName(''); setEmail(''); setMobile(''); setCompanyName(''); setPassword('');
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setError(null);
    setNotice(null);
    setResetSaving(true);
    try {
      await resetUserPassword(resetTarget.id, newPassword.trim());
      setNotice(`Password reset successfully! ${resetTarget.email} can now sign in with the new password.`);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setResetSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              {users.length} Registered Users
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">User Management</h1>
            <p className="mt-1 text-sm text-slate-200">Create recruiters and activate or deactivate accounts (last active Admin protected).</p>
          </div>
          <Button variant="secondary" onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" /> Create Recruiter</Button>
        </div>
      </div>
      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {loading ? <LoadingSpinner /> : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-navy">{u.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3"><Badge variant="indigo">{u.role}</Badge></td>
                  <td className="px-4 py-3"><Badge variant={u.status === 'ACTIVE' ? 'success' : 'danger'}>{u.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setViewTarget(u)}>
                        <Eye className="h-3.5 w-3.5" /> View
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => { setResetTarget(u); setNewPassword(''); setError(null); }}>
                        <KeyRound className="h-3.5 w-3.5" /> Reset Password
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => void updateUserStatus(u.id, u.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE').then(load).catch((err) => setError(getApiErrorMessage(err)))}>
                        {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </Button>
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
          <Card className="w-full max-w-md space-y-4">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-navy">Create Recruiter</h2><button type="button" onClick={() => setShowCreate(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
            <form onSubmit={(e) => void handleCreate(e)} className="space-y-3">
              <input required placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="Mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Company Name (shows company jobs only)" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required type="password" minLength={6} placeholder="Initial Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <Button type="submit" className="w-full">Create Account</Button>
            </form>
          </Card>
        </div>
      )}

      <DetailModal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.fullName || 'User Details'}
        subtitle={viewTarget?.email}
        badge={viewTarget?.role || 'Account'}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
        footer={
          viewTarget ? (
            <Button
              size="sm"
              onClick={() => {
                setResetTarget(viewTarget);
                setViewTarget(null);
                setNewPassword('');
              }}
            >
              <KeyRound className="h-3.5 w-3.5" /> Reset Password
            </Button>
          ) : undefined
        }
      >
        {viewTarget && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-slate-500">Full Name</dt><dd className="mt-0.5 font-semibold text-navy">{viewTarget.fullName}</dd></div>
            <div><dt className="text-slate-500">Email</dt><dd className="mt-0.5 font-semibold text-navy">{viewTarget.email}</dd></div>
            <div><dt className="text-slate-500">Mobile</dt><dd className="mt-0.5 font-semibold text-navy">{viewTarget.mobile || '—'}</dd></div>
            <div><dt className="text-slate-500">Role</dt><dd className="mt-0.5 font-semibold text-indigo-brand">{viewTarget.role}</dd></div>
            <div><dt className="text-slate-500">Account Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewTarget.status}</dd></div>
            <div><dt className="text-slate-500">User ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{viewTarget.id}</dd></div>
            <div className="sm:col-span-2"><dt className="text-slate-500">Created At</dt><dd className="mt-0.5 font-semibold text-navy">{viewTarget.createdAt ? new Date(viewTarget.createdAt).toLocaleString() : '—'}</dd></div>
          </dl>
        )}
      </DetailModal>

      <DetailModal
        open={Boolean(resetTarget)}
        onClose={() => { setResetTarget(null); setNewPassword(''); }}
        title="Reset User Password"
        subtitle={resetTarget ? `${resetTarget.fullName} · ${resetTarget.email}` : undefined}
        badge={resetTarget?.role || 'Account'}
        icon={<KeyRound className="h-5 w-5 text-blue-100" />}
      >
        {resetTarget && (
          <form onSubmit={(e) => void handleResetPassword(e)} className="space-y-4">
            <p className="text-xs text-slate-600">
              Set a new password for <span className="font-semibold text-navy">{resetTarget.email}</span>. Once saved, the old password stops working and the new password works immediately on Login.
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
              <Button type="button" variant="secondary" onClick={() => { setResetTarget(null); setNewPassword(''); }}>Cancel</Button>
              <Button type="submit" disabled={resetSaving}>{resetSaving ? 'Updating...' : 'Update Password'}</Button>
            </div>
          </form>
        )}
      </DetailModal>
    </div>
  );
}
