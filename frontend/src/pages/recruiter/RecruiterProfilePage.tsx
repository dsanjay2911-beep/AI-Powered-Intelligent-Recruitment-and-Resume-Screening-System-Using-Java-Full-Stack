import { FormEvent, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { getApiErrorMessage } from '../../services/api';
import { updateRecruiterProfile } from '../../services/recruiterService';

export function RecruiterProfilePage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null); setError(null);
    try {
      await updateRecruiterProfile({ fullName, mobile, companyName });
      setMsg('Recruiter profile updated. Refresh to see company-scoped jobs.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold ring-2 ring-white/25">
            {(fullName || user?.fullName || 'R').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{fullName || user?.fullName || 'Recruiter Profile'}</h1>
            <p className="text-sm text-blue-100">{user?.email}</p>
          </div>
        </div>
      </div>
      {msg && <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4" />{msg}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <Card>
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
            <input disabled value={user?.email || ''} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Mobile</label>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Company Name (scopes your jobs &amp; applicants)</label>
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g. NovaTech Solutions" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <Button type="submit"><Save className="h-4 w-4" /> Save Profile</Button>
        </form>
      </Card>
    </div>
  );
}
